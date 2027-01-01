'use strict';
// cells14.js (W14-M) : construit les aretes des cellules des lots 1 et 2 et appelle le noyau de lib14.js.
// Cellule lot 1 : (p 1..12, L 1..96, tableau A 0=std 1=KRYPTOS, signe sg 0='-' 1='+', cote 0=clair(a) 1=chiffre(b)),
//   flux X_i = A(C_i) -/+ A(C_{i-L}) pour i >= L.  Indice de cellule : ((((p-1)*96 + (L-1))*2 + A)*2 + sg)*2 + cote.
// Cellule regression : X = C : ((p-1)*2 + A)*2 + cote.
// Cellule lot 2 : voir lot2.js (types a,b,c,d).
// Bibliotheque : require('./cells14.js').
const X = require('./lib14.js');
const { AIDX, evalEdges, md } = X;
const NC1 = 12 * 96 * 2 * 2 * 2;
const Me = new Int32Array(32), We = new Int32Array(32), Re = new Int32Array(32), Xs = new Int32Array(32);
const posE = new Int32Array(32);

// remplit Me, We (et posE) pour le flux X ; renvoie n aretes. kind : 'a' | 'b'
function fillAB(set, A, side, xval, valid, nvalid) {
  // xval[e] : flux au crib e (jeu), valid[e] : indices d'aretes utilisables
  const a = AIDX[A]; let n = 0;
  for (let q = 0; q < nvalid; q++) {
    const e = valid[q];
    if (side === 0) { Me[n] = set.pc[e]; We[n] = xval[e]; } else { Me[n] = xval[e]; We[n] = a[set.pc[e]]; }
    posE[n] = e; n++;
  }
  return n;
}
function ranks(set, p, n) { for (let q = 0; q < n; q++) { const e = posE[q]; Re[q] = (set.pos[e] + set.dl[e]) % p; } }

const xv = new Int32Array(32), vl = new Int32Array(32);
// une cellule lot 1 (utilise pour temoins et detail) ; renvoie checks ou -1 ; n = nb d'aretes dans info.n
function lot1Cell(text, set, p, Lg, A, sg, side, detail, info) {
  const Ci = X.idxText(text, A); let nv = 0;
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i >= Lg) { xv[e] = md(sg === 0 ? Ci[i] - Ci[i - Lg] : Ci[i] + Ci[i - Lg]); vl[nv++] = e; } }
  const n = fillAB(set, A, side, xv, vl, nv); ranks(set, p, n);
  if (info) { info.n = n; info.M = Array.from(Me.subarray(0, n)); info.W = Array.from(We.subarray(0, n)); info.R = Array.from(Re.subarray(0, n)); }
  return evalEdges(n, Me, Re, We, detail);
}
// toutes les cellules d'un texte pour un jeu : out[NC1] = checks ou -1
function lot1Text(text, set, out) {
  for (let A = 0; A < 2; A++) {
    const Ci = X.idxText(text, A);
    for (let Lg = 1; Lg <= 96; Lg++) for (let sg = 0; sg < 2; sg++) {
      let nv = 0;
      for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i >= Lg) { xv[e] = md(sg === 0 ? Ci[i] - Ci[i - Lg] : Ci[i] + Ci[i - Lg]); vl[nv++] = e; } }
      for (let side = 0; side < 2; side++) {
        const n = fillAB(set, A, side, xv, vl, nv);
        for (let p = 1; p <= 12; p++) {
          ranks(set, p, n);
          out[((((p - 1) * 96 + (Lg - 1)) * 2 + A) * 2 + sg) * 2 + side] = evalEdges(n, Me, Re, We, null);
        }
      }
    }
  }
}
// regression : X = C, p 1..12 ; out[48]
function regText(text, set, out) {
  for (let A = 0; A < 2; A++) {
    const Ci = X.idxText(text, A); let nv = 0;
    for (let e = 0; e < set.n; e++) { xv[e] = Ci[set.pos[e]]; vl[nv++] = e; }
    for (let side = 0; side < 2; side++) {
      const n = fillAB(set, A, side, xv, vl, nv);
      for (let p = 1; p <= 12; p++) { ranks(set, p, n); out[((p - 1) * 2 + A) * 2 + side] = evalEdges(n, Me, Re, We, null); }
    }
  }
}
function regCell(text, set, p, A, side, detail) {
  const o = new Int8Array(48); const Ci = X.idxText(text, A); let nv = 0;
  for (let e = 0; e < set.n; e++) { xv[e] = Ci[set.pos[e]]; vl[nv++] = e; }
  const n = fillAB(set, A, side, xv, vl, nv); ranks(set, p, n);
  return evalEdges(n, Me, Re, We, detail);
}
function cellName1(c) { const side = c & 1, sg = (c >> 1) & 1, A = (c >> 2) & 1, rest = c >> 3, Lg = (rest % 96) + 1, p = ((rest / 96) | 0) + 1;
  return { p, L: Lg, A, sg, side }; }
module.exports = { NC1, lot1Cell, lot1Text, regText, regCell, cellName1 };
