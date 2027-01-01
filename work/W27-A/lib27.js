'use strict';
// lib27.js (W27-A) : classes de configurations (lettre perdue / ajoutee, g enumere, dedoublonnage) et noyau du LOT A (E50 lot 1) sous decalage.
// Role   : (1) classes(delta, L) : pour un decalage (0, +1, -1) et un lag L, les configurations distinctes du vecteur des 24 indices graves lus par l'autocle
//              (definition du plan, section 1 (2)-(4) ; meme convention que work/W24-C/plan.md) ; (2) lot1Class : une cellule du lot A ;
//              (3) lot1TextClasses : toutes les cellules d'un texte pour un delta ; (4) structV : v structurel sans texte (cote clair).
// Usage  : bibliotheque (require('./lib27.js')). Aucune sortie. Utilise lib14.js (copie non modifiee de work/W14-M/lib14.js : evalEdges, AIDX, SETS...).
// Entrees: work/W6-F/jeux.json via lib14.js (positions et lettres des 24 mots connus).
const X = require('./lib14.js');
const { AIDX, evalEdges, md } = X;
const S0 = X.SETS[0];
const NK = 24;
const POS = Array.from(S0.pos), PC = Array.from(S0.pc);
const XV = (delta) => POS.map((p) => (p <= 33 ? p : p + delta));
function gRange(delta) { const a = []; if (delta === 1) for (let g = 34; g <= 63; g++) a.push(g); else if (delta === -1) for (let g = 34; g <= 62; g++) a.push(g); else a.push(-1); return a; }
// indice grave lu pour la position vraie z a la valeur g (delta +1 : z=g retire ; delta -1 : z>=g -> z+1)
function srcOf(delta, g, z) {
  if (z < 0) return -1;
  if (delta === 0) return z;
  if (delta === 1) return z < g ? z : (z === g ? -1 : z - 1);
  return z < g ? z : z + 1;
}
const CL = {}; // cache classes
function classes(delta, L) {
  const key = delta + '|' + L; if (CL[key]) return CL[key];
  const xs = XV(delta), seen = new Map(), out = [];
  for (const g of gRange(delta)) {
    const src = new Int32Array(NK), zz = new Int32Array(NK);
    for (let e = 0; e < NK; e++) { const z = xs[e] - L; zz[e] = z; src[e] = srcOf(delta, g, z); }
    const k = Array.from(src).join(',');
    if (!seen.has(k)) { const c = { g0: g, gs: [g], src, zz, delta, L }; seen.set(k, c); out.push(c); } else seen.get(k).gs.push(g);
  }
  CL[key] = out; return out;
}
// vecteur de l'ancien calcul (jeux 25-26 de W14-M) : source lue a l'indice grave pos - L (i >= L)
function oldVector(L) { return POS.map((p) => (p >= L ? p - L : -1)); }
// indice global des classes : classIndex[delta][L] = indice de la 1re classe
function classTable(delta) { const t = []; let n = 0; for (let L = 1; L <= 96; L++) { const cs = classes(delta, L); t.push({ L, first: n, n: cs.length, cs }); n += cs.length; } return { rows: t, total: n }; }
// cellule : index = ((ci*12 + (p-1))*2 + A)*2 + sg)*2 + side   (ci = indice global de la classe)
const NCELL_PER_CLASS = 12 * 2 * 2 * 2;
const Me = new Int32Array(32), We = new Int32Array(32), Re = new Int32Array(32), Xv = new Int32Array(32), Vl = new Int32Array(32);
const Xe = XV(0); // sera remplace par delta
function lot1TextClasses(text, delta, CT, out) { // out : Int8Array(CT.total * 96) = checks ou -1
  const xs = XV(delta);
  for (let A = 0; A < 2; A++) {
    const Ci = X.idxText(text, A), a = AIDX[A];
    for (const row of CT.rows) for (let q = 0; q < row.n; q++) {
      const cl = row.cs[q], ci = row.first + q;
      for (let sg = 0; sg < 2; sg++) {
        let nv = 0;
        for (let e = 0; e < NK; e++) { const s = cl.src[e]; if (s < 0) continue; Xv[e] = md(sg === 0 ? Ci[POS[e]] - Ci[s] : Ci[POS[e]] + Ci[s]); Vl[nv++] = e; }
        for (let side = 0; side < 2; side++) {
          let n = 0;
          for (let q2 = 0; q2 < nv; q2++) { const e = Vl[q2]; if (side === 0) { Me[n] = PC[e]; We[n] = Xv[e]; } else { Me[n] = Xv[e]; We[n] = a[PC[e]]; } n++; }
          for (let p = 1; p <= 12; p++) {
            for (let q2 = 0; q2 < n; q2++) Re[q2] = xs[Vl[q2]] % p;
            out[((((ci * 12 + (p - 1)) * 2 + A) * 2 + sg) * 2) + side] = evalEdges(n, Me, Re, We, null);
          }
        }
      }
    }
  }
}
// une cellule avec detail (temoins) : renvoie checks ou -1 ; info.n
function lot1Class(text, delta, cl, p, A, sg, side, detail, info) {
  const xs = XV(delta), Ci = X.idxText(text, A), a = AIDX[A]; let n = 0;
  for (let e = 0; e < NK; e++) {
    const s = cl.src[e]; if (s < 0) continue;
    const xv = md(sg === 0 ? Ci[POS[e]] - Ci[s] : Ci[POS[e]] + Ci[s]);
    if (side === 0) { Me[n] = PC[e]; We[n] = xv; } else { Me[n] = xv; We[n] = a[PC[e]]; }
    Re[n] = xs[e] % p; n++;
  }
  if (info) info.n = n;
  return evalEdges(n, Me, Re, We, detail);
}
// v structurel (cote clair, aucun texte) : aretes - noeuds - rangs + composantes ; renvoie {n, v}
function structV(src, delta, p) {
  const xs = XV(delta); const par = new Map();
  const f = (a) => { while (par.get(a) !== a) { par.set(a, par.get(par.get(a))); a = par.get(a); } return a; };
  let n = 0; const nodes = new Set(), ranks = new Set();
  for (let e = 0; e < NK; e++) {
    if (src[e] < 0) continue; n++; const nn = 'n' + PC[e], rr = 'r' + (xs[e] % p); nodes.add(nn); ranks.add(rr);
    if (!par.has(nn)) par.set(nn, nn); if (!par.has(rr)) par.set(rr, rr); par.set(f(nn), f(rr));
  }
  const roots = new Set(); for (const k of par.keys()) roots.add(f(k));
  return { n, nodes: nodes.size, ranks: ranks.size, comps: roots.size, v: n - nodes.size - ranks.size + roots.size };
}
module.exports = { X, S0, NK, POS, PC, XV, gRange, srcOf, classes, oldVector, classTable, NCELL_PER_CLASS, lot1TextClasses, lot1Class, structV };
