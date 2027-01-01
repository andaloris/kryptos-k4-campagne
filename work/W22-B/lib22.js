// W21-A lib21.js : copie de work/W17-A/lib17.js etendue au modele D1 (lettre perdue ou ajoutee dans la gravure, delta = +1 ou -1) pour les lots A3 et A4.
//   Modification : tout ce qui depend de la position (progressif floor(idx/q), chiffre Gromark g[idx], lecture directe) est lu a l'indice vrai idx = pos + delta (pos >= 63) ; le rang de cle l'etait deja (lib15 prep, cribs).
//   delta = 0 : strictement identique a lib17.js. A1 et A2 (autocles) : non etendus, hors portee. Usage : require('./lib21.js') ; rien a lancer.
// (en-tete d'origine) W17-A lib17.js : solveur (bibliotheque ; rien a lancer).
// Hypothese : d_i = k1[i mod p1] + k2[i mod p2] + s_i (mod 26), k1 k2 libres, s_i = flux enumere (voir plan.md) :
//   A1 s = sigma*idx(c[i-L])  (equations : lettres connues i >= L)
//   A2 s = sigma*idx(p[i-L])  (equations : lettre i ET lettre i-L connues)
//   A3 s = d*floor(i/q), q = p1 ou p2, d = 1..25
//   A4 s = sigma*g[i], g = flux Gromark base 10 (amorces 2-5 chiffres, deux regles)
//   A0 s = 0 (regression : redonne W15-V a R nul / E39)
//   d = idx(c) + sg*idx(p), sg = -1 (c-p) ou +1 (c+p), alphabet std ou KRYPTOS : 4 flux f = 2*alphabet + (sg=+1).
// Noyau : lib15.js (copie de W15-V) : prep(cr, p1, p2) -> cycles ; coherent <=> tous les cycles ont une somme alternee nulle mod 26.
// Fournit : scanLot (balayage exact d'un lot sur un jeu de lettres connues et une liste de textes), lecture directe (readSys), flux Gromark.
// Sorties : aucune (module). Date : 18/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib15.js');
const J = L.J, ALPHS = L.ALPHS, SG = L.SG;
const COUPLES = L.couples(2, 26).filter(([a, b]) => L.lcm(a, b) > 24); // les 250 de W15-V
const IA = ALPHS.map(A => { const m = new Int8Array(128).fill(-1); for (let i = 0; i < 26; i++) m[A.charCodeAt(i)] = i; return m; });
const mod26 = L.mod26;

function loadTextes(file) {
  const f = file || path.join(__dirname, '..', 'W13-K', 'textes_nul.txt');
  return fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => { const [id, t] = l.split('\t'); return { id, t }; });
}
// ---- flux Gromark : meme definition que W9-C/ext.js (reecrite ici), fusion sur les 97 premiers termes
function gromark(rule, primer, n) {
  const g = primer.slice(), Lp = primer.length;
  while (g.length < n) { const m = g.length; g.push(rule === 1 ? (g[m - Lp] + g[m - Lp + 1]) % 10 : (g[m - 1] + g[m - Lp]) % 10); }
  return g;
}
function loadGR() {
  const seen = new Map(), ids = [], rows = []; let total = 0;
  for (const rule of [1, 2]) for (let Lp = 2; Lp <= 5; Lp++) for (let z = 0; z < Math.pow(10, Lp); z++) {
    const pr = []; let q = z; for (let i = 0; i < Lp; i++) { pr.unshift(q % 10); q = Math.floor(q / 10); }
    const g = gromark(rule, pr, 97); total++;
    const key = g.join('');
    if (seen.has(key)) continue;
    seen.set(key, ids.length); ids.push('GR' + rule + '_' + pr.join('')); rows.push(g);
  }
  const arr = new Uint8Array(rows.length * 97); rows.forEach((g, s) => arr.set(g, s * 97));
  return { n: rows.length, arr, ids, total };
}

// ---- jeu de lettres connues : [{idx, p, pos}] ; sous-liste = tableau d'indices j
function cribs(set) { return L.cribsDuJeu(set); }
function Dvec(ct, cr, f) { return L.Dvec(ct, cr, f); }

// sous-ensemble d'equations selon le lot et L. Renvoie {js:[indices dans cr], key:chaine}
function subsetFor(lot, cr, Lg) {
  if (lot === 'A1') { const js = []; cr.forEach((e, j) => { if (e.pos >= Lg) js.push(j); }); return js; }
  if (lot === 'A2') { const have = new Set(cr.map(e => e.pos)), js = []; cr.forEach((e, j) => { if (have.has(e.pos - Lg)) js.push(j); }); return js; }
  return cr.map((e, j) => j);
}
let cacheSet = -1, prepCache = new Map();
function getPrep(setId, cr, js, p1, p2) {
  if (setId !== cacheSet) { prepCache = new Map(); cacheSet = setId; }
  const k = js.join(',') + '|' + p1 + '|' + p2;
  let P = prepCache.get(k);
  if (!P) { P = L.prep(js.map(j => cr[j]), p1, p2); prepCache.set(k, P); }
  return P;
}
function coh(P, b) {
  const cs = P.cycles;
  for (let c = 0; c < cs.length; c++) { const cy = cs[c]; let s = 0; for (let k = 0; k < cy.js.length; k++) s += cy.cs[k] * b[cy.js[k]]; if (s % 26 !== 0) return false; }
  return true;
}

// ---- balayage d'un lot.  texts : chaines de 97 lettres.  opts : {minRecord, couples, params, GR}
// tally[t][checks] = nombre de systemes (couple, param, f, sigma) coherents.   cb(t, rec) pour les systemes coherents a checks >= minRecord.
// cells (optionnel) : Map "p1,p2" -> tableau par texte du nombre de coherents (tous niveaux).
// Renvoie {tally, nSys (systemes testes par texte), cells}
function scanLot(lot, set, texts, opts, cb) {
  const cr = cribs(set), T = texts.length, setId = set.id;
  const couples = (opts && opts.couples) || COUPLES, minRecord = (opts && opts.minRecord) || 99;
  const tally = texts.map(() => new Float64Array(26)), cells = new Map(); let nSys = 0;
  const LET = new Int16Array(200); for (const e of cr) LET[e.pos] = e.p.charCodeAt(0);
  const GR = lot === 'A4' ? ((opts && opts.GR) || loadGR()) : null;
  const sigmas = lot === 'A3' || lot === 'A0' ? [1] : [1, -1];
  for (const [p1, p2] of couples) {
    const cellCnt = new Float64Array(T); let checksMax = 0;
    // liste des (param, sous-ensemble)
    let params = [];
    if (lot === 'A1' || lot === 'A2') { for (let Lg = 1; Lg <= 96; Lg++) params.push({ Lg }); }
    else if (lot === 'A3') { const qs = p1 === p2 ? [p1] : [p1, p2]; for (const q of qs) for (let d = 1; d <= 25; d++) params.push({ q, d }); }
    else if (lot === 'A0') params.push({});
    else if (lot === 'A4') params.push({});
    if (opts && opts.params) params = params.filter(opts.params);
    for (const prm of params) {
      const js = subsetFor(lot, cr, prm.Lg), sub = js.map(j => cr[j]);
      const P = getPrep(setId, cr, js, p1, p2);
      if (P.checks === 0) continue;
      checksMax = Math.max(checksMax, P.checks);
      for (let t = 0; t < T; t++) {
        const ct = texts[t];
        for (let f = 0; f < 4; f++) {
          const a = f >> 1, ia = IA[a];
          const Dfull = Dvec(ct, cr, f), D = js.length === cr.length ? Dfull : Int32Array.from(js.map(j => Dfull[j]));
          const n = sub.length, S = new Int32Array(n), b = new Int32Array(n);
          if (lot === 'A4') {
            for (let s = 0; s < GR.n; s++) {
              const base = s * 97;
              for (let j = 0; j < n; j++) S[j] = GR.arr[base + sub[j].idx];
              for (const sg of sigmas) {
                for (let j = 0; j < n; j++) b[j] = D[j] - sg * S[j];
                nSys++;
                if (coh(P, b)) { tally[t][P.checks]++; cellCnt[t]++; if (P.checks >= minRecord && cb) cb(t, { lot, p1, p2, param: GR.ids[s], gi: s, f, sg, checks: P.checks, P, js }); }
              }
            }
            continue;
          }
          if (lot === 'A1') for (let j = 0; j < n; j++) S[j] = ia[ct.charCodeAt(sub[j].pos - prm.Lg)];
          else if (lot === 'A2') for (let j = 0; j < n; j++) S[j] = ia[LET[sub[j].pos - prm.Lg]];
          else if (lot === 'A3') for (let j = 0; j < n; j++) S[j] = prm.d * Math.floor(sub[j].idx / prm.q);
          else S.fill(0);
          for (const sg of sigmas) {
            for (let j = 0; j < n; j++) b[j] = D[j] - sg * S[j];
            nSys++;
            if (coh(P, b)) { tally[t][P.checks]++; cellCnt[t]++; if (P.checks >= minRecord && cb) cb(t, { lot, p1, p2, param: prm.Lg !== undefined ? 'L' + prm.Lg : (prm.q !== undefined ? 'q' + prm.q + 'd' + prm.d : '0'), prm, f, sg, checks: P.checks, P, js }); }
          }
        }
      }
    }
    cells.set(p1 + ',' + p2, { cnt: cellCnt, checksMax });
  }
  return { tally, nSys, cells };
}

// ---- lecture directe d'un systeme coherent : renvoie {plain: chaine de 97 ('?' = non fixe), fixes}
// rec : {lot, p1, p2, prm, f, sg, P, js, gi}.  ct : chaine.  GR : flux Gromark charges (A4).
function readSys(rec, set, ct, GR) {
  const cr = cribs(set), P = rec.P, f = rec.f, a = f >> 1, ia = IA[a], A = ALPHS[a], sgf = SG[f], sub = rec.js.map(j => cr[j]);
  const Dfull = Dvec(ct, cr, f), D = rec.js.map(j => Dfull[j]), n = sub.length;
  const plain = new Int32Array(97).fill(-1);
  cr.forEach(e => { plain[e.pos] = ia[e.p.charCodeAt(0)]; });
  const dl = set.delta, ixOf = (x) => (x >= 63 ? x + dl : x);
  const sAt = (x) => {
    const sg = rec.sg;
    switch (rec.lot) {
      case 'A0': return 0;
      case 'A1': return x >= rec.prm.Lg ? sg * ia[ct.charCodeAt(x - rec.prm.Lg)] : null;
      case 'A2': return x >= rec.prm.Lg && plain[x - rec.prm.Lg] >= 0 ? sg * plain[x - rec.prm.Lg] : null;
      case 'A3': return rec.prm.d * Math.floor(x / rec.prm.q);
      case 'A4': return sg * GR.arr[rec.gi * 97 + x];
    }
  };
  // b_j : le flux aux equations (A2 : source = lettre connue ; coherent avec plain[] initial)
  const b = new Int32Array(n);
  for (let j = 0; j < n; j++) { const s = sAt(sub[j].idx); b[j] = mod26(D[j] - (s === null ? 0 : s)); }
  const nn = P.p1 + P.p2, val = new Int32Array(nn);
  for (let v = 0; v < nn; v++) if (P.coef[v]) { let s = 0; for (let j = 0; j < n; j++) s += P.coef[v][j] * b[j]; val[v] = mod26(s); }
  // reconstruction : on repart de zero pour A2 (le clair lu ne doit dependre que des positions deja lues) ; les lettres connues restent des sources
  const out = new Int32Array(97).fill(-1);
  const known = new Set(cr.map(e => e.pos));
  for (const e of cr) out[e.pos] = ia[e.p.charCodeAt(0)];
  if (rec.lot === 'A2') plain.fill(-1), cr.forEach(e => { plain[e.pos] = ia[e.p.charCodeAt(0)]; });
  let fixes = 0;
  for (let x = 0; x < 97; x++) {
    if (dl !== 0 && x > 33 && x < 63) continue;
    const ix = ixOf(x); if (ix >= 97 || ix < 0) continue;
    const na = ix % P.p1, nb = P.p1 + (ix % P.p2);
    if (!P.coef[na] || !P.coef[nb] || P.comp[na] !== P.comp[nb]) continue;
    const s = sAt(ix); if (s === null) continue;
    const dd = mod26(val[na] + val[nb] + s), ci = ia[ct.charCodeAt(x)];
    const pi = sgf === -1 ? mod26(ci - dd) : mod26(dd - ci);
    out[x] = pi; plain[x] = pi;
  }
  // les lettres connues dont l'equation n'etait pas dans le sous-ensemble (A1 i<L, A2) sont deja dans out (lettres connues) : ne pas les compter comme lues
  let str = '';
  for (let x = 0; x < 97; x++) { if (out[x] < 0) str += '?'; else { str += A[out[x]]; fixes++; } }
  return { plain: str, fixes };
}
module.exports = { L, J, COUPLES, IA, ALPHS, SG, loadTextes, loadGR, gromark, cribs, subsetFor, getPrep, coh, scanLot, readSys, mod26 };
