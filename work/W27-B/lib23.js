// W23-C lib23.js : solveur etendu (bibliotheque ; rien a lancer). Date : 19/12/2026.
// Hypothese : d_i = k1[i mod p1] + k2[i mod p2] + d*floor(i/q) + s*t_i  (mod 26), k1 k2 LIBRES (voir plan.md). d_i = A(C_i) + g*A(P_i), 4 flux f.
//   C1 t_i = A(C_{i-L}) (L 1..96, equations i >= L) ; C2 t_i = A(P_{i-L}) (equation si i et i-L connues) ;
//   C3 deux pas d1*floor(i/p1) + d2*floor(i/p2), pas de flux t (couples p1 < p2) ;
//   C4 t = fenetre de 97 lettres de la sculpture (17 430, lib15.loadWindows) ; C5 t = flux Gromark base 10 (lib17.loadGR) ; C0 aucun flux t (regression).
// Noyau : lib15.js/lib17.js (copies de W17-A) : prep(cr,p1,p2) -> cycles ; coherent <=> somme alternee nulle mod 26 sur chaque cycle.
//   C1-C3 : sommes de cycles X_c (de D), Y_c (du flux), Z_c (du pas) ; test X_c - s*Y_c - d*Z_c = 0 pour tout c.
//   C4-C5 : table B_c(w) par fenetre/flux, indexee par (B_0,B_1) ; on exige B_c(w) = s*(X_c - d*Z_c).
// Fournit : scanLot23 (balayage exact), readSys23 (lecture directe). Sorties : aucune (module).
'use strict';
const X = require('./lib17.js');
const L = X.L, COUPLES = X.COUPLES, IA = X.IA, ALPHS = X.ALPHS, SG = X.SG;
const m26 = x => ((x % 26) + 26) % 26;
let _W = null; const getW = () => _W || (_W = L.loadWindows());
const D25 = []; for (let d = 1; d <= 25; d++) D25.push(d);

// sommes de cycles reduites mod 26 ; vec indexe comme la liste d'equations de P
function cycleSums(P, vec) {
  const C = P.cycles.length, out = new Int32Array(C);
  for (let c = 0; c < C; c++) { const cy = P.cycles[c]; let s = 0; for (let k = 0; k < cy.js.length; k++) s += cy.cs[k] * vec[cy.js[k]]; out[c] = m26(s); }
  return out;
}

// opts : {couples, dList (defaut 1..25 ; [0] = regression d=0 : q=p1 seul), minChecks, minRecord, pairs ('reg' pour C3 : un pas nul), GR}
// Renvoie {tally[t][checks], nSys (systemes par texte), cells}.  cb(t, rec) pour les coherents a >= minRecord verifications.
function scanLot23(lot, set, texts, opts, cb) {
  const o = opts || {}, cr = X.cribs(set), T = texts.length, setId = set.id;
  const dList = o.dList || D25, zeroMode = dList.length === 1 && dList[0] === 0;
  const minChecks = o.minChecks || 1, minRecord = o.minRecord || 99, couples = o.couples || COUPLES;
  const tally = texts.map(() => new Float64Array(30)), cells = new Map(); let nSys = 0;
  const LET = new Int16Array(200); for (const e of cr) LET[e.pos] = e.p.charCodeAt(0);
  const allJs = cr.map((e, j) => j);
  const DF = texts.map(ct => [0, 1, 2, 3].map(f => L.Dvec(ct, cr, f)));
  const sigmas = (lot === 'C0' || lot === 'C3') ? [1] : [1, -1];
  const emit = (t, rec) => { tally[t][rec.checks]++; if (rec.checks >= minRecord && cb) cb(t, rec); };

  if (lot === 'C0' || lot === 'C1' || lot === 'C2') {
    for (const [p1, p2] of couples) {
      const qs = zeroMode ? [p1] : (p1 === p2 ? [p1] : [p1, p2]);
      const cnt = new Float64Array(T); let cmax = 0;
      const nLg = lot === 'C0' ? 1 : 96;
      for (let Lg = (lot === 'C0' ? 0 : 1); Lg <= (lot === 'C0' ? 0 : nLg); Lg++) {
        const js = lot === 'C0' ? allJs : X.subsetFor(lot === 'C1' ? 'A1' : 'A2', cr, Lg);
        const P = X.getPrep(setId, cr, js, p1, p2), C = P.checks;
        if (C < minChecks) continue;
        cmax = Math.max(cmax, C);
        const sub = js.map(j => cr[j]), n = sub.length;
        const Z = qs.map(q => cycleSums(P, sub.map(e => Math.floor(e.pos / q))));
        nSys += qs.length * dList.length * sigmas.length * 4;
        for (let t = 0; t < T; t++) {
          const ct = texts[t];
          for (let f = 0; f < 4; f++) {
            const Dfull = DF[t][f], D = n === cr.length ? Dfull : Int32Array.from(js.map(j => Dfull[j]));
            const Xc = cycleSums(P, D); let Yc = null;
            if (lot !== 'C0') {
              const ia = IA[f >> 1], S = new Int32Array(n);
              if (lot === 'C1') for (let j = 0; j < n; j++) S[j] = ia[ct.charCodeAt(sub[j].pos - Lg)]; else for (let j = 0; j < n; j++) S[j] = ia[LET[sub[j].pos - Lg]];
              Yc = cycleSums(P, S);
            }
            for (const sg of sigmas) {
              const r = new Int32Array(C); for (let c = 0; c < C; c++) r[c] = m26(Xc[c] - (Yc ? sg * Yc[c] : 0));
              for (let qi = 0; qi < qs.length; qi++) {
                const Zq = Z[qi];
                for (const d of dList) {
                  let ok = true; for (let c = 0; c < C; c++) if ((r[c] - d * Zq[c]) % 26 !== 0) { ok = false; break; }
                  if (ok) { cnt[t]++; emit(t, { lot, p1, p2, param: lot === 'C0' ? 'q' + qs[qi] + 'd' + d : 'L' + Lg + 'q' + qs[qi] + 'd' + d, Lg, q: qs[qi], d, f, sg, checks: C, P, js }); }
                }
              }
            }
          }
        }
      }
      cells.set(p1 + ',' + p2, { cnt, checksMax: cmax });
    }
    return { tally, nSys, cells };
  }

  if (lot === 'C3') {
    for (const [p1, p2] of couples) {
      if (p1 === p2) continue;
      const P = X.getPrep(setId, cr, allJs, p1, p2), C = P.checks; if (C < minChecks) continue;
      const Z1 = cycleSums(P, cr.map(e => Math.floor(e.pos / p1))), Z2 = cycleSums(P, cr.map(e => Math.floor(e.pos / p2)));
      const pairs = []; if (o.pairs === 'reg') { for (const d of D25) { pairs.push([d, 0]); pairs.push([0, d]); } } else for (const a of D25) for (const b of D25) pairs.push([a, b]);
      nSys += pairs.length * 4; const cnt = new Float64Array(T);
      for (let t = 0; t < T; t++) for (let f = 0; f < 4; f++) {
        const Xc = cycleSums(P, DF[t][f]);
        for (const [d1, d2] of pairs) {
          let ok = true; for (let c = 0; c < C; c++) if ((Xc[c] - d1 * Z1[c] - d2 * Z2[c]) % 26 !== 0) { ok = false; break; }
          if (ok) { cnt[t]++; emit(t, { lot, p1, p2, param: 'd1_' + d1 + 'd2_' + d2, d1, d2, f, sg: 1, checks: C, P, js: allJs }); }
        }
      }
      cells.set(p1 + ',' + p2, { cnt, checksMax: C });
    }
    return { tally, nSys, cells };
  }

  // C4 / C5
  const isW = lot === 'C4', W = isW ? getW() : null, GRd = isW ? null : (o.GR || X.loadGR());
  const nF = isW ? W.nW : GRd.n, nV = isW ? 2 : 1;
  for (const [p1, p2] of couples) {
    const qs = zeroMode ? [p1] : (p1 === p2 ? [p1] : [p1, p2]);
    const P = X.getPrep(setId, cr, allJs, p1, p2), C = P.checks; if (C < minChecks) continue;
    const Z = qs.map(q => cycleSums(P, cr.map(e => Math.floor(e.pos / q))));
    // tables B_c(w)
    const Bm = [], start = [], order = [];
    for (let v = 0; v < nV; v++) {
      const src = isW ? W.RW[v] : GRd.arr, B = [];
      for (let c = 0; c < C; c++) {
        const cy = P.cycles[c], arr = new Int8Array(nF), cs = cy.cs, ri = cy.ri, K = cs.length;
        for (let w = 0; w < nF; w++) { const base = w * 97; let s = 0; for (let k = 0; k < K; k++) s += cs[k] * src[base + ri[k]]; arr[w] = m26(s); }
        B.push(arr);
      }
      Bm.push(B);
      const nK = C >= 2 ? 676 : 26, key = new Int16Array(nF), cntK = new Int32Array(nK + 1);
      for (let w = 0; w < nF; w++) { const kk = C >= 2 ? B[0][w] * 26 + B[1][w] : B[0][w]; key[w] = kk; cntK[kk + 1]++; }
      for (let k = 0; k < nK; k++) cntK[k + 1] += cntK[k];
      const st = Int32Array.from(cntK), pos = Int32Array.from(cntK), ord = new Int32Array(nF);
      for (let w = 0; w < nF; w++) ord[pos[key[w]]++] = w;
      start.push(st); order.push(ord);
    }
    nSys += nF * qs.length * dList.length * 2 * 4; const cnt = new Float64Array(T);
    const c0 = C >= 2 ? 2 : 1, T0 = new Int32Array(C);
    for (let t = 0; t < T; t++) for (let f = 0; f < 4; f++) {
      const v = isW ? f >> 1 : 0, B = Bm[v], st = start[v], ord = order[v], Xc = cycleSums(P, DF[t][f]);
      for (let qi = 0; qi < qs.length; qi++) for (const d of dList) {
        const Zq = Z[qi];
        for (let sg = 1; sg >= -1; sg -= 2) {
          for (let c = 0; c < C; c++) T0[c] = m26(sg * (Xc[c] - d * Zq[c]));
          const kk = C >= 2 ? T0[0] * 26 + T0[1] : T0[0];
          for (let i = st[kk]; i < st[kk + 1]; i++) {
            const w = ord[i]; let ok = true;
            for (let c = c0; c < C; c++) if (B[c][w] !== T0[c]) { ok = false; break; }
            if (ok) { cnt[t]++; emit(t, isW ? { lot, p1, p2, param: 'w' + w + 'q' + qs[qi] + 'd' + d, w, q: qs[qi], d, f, sg, checks: C, P, js: allJs } : { lot, p1, p2, param: GRd.ids[w] + 'q' + qs[qi] + 'd' + d, gi: w, q: qs[qi], d, f, sg, checks: C, P, js: allJs }); }
          }
        }
      }
    }
    cells.set(p1 + ',' + p2, { cnt, checksMax: C });
  }
  return { tally, nSys, cells };
}

// lecture directe d'un systeme coherent. ctx : {GR} pour C5. Renvoie {plain ('?' = non fixe), fixes}
function readSys23(rec, set, ct, ctx) {
  const cr = X.cribs(set), P = rec.P, f = rec.f, a = f >> 1, ia = IA[a], A = ALPHS[a], sgf = SG[f], sub = rec.js.map(j => cr[j]);
  const Dfull = L.Dvec(ct, cr, f), D = rec.js.map(j => Dfull[j]), n = sub.length;
  const plain = new Int32Array(97).fill(-1); cr.forEach(e => { plain[e.pos] = ia[e.p.charCodeAt(0)]; });
  const step = x => rec.lot === 'C3' ? rec.d1 * Math.floor(x / rec.p1) + rec.d2 * Math.floor(x / rec.p2) : rec.d * Math.floor(x / rec.q);
  const sAt = x => {
    const sg = rec.sg; let t = 0;
    switch (rec.lot) {
      case 'C0': case 'C3': t = 0; break;
      case 'C1': if (x < rec.Lg) return null; t = sg * ia[ct.charCodeAt(x - rec.Lg)]; break;
      case 'C2': if (x < rec.Lg || plain[x - rec.Lg] < 0) return null; t = sg * plain[x - rec.Lg]; break;
      case 'C4': t = sg * getW().RW[a][rec.w * 97 + x]; break;
      case 'C5': t = sg * ctx.GR.arr[rec.gi * 97 + x]; break;
    }
    return t + step(x);
  };
  const b = new Int32Array(n);
  for (let j = 0; j < n; j++) { const s = sAt(sub[j].pos); b[j] = m26(D[j] - (s === null ? 0 : s)); }
  const nn = P.p1 + P.p2, val = new Int32Array(nn);
  for (let v = 0; v < nn; v++) if (P.coef[v]) { let s = 0; for (let j = 0; j < n; j++) s += P.coef[v][j] * b[j]; val[v] = m26(s); }
  const out = new Int32Array(97).fill(-1);
  for (const e of cr) out[e.pos] = ia[e.p.charCodeAt(0)];
  let fixes = 0;
  for (let x = 0; x < 97; x++) {
    const na = x % P.p1, nb = P.p1 + (x % P.p2);
    if (!P.coef[na] || !P.coef[nb] || P.comp[na] !== P.comp[nb]) continue;
    const s = sAt(x); if (s === null) continue;
    const dd = m26(val[na] + val[nb] + s), ci = ia[ct.charCodeAt(x)];
    const pi = sgf === -1 ? m26(ci - dd) : m26(dd - ci);
    out[x] = pi; plain[x] = pi;
  }
  let str = '';
  for (let x = 0; x < 97; x++) { if (out[x] < 0) str += '?'; else { str += A[out[x]]; fixes++; } }
  return { plain: str, fixes };
}
module.exports = { X, L, COUPLES, scanLot23, readSys23, getW, cycleSums, m26, D25 };
