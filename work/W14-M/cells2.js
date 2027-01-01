'use strict';
// cells2.js (W14-M) : cellules du LOT 2 (texte de la sculpture en cle courante, jeu de base, p 1..7).
// Pour une fenetre t (97 lettres), un tableau A, un signe s (+1 ou -1 : le flux ajoute s*t) et une periode p :
//   a (masque cote clair, M,V,RK ou M,RK,V)  : noeud = lettre claire, w = X_i = A(C_i) - s*A(t_i)           (kappa = -k)
//   b (masque au milieu V,M,RK)              : noeud = X_i,         w = A(P_i)                              (kappa = k)
//   c (masque en dernier V,RK,M ou RK,V,M)   : noeud = lettre chiffree, w = A(P_i) + s*A(t_i)               (kappa = k)
//   d (RK,M,V : masque au milieu)            : noeud = A(P_i) + s*A(t_i), w = A(C_i)                        (kappa = -k)
// Indice de resultat : ((kind*7 + (p-1))*4 + A*2 + si)*NT + t   (si = 0 pour s=+1, 1 pour s=-1).
// Bibliotheque : require('./cells2.js').
const X = require('./lib14.js');
const { AIDX, evalEdges, md } = X;
const SET = X.SETS[0], n = SET.n;
const RKs = []; for (let p = 1; p <= 7; p++) RKs[p] = X.rankArrays(SET, p);
const Ma = new Int32Array(24), Wa = new Int32Array(24), Mb = new Int32Array(24), Wb = new Int32Array(24), Mc = new Int32Array(24), Wc = new Int32Array(24), Md = new Int32Array(24), Wd = new Int32Array(24);
const aPs = [new Int32Array(24), new Int32Array(24)];
for (let A = 0; A < 2; A++) for (let e = 0; e < n; e++) aPs[A][e] = AIDX[A][SET.pc[e]];
const pcA = Int32Array.from(SET.pc);
function prep(texts) { // par texte : indices (2 tableaux) et codes aux 24 positions
  return texts.map((s) => { const d = { idx: [X.idxText(s, 0), X.idxText(s, 1)], cc: new Int32Array(24), ci: [new Int32Array(24), new Int32Array(24)] };
    for (let e = 0; e < n; e++) { d.cc[e] = s.charCodeAt(SET.pos[e]) - 65; d.ci[0][e] = d.idx[0][SET.pos[e]]; d.ci[1][e] = d.idx[1][SET.pos[e]]; } return d; });
}
// remplit res (Int8Array de taille 4*7*4*NT) pour une fenetre
function windowCells(win, tdata, res) {
  const NT = tdata.length;
  for (let A = 0; A < 2; A++) {
    const ti = X.idxText(win, A), aP = aPs[A];
    for (let si = 0; si < 2; si++) {
      const s = si === 0 ? 1 : -1;
      // t + s*t aux crib : tt[e]
      for (let t = 0; t < NT; t++) {
        const d = tdata[t], ci = d.ci[A];
        for (let e = 0; e < n; e++) {
          const tv = ti[SET.pos[e]] * s;
          Ma[e] = pcA[e]; Wa[e] = md(ci[e] - tv);
          Mb[e] = Wa[e]; Wb[e] = aP[e];
          Mc[e] = d.cc[e]; Wc[e] = md(aP[e] + tv);
          Md[e] = Wc[e]; Wd[e] = ci[e];
        }
        for (let p = 1; p <= 7; p++) {
          const R = RKs[p], base = (((p - 1) * 4 + A * 2 + si) * NT + t), step = 7 * 4 * NT;
          res[0 * step + base] = evalEdges(n, Ma, R, Wa, null);
          res[1 * step + base] = evalEdges(n, Mb, R, Wb, null);
          res[2 * step + base] = evalEdges(n, Mc, R, Wc, null);
          res[3 * step + base] = evalEdges(n, Md, R, Wd, null);
        }
      }
    }
  }
}
// une cellule isolee avec detail (alertes, temoins) ; renvoie checks ou -1
function oneCell(win, text, kind, p, A, si, detail) {
  const d = prep([text])[0], ti = X.idxText(win, A), aP = aPs[A], s = si === 0 ? 1 : -1, ci = d.ci[A];
  const M = new Int32Array(24), W = new Int32Array(24);
  for (let e = 0; e < n; e++) { const tv = ti[SET.pos[e]] * s, x = md(ci[e] - tv), v = md(aP[e] + tv);
    if (kind === 0) { M[e] = pcA[e]; W[e] = x; } else if (kind === 1) { M[e] = x; W[e] = aP[e]; } else if (kind === 2) { M[e] = d.cc[e]; W[e] = v; } else { M[e] = v; W[e] = ci[e]; } }
  return evalEdges(n, M, RKs[p], W, detail);
}
module.exports = { prep, windowCells, oneCell, RKs };
