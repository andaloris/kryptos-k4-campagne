'use strict';
// scan25b.js (W25-B, derive de scan24b.js de W24-B : pas et rangs de cle lus a l'indice VRAI e.idx ; lectures tenant compte du decalage ; identique au delta 0) : solveurs de la PARTIE 2 (bibliotheque ; rien a lancer).  Date : 19/12/2026.
//  scan2a(set, texts, opts, cb) : d_i = k1[i mod p1] + k2[i mod p2] + d*floor(i/q), k1 k2 libres, les 250 couples de E57, d 1..25, f 0..3.
//      opts.qMode = 'new' (q 1..48 hors p1 et p2 : lot P2a) ou 'reg' (q dans {p1,p2} : regression E57 A3). Test exact par cycles (lib15.prep, lib23.cycleSums).
//  scan2b(set, texts, opts, cb) : d_i = k[i mod p] + d1*floor(i/q1) + d2*floor(i/q2), p 1..20, 1 <= q1 < q2 <= 26, d1 d2 1..25, f 0..3. Test direct : dans chaque rang de cle utilise,
//      tous les b_j = D_j - d1 F1_j - d2 F2_j sont egaux mod 26 ; verifications = lettres utilisables - rangs utilises.
//  d_i = A(C_i) + g*A(P_i), g = -1 (f pair, c-p) ou +1 (f impair, c+p), tableau f>>1 (0 std, 1 KRYPTOS).
//  readSys2b(rec, set, ct) : lecture directe d'un systeme coherent de scan2b ('?' = rang de cle non fixe).
// Rappel : tally[t][verifs] = nombre de systemes coherents ; nSys = systemes testes par texte ; cb(t, rec) appele pour les coherents a verifs >= opts.minRecord.
const Z = require('./lib23.js'), X = Z.X, L = X.L, m26 = Z.m26;
const COUPLES = Z.COUPLES;
function scan2a(set, texts, opts, cb) {
  const o = opts || {}, cr = X.cribs(set), T = texts.length, setId = set.id, minRecord = o.minRecord || 99;
  const tally = texts.map(() => new Float64Array(40)); let nSys = 0; const cells = new Map();
  const allJs = cr.map((e, j) => j), DF = texts.map((ct) => [0, 1, 2, 3].map((f) => L.Dvec(ct, cr, f))), pos = cr.map((e) => e.idx);
  for (const [p1, p2] of COUPLES) {
    const P = X.getPrep(setId, cr, allJs, p1, p2), C = P.checks; if (C < 1) continue;
    let qs = []; if (o.qMode === 'reg') qs = p1 === p2 ? [p1] : [p1, p2]; else for (let q = 1; q <= 48; q++) if (q !== p1 && q !== p2) qs.push(q);
    const Zs = qs.map((q) => Z.cycleSums(P, pos.map((x) => Math.floor(x / q)))); nSys += qs.length * 25 * 4; const cnt = new Float64Array(T);
    for (let t = 0; t < T; t++) for (let f = 0; f < 4; f++) {
      const Xc = Z.cycleSums(P, DF[t][f]);
      for (let qi = 0; qi < qs.length; qi++) { const Zq = Zs[qi];
        for (let d = 1; d <= 25; d++) { let ok = true; for (let c = 0; c < C; c++) if ((Xc[c] - d * Zq[c]) % 26 !== 0) { ok = false; break; }
          if (ok) { tally[t][C]++; cnt[t]++; if (C >= minRecord && cb) cb(t, { lot: 'C0', p1, p2, q: qs[qi], d, f, sg: 1, checks: C, P, js: allJs, param: 'q' + qs[qi] + 'd' + d }); } } }
    }
    cells.set(p1 + ',' + p2, { cnt, C });
  }
  return { tally, nSys, cells };
}
function scan2b(set, texts, opts, cb) {
  const o = opts || {}, cr = X.cribs(set), T = texts.length, minRecord = o.minRecord || 99, n = cr.length, pos = cr.map((e) => e.idx);
  const tally = texts.map(() => new Float64Array(40)); let nSys = 0;
  const DF = texts.map((ct) => [0, 1, 2, 3].map((f) => L.Dvec(ct, cr, f)));
  const pList = o.pList || Array.from({ length: 20 }, (_, i) => i + 1);
  for (const p of pList) {
    const groups = new Map(); pos.forEach((x, j) => { const r = x % p; if (!groups.has(r)) groups.set(r, []); groups.get(r).push(j); });
    const EA = [], EB = []; for (const [, js] of groups) for (let k = 1; k < js.length; k++) { EA.push(js[0]); EB.push(js[k]); }
    const C = EA.length; if (C < 1) continue;
    const XC = texts.map((_, t) => [0, 1, 2, 3].map((f) => Int32Array.from(EA, (a, e) => m26(DF[t][f][EB[e]] - DF[t][f][a]))));
    for (let q1 = 1; q1 <= 26; q1++) for (let q2 = q1 + 1; q2 <= 26; q2++) {
      const U = Int32Array.from(EA, (a, e) => m26(Math.floor(pos[EB[e]] / q1) - Math.floor(pos[a] / q1))), V = Int32Array.from(EA, (a, e) => m26(Math.floor(pos[EB[e]] / q2) - Math.floor(pos[a] / q2)));
      nSys += 625 * 4;
      for (let t = 0; t < T; t++) for (let f = 0; f < 4; f++) {
        const Xe = XC[t][f], x0 = Xe[0], u0 = U[0], v0 = V[0];
        for (let d1 = 1; d1 <= 25; d1++) { const r0 = (x0 - d1 * u0 + 26 * 26 * 26) ;
          for (let d2 = 1; d2 <= 25; d2++) {
            if ((r0 - d2 * v0) % 26 !== 0) continue;
            let ok = true; for (let e = 1; e < C; e++) if ((Xe[e] - d1 * U[e] - d2 * V[e]) % 26 !== 0) { ok = false; break; }
            if (ok) { tally[t][C]++; if (C >= minRecord && cb) cb(t, { lot: 'P2b', p, q1, d1, q2, d2, f, checks: C, set }); }
          } }
      }
    }
  }
  return { tally, nSys };
}
// lectures directes (delta-aware : indice vrai idx = pos (<=33), pos + delta (>=63) ; positions gravees 34..62 non lues si delta != 0 ; idx > 97 non lu)
function trueIdx(x, delta) { if (delta === 0) return x; if (x <= 33) return x; if (x >= 63) return x + delta; return -1; }
function setDelta(set) { let d = 0; const cr = X.cribs(set); for (const e of cr) if (e.idx !== e.pos) d = e.idx - e.pos; return d; }
function readSys2b(rec, set, ct) {
  const cr = X.cribs(set), f = rec.f, a = f >> 1, A = L.ALPHS[a], ia = X.IA[a], sgf = L.SG[f], p = rec.p, Dv = L.Dvec(ct, cr, f), dl = setDelta(set);
  const stp = (x) => rec.d1 * Math.floor(x / rec.q1) + rec.d2 * Math.floor(x / rec.q2);
  const key = new Array(p).fill(null); cr.forEach((e, j) => { const r = e.idx % p; if (key[r] === null) key[r] = m26(Dv[j] - stp(e.idx)); });
  let str = '', fixes = 0;
  for (let x = 0; x < 97; x++) { const ix = trueIdx(x, dl); if (ix < 0) { str += '?'; continue; } const k = key[ix % p]; if (k === null) { str += '?'; continue; } const dd = m26(k + stp(ix)), ci = ia[ct.charCodeAt(x)]; str += A[sgf === -1 ? m26(ci - dd) : m26(dd - ci)]; fixes++; }
  return { plain: str, fixes };
}
// lecture directe pour P2a (equivalent de lib23.readSys23 pour le lot C0, lu a l'indice vrai)
function readSys2a(rec, set, ct) {
  const cr = X.cribs(set), P = rec.P, f = rec.f, a = f >> 1, ia = X.IA[a], A = L.ALPHS[a], sgf = L.SG[f], sub = rec.js.map((j) => cr[j]), dl = setDelta(set);
  const Dfull = L.Dvec(ct, cr, f), D = rec.js.map((j) => Dfull[j]), n = sub.length, step = (x) => rec.d * Math.floor(x / rec.q);
  const b = new Int32Array(n); for (let j = 0; j < n; j++) b[j] = m26(D[j] - step(sub[j].idx));
  const nn = P.p1 + P.p2, val = new Int32Array(nn);
  for (let v = 0; v < nn; v++) if (P.coef[v]) { let s2 = 0; for (let j = 0; j < n; j++) s2 += P.coef[v][j] * b[j]; val[v] = m26(s2); }
  const out = new Int32Array(97).fill(-1); let fixes = 0;
  for (let x = 0; x < 97; x++) { const ix = trueIdx(x, dl); if (ix < 0) continue; const na = ix % P.p1, nb = P.p1 + (ix % P.p2);
    if (!P.coef[na] || !P.coef[nb] || P.comp[na] !== P.comp[nb]) continue;
    const dd = m26(val[na] + val[nb] + step(ix)), ci = ia[ct.charCodeAt(x)]; out[x] = sgf === -1 ? m26(ci - dd) : m26(dd - ci); }
  let str = ''; for (let x = 0; x < 97; x++) { if (out[x] < 0) str += '?'; else { str += A[out[x]]; fixes++; } }
  return { plain: str, fixes };
}
module.exports = { Z, X, L, scan2a, scan2b, readSys2b, readSys2a, setDelta, COUPLES, m26 };
