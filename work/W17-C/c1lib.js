'use strict';
// c1lib.js (W17-C) : lot C1, noyau exact "masque libre + DEUX cles periodiques libres" (meme tableau).
// Ce que ca fait : equations mu[M_e] = W_e + k1[R1_e] + k2[R2_e] (mod 26), mu = masque injectif (noeud 0-25), k1 de periode p1, k2 de
//   periode p2. Jauge : k1[0] = 0 (decaler k1 de d et mu de d est une symetrie). Recherche en profondeur sur k1[1..p1-1]
//   (26 valeurs) ; a chaque profondeur j, le noyau exact de lib14.js (evalEdges : union-find + injectivite exacte) est appele sur
//   les equations de rang de cle 1 <= j (sous-systeme : un echec elague) avec w' = w + k1[r1] et kappa = k2.
//   rank13 : rang de la matrice (noeuds masque + p1 + p2 colonnes) sur Z13 -> verifications v = n - rang.
// Usage : bibliotheque (require('./c1lib.js')).  Entrees : listes d'equations (M, W, R1, R2).  Sorties : voir fonctions.
const X = require('./lib14.js');
const { evalEdges } = X;
const NMAX = 32;
const sM = new Int32Array(NMAX), sW = new Int32Array(NMAX), sR = new Int32Array(NMAX), sK = new Int32Array(NMAX), wp = new Int32Array(NMAX);
const cnt = new Int32Array(40), kk = new Int32Array(40);
const eqOf = [];
let calls = 0, nS = 0, P1 = 0;
function dfs(j) {
  const first = j === 0 ? 0 : 0;
  const hasEq = cnt[j] > (j ? cnt[j - 1] : 0);
  const vmax = (j === 0 || !hasEq) ? 1 : 26; // jauge k1[0]=0 ; rang sans equation : valeur sans effet
  for (let v = first; v < vmax; v++) {
    kk[j] = v;
    for (let e = (j ? cnt[j - 1] : 0); e < cnt[j]; e++) wp[e] = (sW[e] + v) % 26;
    calls++;
    if (evalEdges(cnt[j], sM, sR, wp, null) < 0) continue;
    if (j === P1 - 1) return true;
    if (dfs(j + 1)) return true;
  }
  return false;
}
// retourne true/false ; si res fourni : res.calls (nb d'appels du noyau), res.k1, res.mask (valeur par noeud ou -1), res.k2
function solve2(n, M, W, R1, R2, p1, p2, res) {
  // tri par R1 croissant (tri par denombrement)
  let c = 0; P1 = p1; const ct = new Int32Array(p1 + 1);
  for (let e = 0; e < n; e++) ct[R1[e] + 1]++;
  for (let r = 0; r < p1; r++) ct[r + 1] += ct[r];
  const pos = ct.slice(); // pos[r] = debut du rang r
  for (let e = 0; e < n; e++) { const d = pos[R1[e]]++; sM[d] = M[e]; sW[d] = W[e]; sR[d] = R2[e]; }
  for (let r = 0; r < p1; r++) cnt[r] = ct[r + 1];
  calls = 0; const ok = dfs(0);
  if (res) {
    res.calls = calls;
    if (ok) { // refaire le dernier etat pour le detail : kk[0..p1-1] contient la feuille
      res.k1 = Array.from(kk.subarray(0, p1));
      for (let e = 0; e < n; e++) wp[e] = (sW[e] + kk[0] * 0) % 26;
      // w' complet avec la feuille
      const idx = []; let q = 0;
      for (let r = 0; r < p1; r++) for (; q < cnt[r]; q++) wp[q] = (sW[q] + kk[r]) % 26;
      const d = {}; evalEdges(n, sM, sR, wp, d); res.mask = d.mask; res.k2 = d.key.slice(0, p2);
    }
  }
  return ok;
}
let totCalls = 0;
function solve2c(n, M, W, R1, R2, p1, p2) { const r = {}; const ok = solve2(n, M, W, R1, R2, p1, p2, r); totCalls += r.calls; return ok; }
// rang sur Z13 de la matrice des equations (colonnes : 26 noeuds masque, p1 cles 1, p2 cles 2)
const INV13 = [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12];
function rank13(n, M, R1, R2, p1, p2) {
  const nc = 26 + p1 + p2; const A = [];
  for (let e = 0; e < n; e++) { const row = new Int32Array(nc); row[M[e]] = 1; row[26 + R1[e]] = 12; row[26 + p1 + R2[e]] = 12; A.push(row); }
  let rk = 0;
  for (let c = 0; c < nc && rk < n; c++) {
    let piv = -1; for (let r = rk; r < n; r++) if (A[r][c] % 13) { piv = r; break; }
    if (piv < 0) continue;
    const t = A[piv]; A[piv] = A[rk]; A[rk] = t;
    const inv = INV13[A[rk][c] % 13];
    for (let r = rk + 1; r < n; r++) { const f = (A[r][c] * inv) % 13; if (f) for (let cc = c; cc < nc; cc++) A[r][cc] = ((A[r][cc] - f * A[rk][cc]) % 13 + 13) % 13; }
    rk++;
  }
  return rk;
}
function resetCalls() { totCalls = 0; } function getCalls() { return totCalls; }
module.exports = { solve2, solve2c, rank13, resetCalls, getCalls };
