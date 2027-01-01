// W8-A : bibliotheque commune des tests A1-A7 (tables de formes, connus, flux RK/GR, classement des jeux, compteurs).
// Entrees : common.js (copie de W7-C : jeux, melanges, quadgrammes, textes W6-R), enc.js (moteur de chiffrement).
// Sorties : aucune (module).  Date : 14/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js'), E = require('./enc.js');
const { AIDX, ALET, PAIRS } = C;
const LG26 = Math.log10(26);
const FORMS = ['Vig', 'Beau', 'Var'], AL = ['std', 'KA'];
// Tables de formes. f = 0 Vig (y=x+k), 1 Beau (y=k-x), 2 Var (y=x-k).
const FWD = [], SK = [], SX = [];
for (let f = 0; f < 3; f++) { FWD.push(new Uint8Array(676)); SK.push(new Uint8Array(676)); SX.push(new Uint8Array(676)); }
const m26 = (v) => ((v % 26) + 26) % 26;
for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) {
  // FWD[f][x*26+k] = y
  FWD[0][a * 26 + b] = m26(a + b); FWD[1][a * 26 + b] = m26(b - a); FWD[2][a * 26 + b] = m26(a - b);
  // SK[f][x*26+y] = k tel que y = F(x,k)
  SK[0][a * 26 + b] = m26(b - a); SK[1][a * 26 + b] = m26(a + b); SK[2][a * 26 + b] = m26(a - b);
  // SX[f][y*26+k] = x tel que y = F(x,k)
  SX[0][a * 26 + b] = m26(a - b); SX[1][a * 26 + b] = m26(b - a); SX[2][a * 26 + b] = m26(a + b);
}
// connus
const NK = 24, KPOS = PAIRS.map(q => q.pos), KPL = PAIRS.map(q => q.p.charCodeAt(0) - 65);
const KPIDX = AL.map(a => KPL.map(l => AIDX[a][l])); // indice dans chaque alphabet
const isKnownPos = new Int32Array(97).fill(-1); KPOS.forEach((p, i) => isKnownPos[p] = i);
const kidx = (j, d) => (j >= 63 ? j + d : j);
const DELTAS = [0, -1, 1];
// fenetres de cle courante (distinctes)
function loadWindows() {
  const T = C.loadTexts(), seen = new Map(), src = [];
  for (let ti = 0; ti < T.length; ti++) for (let off = 0; off + 97 <= T[ti].t.length; off++) {
    const key = T[ti].t.slice(off, off + 97).join(',');
    if (!seen.has(key)) { seen.set(key, src.length); src.push({ name: T[ti].name, ti, off }); }
  }
  const W = src.length, arr = [new Uint8Array(W * 97), new Uint8Array(W * 97)];
  src.forEach((s, w) => { const t = T[s.ti].t; for (let k = 0; k < 97; k++) { arr[0][w * 97 + k] = AIDX.std[t[s.off + k]]; arr[1][w * 97 + k] = AIDX.KA[t[s.off + k]]; } });
  return { n: W, S: 97, arr, src, texts: T, id: (w) => src[w].name + '@' + src[w].off,
    stage: (w, alpha, form) => ({ type: 'RK', alpha, form, text: T[src[w].ti].t, off: src[w].off }) };
}
function loadStreams() {
  const prim = [];
  for (let L = 2; L <= 5; L++) for (let z = 0; z < Math.pow(10, L); z++) { const pr = []; let q = z; for (let i = 0; i < L; i++) { pr.unshift(q % 10); q = Math.floor(q / 10); } prim.push(pr); }
  const N = prim.length, a = new Uint8Array(N * 100);
  prim.forEach((pr, s) => { const g = E.gromark(pr, 100); for (let k = 0; k < 100; k++) a[s * 100 + k] = g[k]; });
  return { n: N, S: 100, arr: [a, a], prim, id: (s) => 'GR' + prim[s].join(''),
    stage: (s, alpha, form) => ({ type: 'GR', alpha, form, g: E.gromark(prim[s], 100) }) };
}
// chiffre : indices par alphabet
function ctIdx(c) { return AL.map(a => Uint8Array.from(c, x => AIDX[a][x])); }
// fenetre cyclique de 10 : masques d'arcs
const ARC = []; for (let c = 0; c < 26; c++) { let m = 0; for (let i = 0; i < 10; i++) m |= 1 << ((c + i) % 26); ARC.push(m); }
const fitsArc = (mask) => { for (let c = 0; c < 26; c++) if ((mask & ~ARC[c]) === 0) return true; return false; };
const popc = (v) => { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
// log10(1/FP)
const lfpEq = (n) => n * LG26;                          // egalite exacte de lettre
const lfpDig = (n) => n * Math.log10(26 / 10);          // residu dans 0-9
const lfpArc = (n) => n <= 1 ? 0 : -Math.log10(Math.min(1, 26 * (Math.pow(10, n) - Math.pow(9, n)) / Math.pow(26, n)));
const lfpDiff = (n) => n * Math.log10(26 / 19);
// candidats de retrait : mm = positions gravees des equations en echec ; L = retard d'autocle (0 si aucune) ;
// renvoie les rangs a (0-23) de connus dont le retrait explique tous les echecs
function removalCands(mm, L) {
  const out = [];
  const tried = new Set();
  for (const x of mm) for (const a of (L ? [x, x - L] : [x])) {
    if (a < 0 || tried.has(a)) continue; tried.add(a);
    const r = isKnownPos[a]; if (r < 0) continue;
    let ok = true; for (const y of mm) if (!(y === a || (L && y === a + L))) { ok = false; break; }
    if (ok) out.push(r);
  }
  return out;
}
// compteurs par sous-test : tot[classe 0 base,1 retrait,2 delta][seuil 0 tous,1 lfp>=4,2 lfp>=9]
class Cnt {
  constructor(name) { this.name = name; this.n = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; this.best = -99; this.bestK = ''; this.sys = 0; }
  add(cls, lfp) { this.n[cls][0]++; if (lfp >= 4) this.n[cls][1]++; if (lfp >= 9) this.n[cls][2]++; }
  row(ctName) {
    const s = (k) => this.n[0][k] + this.n[1][k] + this.n[2][k];
    return [ctName, this.name, s(0), this.n[0][0], this.n[1][0], this.n[2][0], s(1), this.n[0][1], s(2), this.best.toFixed(3), this.bestK, this.sys].join('\t');
  }
}
const CNT_HEADER = 'ct\tsous-test\tcoherents_distincts\tbase\tretrait\tdelta\ttestables_lfp4\ttestables_lfp4_base\ttestables_lfp9\tmeilleure_note\tmeilleur_systeme\tsystemes_balayes';
// arguments communs : <ct de> <ct a> <prefixe> [fichier temoin]
function setup(argv) {
  const [A0, A1, PRE, WIT] = argv;
  let cts = C.loadCts(20).slice(+A0, +A1 + 1);
  if (WIT) cts = [{ name: path.basename(WIT), c: Array.from(fs.readFileSync(WIT, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }];
  const hits = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
  const cnt = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
  return { cts, PRE, WIT, hits, cnt, avance: process.env.AVANCE || (PRE + '_avance.txt') };
}
function finish(S, test, ct, cnts, t0, extra) {
  for (const c of cnts) S.cnt.write(c.row(ct.name) + '\n');
  fs.appendFileSync(S.avance, test + ' ' + ct.name + ' fini en ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s' + (extra || '') + '\n');
}
function essais(S, test, txt) { fs.appendFileSync(S.PRE + '_essais.txt', test + ' ' + txt + '\n'); }
const best = (cnt, sc, key) => { if (!isNaN(sc) && sc > cnt.best) { cnt.best = sc; cnt.bestK = key; } };
// classe finale d'un systeme : sets = [{cls, neff, tag}] -> meilleure
function pickClass(list) {
  let b = null; for (const s of list) if (!b || s.cls < b.cls || (s.cls === b.cls && s.neff > b.neff)) b = s; return b;
}
module.exports = { C, E, AIDX, ALET, PAIRS, LG26, FORMS, AL, FWD, SK, SX, m26, NK, KPOS, KPL, KPIDX, isKnownPos, kidx, DELTAS,
  loadWindows, loadStreams, ctIdx, ARC, fitsArc, popc, lfpEq, lfpDig, lfpArc, lfpDiff, removalCands, Cnt, CNT_HEADER, setup, finish, essais, best, pickClass };
