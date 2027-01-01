'use strict';
// c1cells.js (W17-C) : equations du lot C1 (masque libre + deux cles periodiques libres) pour un flux X, et evaluation d'une cellule.
// Cellule C1 = (couple (p1,p2), tableau A 0=std 1=KRYPTOS, cote 0=clair 1=chiffre).
//   cote clair  : noeud = lettre claire, w = X_i ;  cote chiffre : noeud = A(lettre chiffree) (ou valeur du flux), w = A(lettre claire).
//   X = A(C_i) pour C1 ; X = D_L(i) pour la regression 2 (autocle en dernier).  Rang de cle = (pos + delta du jeu) mod p.
// Bibliotheque : require('./c1cells.js').
const X = require('./lib14.js'), L = require('./c1lib.js');
const { AIDX, md } = X;
const COUPLES = [[2, 7], [2, 9], [3, 5], [3, 7], [3, 8], [4, 5], [4, 7], [5, 6], [5, 7]];
const M = new Int32Array(32), W = new Int32Array(32), R1 = new Int32Array(32), R2 = new Int32Array(32);
// remplit M, W pour les equations valides (xv[e] defini pour e dans vl[0..nv-1]) ; renvoie n ; posE[q] = indice du crib
const posE = new Int32Array(32);
function build(set, A, side, xv, vl, nv) {
  const a = AIDX[A]; let n = 0;
  for (let q = 0; q < nv; q++) { const e = vl[q];
    if (side === 0) { M[n] = set.pc[e]; W[n] = xv[e]; } else { M[n] = xv[e]; W[n] = a[set.pc[e]]; }
    posE[n] = e; n++; }
  return n;
}
// evalue (p1,p2) sur les equations construites ; renvoie v = n - rang (coherent) ou -1 ; res optionnel (detail)
function evalCell(set, n, p1, p2, res) {
  for (let q = 0; q < n; q++) { const e = posE[q]; const ps = set.pos[e] + set.dl[e]; R1[q] = ps % p1; R2[q] = ps % p2; }
  const ok = L.solve2c(n, M, W, R1, R2, p1, p2);
  if (!ok) return -1;
  return n - L.rank13(n, M, R1, R2, p1, p2);
}
const xv = new Int32Array(32), vl = new Int32Array(32);
// toutes les cellules C1 d'un texte pour un jeu : out[36], index = couple*4 + A*2 + cote
function c1Text(text, set, out) {
  for (let A = 0; A < 2; A++) {
    const Ci = X.idxText(text, A); let nv = 0;
    for (let e = 0; e < set.n; e++) { xv[e] = Ci[set.pos[e]]; vl[nv++] = e; }
    for (let side = 0; side < 2; side++) { const n = build(set, A, side, xv, vl, nv);
      for (let c = 0; c < COUPLES.length; c++) out[c * 4 + A * 2 + side] = evalCell(set, n, COUPLES[c][0], COUPLES[c][1], null); }
  }
}
// regression 1 : X = C, p1 = 1, p2 = 1..12 : out[48] (meme indexation que cells14.regText : ((p-1)*2 + A)*2 + cote)
function regC(text, set, out) {
  for (let A = 0; A < 2; A++) {
    const Ci = X.idxText(text, A); let nv = 0;
    for (let e = 0; e < set.n; e++) { xv[e] = Ci[set.pos[e]]; vl[nv++] = e; }
    for (let side = 0; side < 2; side++) { const n = build(set, A, side, xv, vl, nv);
      for (let p = 1; p <= 12; p++) out[((p - 1) * 2 + A) * 2 + side] = evalCell(set, n, 1, p, null); }
  }
}
// regression 2 : X = D_L, p1 = 1, p2 = 1..12 : meme indexation que cells14.lot1Text (NC1 = 9216)
function regD(text, set, out) {
  for (let A = 0; A < 2; A++) {
    const Ci = X.idxText(text, A);
    for (let Lg = 1; Lg <= 96; Lg++) for (let sg = 0; sg < 2; sg++) {
      let nv = 0;
      for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i >= Lg) { xv[e] = md(sg === 0 ? Ci[i] - Ci[i - Lg] : Ci[i] + Ci[i - Lg]); vl[nv++] = e; } }
      for (let side = 0; side < 2; side++) { const n = build(set, A, side, xv, vl, nv);
        for (let p = 1; p <= 12; p++) out[((((p - 1) * 96 + (Lg - 1)) * 2 + A) * 2 + sg) * 2 + side] = evalCell(set, n, 1, p, null); }
    }
  }
}
// une cellule isolee avec detail (temoins) : renvoie {v, k1, k2, mask}
function oneCell(text, set, A, side, p1, p2) {
  const Ci = X.idxText(text, A); let nv = 0;
  for (let e = 0; e < set.n; e++) { xv[e] = Ci[set.pos[e]]; vl[nv++] = e; }
  const n = build(set, A, side, xv, vl, nv);
  for (let q = 0; q < n; q++) { const e = posE[q]; const ps = set.pos[e] + set.dl[e]; R1[q] = ps % p1; R2[q] = ps % p2; }
  const res = {}; const ok = L.solve2(n, M, W, R1, R2, p1, p2, res);
  if (!ok) return { v: -1 };
  return { v: n - L.rank13(n, M, R1, R2, p1, p2), k1: res.k1, k2: res.k2, mask: res.mask, n };
}
module.exports = { COUPLES, c1Text, regC, regD, oneCell };
