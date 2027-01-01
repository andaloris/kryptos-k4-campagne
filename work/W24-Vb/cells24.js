'use strict';
// cells24.js (W24-B) : cellules "masque libre + cle periodique p 1..PMAX + un flux" (types a-d de E50 lot 2 / E70), generalisation de work/W21-B/cells21.js :
//   (1) periodes p = p0..p1 au choix (PMAX arbitraire, noyau evalEdges inchange, copie lib21.js) ; (2) le flux peut dependre de p (cle progressive q = p) : on appelle streamCells pour un p seul.
// Types (A = tableau, s = signe, t = flux) : a masque cote clair (noeud = lettre claire, w = A(C) - s*t) ; b (noeud = A(C) - s*t, w = A(P)) ; c masque en dernier (noeud = lettre chiffree, w = A(P) + s*t) ; d (noeud = A(P) + s*t, w = A(C)).
// Indice de resultat : ((kind*PMAX + (p-1))*4 + A*2 + si)*NT + t  (si = 0 pour s=+1, 1 pour s=-1). Pour PMAX = 7 : meme disposition que cells21.js.
// Fournit : mkCtx(setId, pmax), prep, streamCells(ctx, tdata, tv, res, p0, p1), oneCell/readCell/scoreRead (reexportes de cells21.js : meme ctx). Bibliotheque : require('./cells24.js').
const X = require('./lib21.js'), C21 = require('./cells21.js');
const { evalEdges, md, AIDX } = X;
function mkCtx(setId, pmax) {
  const SET = X.SETS[setId]; if (SET.id !== setId) throw new Error('jeu'); const n = SET.n;
  const RKs = []; for (let p = 1; p <= pmax; p++) RKs[p] = X.rankArrays(SET, p);
  const fl = new Int32Array(n); for (let e = 0; e < n; e++) fl[e] = SET.pos[e] + SET.dl[e];
  const aPs = [new Int32Array(n), new Int32Array(n)]; for (let A = 0; A < 2; A++) for (let e = 0; e < n; e++) aPs[A][e] = AIDX[A][SET.pc[e]];
  let delta = 0; for (let e = 0; e < n; e++) if (SET.dl[e] !== 0) delta = SET.dl[e];
  return { SET, n, pmax, RKs, fl, aPs, pcA: Int32Array.from(SET.pc), delta, M: [0, 1, 2, 3].map(() => new Int32Array(n)), W: [0, 1, 2, 3].map(() => new Int32Array(n)) };
}
function prep(ctx, texts) { return C21.prep(ctx, texts); }
function streamCells(ctx, tdata, tv, res, p0, p1) {
  const NT = tdata.length, n = ctx.n, fl = ctx.fl, pcA = ctx.pcA, RKs = ctx.RKs, PM = ctx.pmax;
  const [Ma, Mb, Mc, Md] = ctx.M, [Wa, Wb, Wc, Wd] = ctx.W;
  for (let A = 0; A < 2; A++) {
    const ti = tv[A], aP = ctx.aPs[A];
    for (let si = 0; si < 2; si++) {
      const s = si === 0 ? 1 : -1;
      for (let t = 0; t < NT; t++) {
        const d = tdata[t], ci = d.ci[A];
        for (let e = 0; e < n; e++) {
          const tvv = ti[fl[e]] * s;
          Ma[e] = pcA[e]; Wa[e] = md(ci[e] - tvv);
          Mb[e] = Wa[e]; Wb[e] = aP[e];
          Mc[e] = d.cc[e]; Wc[e] = md(aP[e] + tvv);
          Md[e] = Wc[e]; Wd[e] = ci[e];
        }
        for (let p = p0; p <= p1; p++) {
          const R = RKs[p], base = (((p - 1) * 4 + A * 2 + si) * NT + t), step = PM * 4 * NT;
          res[0 * step + base] = evalEdges(n, Ma, R, Wa, null);
          res[1 * step + base] = evalEdges(n, Mb, R, Wb, null);
          res[2 * step + base] = evalEdges(n, Mc, R, Wc, null);
          res[3 * step + base] = evalEdges(n, Md, R, Wd, null);
        }
      }
    }
  }
}
module.exports = { mkCtx, prep, streamCells, oneCell: C21.oneCell, readCell: C21.readCell, scoreRead: C21.scoreRead };
