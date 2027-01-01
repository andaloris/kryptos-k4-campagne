'use strict';
// verif_dlots28.js (W28-A) : VERIFICATION INDEPENDANTE de dlots28.js (naif : test de toutes les paires de positions, un jeu apres l'autre, D calcule depuis les chaines de lettres).
//   Partie A : le noyau « une violation -> deux candidats de retrait » contre l'evaluation naive jeu par jeu, sur des vecteurs D tires au hasard avec coherence plantee (+ 0 a 3 corruptions).
//   Partie B : bout en bout : sliceC3 (c3, p2a) et sliceC5 sur un petit catalogue de fenetres, K4 + 20 melanges, histogrammes (jeu, texte, v) contre le comptage naif.
// Usage  : node verif_dlots28.js [graine]     Sortie : res/verif_dlots28.txt (et stdout)
const fs = require('fs'), path = require('path');
const D8 = require('./dlots28.js'), X = require('./lib21.js');
let seed = (+process.argv[2] || 28) >>> 0; const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const pos = Array.from(D8.pos), pc = Array.from(D8.pc);
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let log = '';
// naif : coherent(D, liste de positions e) -> v ou -1
function naive(D, list) { let distinct = new Set(); for (const e of list) distinct.add(pc[e]);
  for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) { const ea = list[a], eb = list[b]; if ((pc[ea] === pc[eb]) !== (D[ea] === D[eb])) return -1; }
  return list.length - distinct.size; }
// ---- Partie A
{ let bad = 0, n = 0, cohBase = 0, cohRem = 0; const res = new Int32Array(5), D = new Int32Array(24);
  for (let it = 0; it < 300000; it++) {
    const L = it % 3 === 0 ? 1 + rnd(30) : 1 + rnd(96); const f = D8.f0[L]; const mask = []; for (let i = 0; i < 26; i++) mask.push(i); for (let i = 25; i > 0; i--) { const j = rnd(i + 1); [mask[i], mask[j]] = [mask[j], mask[i]]; }
    for (let e = 0; e < 24; e++) D[e] = mask[pc[e]]; const nc = rnd(4); for (let c = 0; c < nc; c++) { const e = rnd(24); if (rnd(2)) D[e] = rnd(26); else { const e2 = rnd(24); D[e] = D[e2]; } }
    D8.evalText(D, f, res, 0); const used = []; for (let e = f; e < 24; e++) used.push(e);
    const v0 = naive(D, used); if (res[0] !== v0) bad++; if (v0 >= 0) { cohBase++; // jeux : v_j = v0 - 1 + uniq
      for (let r = 0; r < 24; r++) { const lst = used.filter((e) => e !== r); const vj = naive(D, lst); const vr = (f <= r) ? v0 - 1 + D8.uniq[L][r] : v0; if (vj !== vr) bad++; } }
    else { const got = new Map(); if (res[1] >= 0) got.set(res[1], res[2]); if (res[3] >= 0) got.set(res[3], res[4]);
      for (let r = 0; r < 24; r++) { if (r < f) { if (naive(D, used) >= 0) bad++; continue; } const lst = used.filter((e) => e !== r); const vj = naive(D, lst); if (vj >= 0) cohRem++; if (vj >= 0 !== got.has(r)) bad++; else if (vj >= 0 && got.get(r) !== vj) bad++; } }
    n++; }
  log += 'A. noyau : ' + n + ' vecteurs, coherents au jeu 0 : ' + cohBase + ', coherents seulement apres un retrait (jeu, vecteur) : ' + cohRem + ' ; desaccords avec le naif : ' + bad + '\n'; }
// ---- Partie B
const T = D8.loadTexts(path.join(X.ROOT, 'work/W13-K/textes_nul.txt')); const NT = 21; T.txt[0] = T.txt[1]; T.ids[0] = 'M01bis'; // K4 NON utilise dans cette verification (texte 0 = copie de M01)
const wins = X.loadWindows().filter((w, i) => i % 2900 === 7).slice(0, 6); // 6 fenetres reparties dans le catalogue
function naiveHist(mode, WN) { // H[j][t][v]
  const H = []; for (let j = 0; j <= 24; j++) { H.push([]); for (let t = 0; t < NT; t++) H[j].push(new Array(D8.HV).fill(0)); }
  const accumCell = (Dfn, f) => { for (let t = 0; t < NT; t++) for (let j = 0; j <= 24; j++) { const lst = []; for (let e = f; e < 24; e++) if (e !== j - 1) lst.push(e); const D = Dfn(t); const v = naive(D, lst); if (v >= 0) H[j][t][Math.min(v, D8.HV - 1)]++; } };
  if (mode === 'c5') { for (let a = 0; a < WN.length; a++) for (let b = a + 1; b < WN.length; b++) for (let A = 0; A < 2; A++) for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
      const Dfn = (t) => pos.map((i) => { const c = TAB[A].indexOf(T.txt[t][i]), x = TAB[A].indexOf(WN[a][i]), y = TAB[A].indexOf(WN[b][i]); return (((c + s1 * x + s2 * y) % 26) + 26) % 26; }); accumCell(Dfn, 0); }
  } else { for (const w of WN) for (let A = 0; A < 2; A++) for (let L = 1; L <= 96; L++) for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
      const f = pos.findIndex((p) => p >= L); const ff = f < 0 ? 24 : f;
      const Dfn = (t) => pos.map((i) => { if (i < L) return 0; const c = TAB[A].indexOf(T.txt[t][i]), cl = TAB[A].indexOf(T.txt[t][i - L]), x = TAB[A].indexOf(w[i]), xl = TAB[A].indexOf(w[i - L]);
          return (((c + s1 * cl + s2 * x + (mode === 'p2a' ? s1 * s2 * xl : 0)) % 26) + 26) % 26; }); accumCell(Dfn, ff); } }
  return H; }
// texte 0 PLANTE (c5 : fenetres 1 et 3, A = 1, s1 = -1, s2 = +1 ; c3/p2a : fenetre 1, L = 13, A = 0, s1 = +1, s2 = -1) avec la lettre claire de la position 21 fausse (E remplace par Q) :
// la cellule vraie doit etre coherente seulement au jeu 1 (couple 0 retire)
const clair = fs.readFileSync(path.join(X.ROOT, 'work/W4-G/clairs.txt'), 'utf8').split(/\r?\n/)[0]; const pl = clair.slice(0, 21) + 'Q' + clair.slice(22);
const mk = [...Array(26).keys()]; for (let i = 25; i > 0; i--) { const j = rnd(i + 1); [mk[i], mk[j]] = [mk[j], mk[i]]; }
function planted(mode) { let out = ''; for (let i = 0; i < 97; i++) { const p = pl.charCodeAt(i) - 65; let c; // indices dans le tableau
    if (mode === 'c5') { const A = 1, x = TAB[A].indexOf(wins[1][i]), y = TAB[A].indexOf(wins[3][i]); c = (mk[p] - (-1) * x - 1 * y) % 26; out += TAB[A][(c + 26) % 26]; }
    else { const A = 0, L = 13, x = TAB[A].indexOf(wins[1][i]); const xl = i >= L ? TAB[A].indexOf(wins[1][i - L]) : 0; const cl = i >= L ? TAB[A].indexOf(out[i - L]) : 0;
      // D = C + s1 C_{i-L} + s2 x (+ s1 s2 xl pour p2a), s1 = +1, s2 = -1 : C = D - s1 C_{i-L} - s2 x (- s1 s2 xl)
      let D = mk[p]; c = D - 1 * cl + 1 * x + (mode === 'p2a' ? 1 * xl * (1 * -1) * -1 : 0); if (mode === 'p2a') c = D - cl + x - (1 * -1) * xl; out += TAB[A][((c % 26) + 26) % 26]; } } return out; }
for (const mode of ['c3', 'p2a', 'c5']) {
  const WN = mode === 'c5' ? wins.slice(0, 5) : wins.slice(0, 3); let G; const T0 = T.txt[0]; T.txt[0] = planted(mode);
  if (mode === 'c5') { const Gs = []; for (let k = 0; k < 1; k++) Gs.push(D8.sliceC5(T.txt, WN, 0, 1, null)); G = Gs[0]; } else G = D8.sliceC3(mode, T.txt, WN, 0, WN.length, null);
  const H = naiveHist(mode, WN); let bad = 0, tot = 0; const plantedJeux = []; for (let j = 0; j <= 24; j++) { const h = D8.hvOf(G.baseCnt, G.candCnt, 0, j); if (h.some((x) => x)) plantedJeux.push(j + '(' + h.reduce((a, b) => a + b, 0) + ')'); }
  for (let j = 0; j <= 24; j++) for (let t = 0; t < NT; t++) { const h = D8.hvOf(G.baseCnt, G.candCnt, t, j); for (let v = 0; v < D8.HV; v++) { tot += H[j][t][v]; if (h[v] !== H[j][t][v]) bad++; } }
  T.txt[0] = T0; log += 'B. ' + mode + ' : ' + WN.length + ' fenetres, M01 (deux fois) + M02-M20, 25 jeux (K4 non lu) : cellules coherentes (jeu, texte) comptees naivement ' + tot + ' ; histogrammes differents : ' + bad + ' ; temoin plante (texte 0) coherent aux jeux : ' + plantedJeux + '\n'; }
fs.mkdirSync(path.join(__dirname, 'res'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'res', 'verif_dlots28.txt'), log); console.log(log);
