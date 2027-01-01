// work/W22-C/resout_pf.js : W22-C, famille F2b : Playfair 6x6 puis cle periodique donnee par un mot (E67, P3A).
// Definitions (work/W20-A/plan.md, W19-B) : D = TAB[A(C) - k] (forme C-k) ou TAB[k - A(C)] (forme k-C), k[i] = rang dans TAB
// de la lettre (i mod p) du mot ; Playfair(P) = D sur les digrammes (2m+ph, 2m+1+ph) ; ph = 0 : lettre isolee en 96, ph = 1 :
// en 0 (jamais lue) ; carre 6x6 (26 lettres + 10 cases vides ; regles droite / bas / rectangle ; sortie sur case vide
// impossible) ; digramme double (entree ou sortie) impossible.
// Role   : recuit simule sur le carre (echange de deux cases), objectif = somme des log10 - LAM x (lettres connues fausses),
//          temperature T0 -> T1 geometrique sur STEPS pas par depart (defauts LAM 20, T0 50, T1 0,5, STEPS 2 000 000 ; variables PF_*, reglees sur 4 temoins) ; seuls les
//          etats ou les 24 lettres connues sont justes (y compris celles des digrammes a moitie connus) sont retenus.
//          Dechiffrement : meme ligne -> gauche, meme colonne -> haut, rectangle -> echange des colonnes ; case vide ou
//          digramme D double -> '?'. Note = moyenne log10 quadgrammes (work/W2-P4) sur les fenetres de 4 lettres hors 21-33,
//          63-73 et hors lettre isolee ; fenetre avec '?' = plancher.
// Usage  : node work/W22-C/resout_pf.js <cellules.tsv> <textes.txt> <budget> <graine> <sortie.tsv>
//          cellules : texte, nom (P3A|T=std/kry|form=C-k/k-C|p=..|ph=0/1|sq=6), mot.
// Sortie : TSV (texte, nom, mot, D_double, trouve_24, note, vides, clair) et <sortie>_log.txt.
'use strict';
const fs = require('fs'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}
const m26 = x => ((x % 26) + 26) % 26, N = 97, STDA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const [FCELL, FTX, BS, GS, FOUT] = process.argv.slice(2); const BUDGET = parseInt(BS, 10), SEED0 = parseInt(GS, 10);
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')); const KNOWN = new Array(N).fill(null); J.pairs.forEach(q => { KNOWN[q.pos] = q.p; });
const KI = KNOWN.map(c => c ? c.charCodeAt(0) - 65 : -1); const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const QG = new Float64Array(26 ** 4); let FLOOR; { let tot = 0; const L = fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim().split(/\s+/));
  for (const [, c] of L) tot += +c; FLOOR = Math.log10(0.01 / tot); QG.fill(FLOOR); for (const [g, c] of L) { const a = [...g].map(ch => ch.charCodeAt(0) - 65); QG[((a[0] * 26 + a[1]) * 26 + a[2]) * 26 + a[3]] = Math.log10(+c / tot); } }
const TX = {}; for (const l of fs.readFileSync(FTX, 'utf8').split(/\r?\n/)) { if (!l.trim()) continue; const f = l.split('\t'); TX[f[0]] = f[1].trim(); }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function traite(f, seed) {
  const [id, nom, mot] = f; const C = TX[id]; if (!C) throw new Error('texte ' + id);
  const kv = {}; nom.split('|').slice(1).forEach(t => { const [x, y] = t.split('='); kv[x] = y; }); const TAB = kv.T === 'kry' ? KA : STDA, ph = +kv.ph; if (kv.sq !== '6') throw new Error('carre ' + kv.sq);
  const A = c => TAB.indexOf(c), k = i => A(mot[i % mot.length]);
  const Dl = new Int32Array(N); for (let i = 0; i < N; i++) Dl[i] = TAB[kv.form === 'C-k' ? m26(A(C[i]) - k(i)) : m26(k(i) - A(C[i]))].charCodeAt(0) - 65;
  const iso = ph === 0 ? 96 : 0; const DG = []; for (let s = ph; s + 1 < N; s += 2) DG.push(s);
  let dbl = 0; for (const s of DG) if (Dl[s] === Dl[s + 1]) dbl++;
  const WIN = []; for (let i = 0; i + 3 < N; i++) { let ok = true; for (let j = i; j < i + 4; j++) if (KNOWN[j] || j === iso) ok = false; if (ok) WIN.push(i); }
  const rnd = rng(seed); const g = new Int32Array(36), pos = new Int32Array(26), P = new Int32Array(N);
  const place = () => { for (let c = 0; c < 36; c++) if (g[c] >= 0) pos[g[c]] = c; };
  function dechiffre(out) { out[iso] = -2; for (const s of DG) { const a = Dl[s], b = Dl[s + 1]; if (a === b) { out[s] = out[s + 1] = -1; continue; }
      const ra = Math.floor(pos[a] / 6), ca = pos[a] % 6, rb = Math.floor(pos[b] / 6), cb = pos[b] % 6; let x, y;
      if (ra === rb) { x = ra * 6 + (ca + 5) % 6; y = rb * 6 + (cb + 5) % 6; } else if (ca === cb) { x = ((ra + 5) % 6) * 6 + ca; y = ((rb + 5) % 6) * 6 + cb; } else { x = ra * 6 + cb; y = rb * 6 + ca; }
      out[s] = g[x]; out[s + 1] = g[y]; if (out[s] >= 0 && out[s] === out[s + 1]) { out[s] = out[s + 1] = -1; } } return out; }
  function eval_() { dechiffre(P); let mism = 0; for (const i of POS) if (P[i] !== KI[i]) mism++; let s = 0; for (const i of WIN) { const a = P[i], b = P[i + 1], c = P[i + 2], d = P[i + 3]; s += (a < 0 || b < 0 || c < 0 || d < 0) ? FLOOR : QG[((a * 26 + b) * 26 + c) * 26 + d]; } return [s / WIN.length, mism]; }
  if (process.env.PF_TEST) { const sq = JSON.parse(fs.readFileSync(process.env.PF_TEST, 'utf8'))[id].carre; for (let c = 0; c < 36; c++) g[c] = sq[c] === '.' ? -1 : sq.charCodeAt(c) - 65; place(); const [s0, m0] = eval_(); console.log('PF_TEST ' + id + ' note ' + s0.toFixed(3) + ' fausses ' + m0 + ' ' + Array.from(P, x => x === -2 ? '_' : x < 0 ? '?' : STDA[x]).join('')); } // controle : carre vrai du temoin
  const STEPS = +(process.env.PF_STEPS || 2000000), LAM = +(process.env.PF_LAM || 20), T0 = +(process.env.PF_T0 || 50), T1 = +(process.env.PF_T1 || 0.5), NDEP = Math.max(1, Math.floor(BUDGET / STEPS)); let best = -99, bestP = null, minMism = 99;
  for (let dep = 0; dep < NDEP; dep++) {
    const cells = Array.from({ length: 36 }, (_, i) => i); for (let i = 35; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    g.fill(-1); for (let l = 0; l < 26; l++) g[cells[l]] = l; place();
    let [sc, mm] = eval_(), obj = sc * WIN.length - LAM * mm; // objectif en somme de log10
    for (let it = 0; it < STEPS; it++) { const temp = T0 * Math.pow(T1 / T0, it / STEPS); const x = Math.floor(rnd() * 36), y = Math.floor(rnd() * 36); if (x === y || (g[x] < 0 && g[y] < 0)) continue;
      let t = g[x]; g[x] = g[y]; g[y] = t; if (g[x] >= 0) pos[g[x]] = x; if (g[y] >= 0) pos[g[y]] = y;
      const [ns, nm] = eval_(), no = ns * WIN.length - LAM * nm;
      if (no >= obj || rnd() < Math.exp((no - obj) / temp)) { obj = no; sc = ns; mm = nm; } else { t = g[x]; g[x] = g[y]; g[y] = t; if (g[x] >= 0) pos[g[x]] = x; if (g[y] >= 0) pos[g[y]] = y; }
      if (mm < minMism) minMism = mm;
      if (mm === 0 && sc > best) { best = sc; bestP = dechiffre(new Int32Array(N)); } } }
  const clair = bestP ? Array.from(bestP, x => x === -2 ? '_' : x < 0 ? '?' : STDA[x]).join('') : '';
  return { dbl, trouve: bestP ? 1 : 0, minMism, note: best, vides: bestP ? bestP.filter(x => x === -1).length : -1, clair };
}
const lignes = fs.readFileSync(FCELL, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')).filter(f => f[0] !== 'texte');
let out = 'texte\tnom\tmot\tD_double\ttrouve_24\tmin_fausses\tnote\tvides\tclair\n'; const t0 = Date.now();
lignes.forEach((f, li) => { const r = traite(f, (SEED0 * 1000003 + li * 7919) >>> 0); out += [f[0], f[1], f[2], r.dbl, r.trouve, r.minMism, r.note.toFixed(3), r.vides, r.clair].join('\t') + '\n'; fs.writeFileSync(FOUT, out); });
fs.appendFileSync(FOUT.replace(/\.tsv$/, '') + '_log.txt', 'resout_pf.js ' + process.argv.slice(2).join(' ') + ' : ' + lignes.length + ' cellules, ' + Math.round((Date.now() - t0) / 1000) + ' s, ' + new Date().toLocaleString('fr-FR') + '\n');
