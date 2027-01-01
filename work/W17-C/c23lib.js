'use strict';
// c23lib.js (W17-C) : lots C2, C3, C5 : le masque se lit sur un flux D connu partout ; test = "lettre claire connue -> D" est une
//   fonction INJECTIVE sur les positions connues couvertes. v = positions couvertes - lettres claires distinctes (egalites imposees).
//   Contient aussi la lecture directe (clair partiel via le masque connu sur les lettres connues) et le score quadgrammes.
// Usage : bibliotheque (require('./c23lib.js')).  Entrees : indices de texte dans le tableau (Int32Array 97), jeu de cribs de lib14.js.
const fs = require('fs'), path = require('path');
const X = require('./lib14.js');
const md = X.md;
const stM = new Int32Array(26), vM = new Int32Array(26), stI = new Int32Array(26); let ep = 0;
const Pb = new Int32Array(32), Db = new Int32Array(32);
// P[e] lettre claire (0-25), D[e] valeur (0-25) : renvoie v = n - distinctes, ou -1
function checkInj(n, P, D) {
  ep++; let distinct = 0;
  for (let e = 0; e < n; e++) {
    const p = P[e], d = D[e];
    if (stM[p] === ep) { if (vM[p] !== d) return -1; }
    else { if (stI[d] === ep) return -1; stM[p] = ep; vM[p] = d; stI[d] = ep; distinct++; }
  }
  return n - distinct;
}
// C2. mode 0 : D = C_i + s1 C_{i-L1} + s2 C_{i-L2} (i >= L2) ; mode 1 : composition exacte
//   D = C_i - s2 C_{i-L2} - s1 C_{i-L1} + s1 s2 C_{i-L1-L2} (i >= L1+L2).
function c2cell(Ci, set, L1, L2, s1, s2, mode) {
  let n = 0; const Lm = mode === 0 ? L2 : L1 + L2;
  for (let e = 0; e < set.n; e++) {
    const i = set.pos[e]; if (i < Lm) continue;
    const D = mode === 0 ? Ci[i] + s1 * Ci[i - L1] + s2 * Ci[i - L2] : Ci[i] - s2 * Ci[i - L2] - s1 * Ci[i - L1] + s1 * s2 * Ci[i - L1 - L2];
    Pb[n] = set.pc[e]; Db[n] = md(D); n++;
  }
  return checkInj(n, Pb, Db);
}
// C3 : D = C_i + s1 C_{i-L} + s2 t_i (i >= L), t fenetre dans le meme tableau
function c3cell(Ci, ti, set, L, s1, s2) {
  let n = 0;
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i < L) continue; Pb[n] = set.pc[e]; Db[n] = md(Ci[i] + s1 * Ci[i - L] + s2 * ti[i]); n++; }
  return checkInj(n, Pb, Db);
}
// C5 : D = C_i + s1 t1_i + s2 t2_i
function c5cell(Ci, t1, t2, set, s1, s2) {
  let n = 0;
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; Pb[n] = set.pc[e]; Db[n] = md(Ci[i] + s1 * t1[i] + s2 * t2[i]); n++; }
  return checkInj(n, Pb, Db);
}
// ---- quadgrammes
let QG = null, QTOT = 0, QFLOOR = 0;
function loadQuad() {
  if (QG) return;
  QG = new Float64Array(26 ** 4).fill(NaN); let tot = 0; const rows = [];
  for (const l of fs.readFileSync(path.join(X.ROOT, 'work/W2-P4/quadgrams.txt'), 'utf8').split(/\r?\n/)) { const f = l.trim().split(/\s+/); if (f.length < 2 || f[0].length !== 4) continue; rows.push([f[0], +f[1]]); tot += +f[1]; }
  QTOT = tot; QFLOOR = Math.log10(0.01 / tot);
  QG.fill(QFLOOR);
  for (const [q, c] of rows) { let k = 0; for (const ch of q) k = k * 26 + ch.charCodeAt(0) - 65; QG[k] = Math.log10(c / tot); }
}
// lecture directe : plain[] (-1 = inconnu) ; fenetres de 4 lettres toutes connues dont >= 1 n'est pas une lettre connue (crib) ;
// renvoie {n, score} (score = moyenne log10), n = nombre de fenetres
function readScore(plain, isCrib) {
  loadQuad(); let n = 0, s = 0;
  for (let i = 0; i + 4 <= plain.length; i++) {
    let ok = true, nov = false, k = 0;
    for (let j = 0; j < 4; j++) { const v = plain[i + j]; if (v < 0) { ok = false; break; } k = k * 26 + v; if (!isCrib[i + j]) nov = true; }
    if (ok && nov) { n++; s += QG[k]; }
  }
  return { n, score: n ? s / n : NaN };
}
// clair partiel pour un flux D (tableau Dfull[97], valeurs 0-25 ou -1 si hors portee) : masque = lettre connue -> D
function partialFromD(Dfull, set) {
  const m = new Array(26).fill(-1), inv = new Array(26).fill(-1);
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (Dfull[i] < 0) continue; m[set.pc[e]] = Dfull[i]; inv[Dfull[i]] = set.pc[e]; }
  const pl = new Array(Dfull.length).fill(-1);
  for (let j = 0; j < Dfull.length; j++) if (Dfull[j] >= 0 && inv[Dfull[j]] >= 0) pl[j] = inv[Dfull[j]];
  return pl;
}
module.exports = { checkInj, c2cell, c3cell, c5cell, readScore, partialFromD, loadQuad };
