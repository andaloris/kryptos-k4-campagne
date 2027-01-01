// W27-B lib27.js : solveur E75 sous LETTRE PERDUE OU AJOUTEE (bibliotheque ; rien a lancer). Date : 19/12/2026.
// Role : copie etendue de work/W23-C/lib23.js (memes lots C0-C5, memes definitions, meme test exact par cycles) ou toute dependance en la POSITION est lue a l'INDICE VRAI
//   x = pos (pos <= 33), pos + delta (pos >= 63) : rang de cle x mod p, pas d*floor(x/q), fenetre R_w[x], Gromark g[x], sources d'autocle. Les lettres (chiffre, clair) restent lues a la position gravee.
//   delta = 0 : redonne lib23 (regression). delta = +1 (jeu 26, lettre omise) et -1 (jeu 25, lettre en trop) : C1 (autocle par le chiffre VRAI) enumere g
//   (delta +1 : g = indice vrai de la lettre manquante 34..63 ; delta -1 : g = indice grave de la lettre en trop 34..62), configurations dedoublonnees sur le vecteur des indices graves lus.
// Entrees : lib15/lib17 (copies de W17-A, kernel cycles), work/W6-F/jeux.json (via W13-S/lib.js), work/W6-R/textes.txt. Sorties : aucune (module).
// Fournit : scanLot27(lot, set, texts, opts, cb), readSys27(rec, set, ct, ctx), c1Configs(cr, delta, Lg), score27(plain), tmap(x, delta).
'use strict';
const X = require('./lib17.js');
const L = X.L, COUPLES = X.COUPLES, IA = X.IA, ALPHS = X.ALPHS, SG = X.SG;
const m26 = x => ((x % 26) + 26) % 26;
let _W = null; const getW = () => _W || (_W = L.loadWindows());
const D25 = []; for (let d = 1; d <= 25; d++) D25.push(d);
const NX = 98; // indices vrais 0..97 au plus

function cycleSums(P, vec) {
  const C = P.cycles.length, out = new Int32Array(C);
  for (let c = 0; c < C; c++) { const cy = P.cycles[c]; let s = 0; for (let k = 0; k < cy.js.length; k++) s += cy.cs[k] * vec[cy.js[k]]; out[c] = m26(s); }
  return out;
}
// indice grave de la lettre d'indice vrai x (ou -1 si non lisible : 34..62+delta, ambigu selon g)
function tmap(x, delta) { if (delta === 0) return x < 97 ? x : -1; if (x <= 33) return x; if (x >= 63 + delta && x - delta <= 96) return x - delta; return -1; }
// CONFIGURATIONS d'un decalage L (autocle par le chiffre) : [{src: Int32Array (indice grave lu par equation, -1 = retiree), js: [indices d'equations gardees], g}]
function srcOf(z, delta, g) { // indice grave de la source d'indice vrai z, -1 si retiree
  if (z < 0) return -1;
  if (delta === 0) return z;
  if (delta === 1) return z < g ? z : (z === g ? -1 : z - 1);
  return z < g ? z : z + 1;
}
function c1Configs(cr, delta, Lg) {
  const gs = []; if (delta === 0) gs.push(-1); else { const hi = delta === 1 ? 63 : 62; for (let g = 34; g <= hi; g++) gs.push(g); }
  const seen = new Map(), out = [];
  for (const g of gs) {
    const src = Int32Array.from(cr.map(e => srcOf(e.idx - Lg, delta, g))), key = src.join(',');
    if (seen.has(key)) { seen.get(key).gs.push(g); continue; }
    const js = []; for (let j = 0; j < src.length; j++) if (src[j] >= 0) js.push(j);
    const cf = { src, js, g, gs: [g] }; seen.set(key, cf); out.push(cf);
  }
  return out;
}

// opts : {couples, dList (defaut 1..25 ; [0] = regression d=0), minChecks, minRecord, pairs ('reg'), GR}
// Renvoie {tally[t][checks], nSys, cells, nCfg}.  cb(t, rec) pour les coherents a >= minRecord verifications.
function scanLot27(lot, set, texts, opts, cb) {
  const o = opts || {}, cr = X.cribs(set), T = texts.length, delta = set.delta;
  const dList = o.dList || D25, zeroMode = dList.length === 1 && dList[0] === 0;
  const minChecks = o.minChecks || 1, minRecord = o.minRecord || 99, couples = o.couples || COUPLES;
  const tally = texts.map(() => new Float64Array(30)), cells = new Map(); let nSys = 0, nCfg = 0;
  const n24 = cr.length, allJs = cr.map((e, j) => j);
  const LETX = new Int16Array(200).fill(-1); for (const e of cr) LETX[e.idx] = e.p.charCodeAt(0);
  const DF = texts.map(ct => [0, 1, 2, 3].map(f => L.Dvec(ct, cr, f)));
  const sigmas = (lot === 'C0' || lot === 'C3') ? [1] : [1, -1];
  const emit = (t, rec) => { tally[t][rec.checks]++; if (rec.checks >= minRecord && cb) cb(t, rec); };
  const prepFor = (cache, js, p1, p2) => { const k = js.join(',') + '|' + p1 + '|' + p2; let P = cache.get(k); if (!P) { P = L.prep(js.map(j => cr[j]), p1, p2); cache.set(k, P); } return P; };

  if (lot === 'C0' || lot === 'C1' || lot === 'C2') {
    // configurations par L (independantes du couple)
    const cfgByL = [null];
    for (let Lg = 1; Lg <= 96; Lg++) {
      if (lot === 'C1') { cfgByL.push(c1Configs(cr, delta, Lg)); }
      else if (lot === 'C2') { const src = Int32Array.from(cr.map(e => (e.idx - Lg >= 0 && LETX[e.idx - Lg] >= 0) ? e.idx - Lg : -1)); const js = []; for (let j = 0; j < n24; j++) if (src[j] >= 0) js.push(j); cfgByL.push([{ src, js, g: -1, gs: [-1] }]); }
      else cfgByL.push([{ src: null, js: allJs, g: -1 }]);
    }
    for (let Lg = 1; Lg <= 96; Lg++) nCfg += cfgByL[Lg].length;
    for (const [p1, p2] of couples) {
      const qs = zeroMode ? [p1] : (p1 === p2 ? [p1] : [p1, p2]), cache = new Map();
      const cnt = new Float64Array(T); let cmax = 0;
      const Lrange = lot === 'C0' ? [0] : Array.from({ length: 96 }, (_, i) => i + 1);
      for (const Lg of Lrange) {
        const cfgs = lot === 'C0' ? [{ src: null, js: allJs, g: -1 }] : cfgByL[Lg];
        for (const cfg of cfgs) {
          const js = cfg.js; if (js.length === 0) continue;
          const P = prepFor(cache, js, p1, p2), C = P.checks;
          if (C < minChecks) continue;
          cmax = Math.max(cmax, C);
          const sub = js.map(j => cr[j]), n = sub.length;
          const Z = qs.map(q => cycleSums(P, sub.map(e => Math.floor(e.idx / q))));
          nSys += qs.length * dList.length * sigmas.length * 4;
          for (let t = 0; t < T; t++) {
            const ct = texts[t];
            for (let f = 0; f < 4; f++) {
              const Dfull = DF[t][f], D = n === n24 ? Dfull : Int32Array.from(js.map(j => Dfull[j]));
              const Xc = cycleSums(P, D); let Yc = null;
              if (lot !== 'C0') {
                const ia = IA[f >> 1], S = new Int32Array(n);
                if (lot === 'C1') for (let j = 0; j < n; j++) S[j] = ia[ct.charCodeAt(cfg.src[js[j]])]; else for (let j = 0; j < n; j++) S[j] = ia[LETX[sub[j].idx - Lg]];
                Yc = cycleSums(P, S);
              }
              for (const sg of sigmas) {
                const r = new Int32Array(C); for (let c = 0; c < C; c++) r[c] = m26(Xc[c] - (Yc ? sg * Yc[c] : 0));
                for (let qi = 0; qi < qs.length; qi++) {
                  const Zq = Z[qi];
                  for (const d of dList) {
                    let ok = true; for (let c = 0; c < C; c++) if ((r[c] - d * Zq[c]) % 26 !== 0) { ok = false; break; }
                    if (ok) { cnt[t]++; emit(t, { lot, p1, p2, param: lot === 'C0' ? 'q' + qs[qi] + 'd' + d : 'L' + Lg + (lot === 'C1' && delta !== 0 ? 'g' + cfg.g : '') + 'q' + qs[qi] + 'd' + d, Lg, g: cfg.g, gs: cfg.gs, src: cfg.src, q: qs[qi], d, f, sg, checks: C, P, js }); }
                  }
                }
              }
            }
          }
        }
      }
      cells.set(p1 + ',' + p2, { cnt, checksMax: cmax });
    }
    return { tally, nSys, cells, nCfg };
  }

  if (lot === 'C3') {
    for (const [p1, p2] of couples) {
      if (p1 === p2) continue;
      const P = X.getPrep(set.id + 1000 * (delta + 1), cr, allJs, p1, p2), C = P.checks; if (C < minChecks) continue;
      const Z1 = cycleSums(P, cr.map(e => Math.floor(e.idx / p1))), Z2 = cycleSums(P, cr.map(e => Math.floor(e.idx / p2)));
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
    return { tally, nSys, cells, nCfg: 1 };
  }

  // C4 / C5
  const isW = lot === 'C4', W = isW ? getW() : null, GRd = isW ? null : (o.GR || X.loadGR());
  const nF = isW ? W.nW : GRd.n, nV = isW ? 2 : 1;
  for (const [p1, p2] of couples) {
    const qs = zeroMode ? [p1] : (p1 === p2 ? [p1] : [p1, p2]);
    const P = X.getPrep(set.id + 1000 * (delta + 1), cr, allJs, p1, p2), C = P.checks; if (C < minChecks) continue;
    const Z = qs.map(q => cycleSums(P, cr.map(e => Math.floor(e.idx / q))));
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
  return { tally, nSys, cells, nCfg: 1 };
}

// lecture directe aux indices vrais lisibles. Renvoie {plain (chaine de NX, '?' = non fixe), fixes}
function readSys27(rec, set, ct, ctx) {
  const cr = X.cribs(set), P = rec.P, f = rec.f, a = f >> 1, ia = IA[a], A = ALPHS[a], sgf = SG[f], sub = rec.js.map(j => cr[j]), delta = set.delta;
  const Dfull = L.Dvec(ct, cr, f), D = rec.js.map(j => Dfull[j]), n = sub.length;
  const plain = new Int32Array(NX).fill(-1); cr.forEach(e => { plain[e.idx] = ia[e.p.charCodeAt(0)]; });
  const step = x => rec.lot === 'C3' ? rec.d1 * Math.floor(x / rec.p1) + rec.d2 * Math.floor(x / rec.p2) : rec.d * Math.floor(x / rec.q);
  const sAt = x => {
    const sg = rec.sg; let t = 0;
    switch (rec.lot) {
      case 'C0': case 'C3': t = 0; break;
      case 'C1': { const s = srcOf(x - rec.Lg, delta, rec.g); if (s < 0) return null; for (const g2 of rec.gs) if (srcOf(x - rec.Lg, delta, g2) !== s) return null; t = sg * ia[ct.charCodeAt(s)]; break; }
      case 'C2': if (x < rec.Lg || plain[x - rec.Lg] < 0) return null; t = sg * plain[x - rec.Lg]; break;
      case 'C4': if (x >= 97) return null; t = sg * getW().RW[a][rec.w * 97 + x]; break;
      case 'C5': if (x >= 97) return null; t = sg * ctx.GR.arr[rec.gi * 97 + x]; break;
    }
    return t + step(x);
  };
  const b = new Int32Array(n);
  for (let j = 0; j < n; j++) { const s = sAt(sub[j].idx); b[j] = m26(D[j] - (s === null ? 0 : s)); }
  const nn = P.p1 + P.p2, val = new Int32Array(nn);
  for (let v = 0; v < nn; v++) if (P.coef[v]) { let s = 0; for (let j = 0; j < n; j++) s += P.coef[v][j] * b[j]; val[v] = m26(s); }
  const out = new Int32Array(NX).fill(-1);
  for (const e of cr) out[e.idx] = ia[e.p.charCodeAt(0)];
  let fixes = 0;
  const known = new Set(cr.map(e => e.idx));
  for (let x = 0; x < NX; x++) {
    if (known.has(x)) continue;
    const ep = tmap(x, delta); if (ep < 0) continue;
    const na = x % P.p1, nb = P.p1 + (x % P.p2);
    if (!P.coef[na] || !P.coef[nb] || P.comp[na] !== P.comp[nb]) continue;
    const s = sAt(x); if (s === null) continue;
    const dd = m26(val[na] + val[nb] + s), ci = ia[ct.charCodeAt(ep)];
    const pi = sgf === -1 ? m26(ci - dd) : m26(dd - ci);
    out[x] = pi; plain[x] = pi;
  }
  let str = '';
  for (let x = 0; x < NX; x++) { if (out[x] < 0) str += '?'; else { str += A[out[x]]; fixes++; } }
  return { plain: str, fixes };
}
// score : fenetres de 4 indices vrais consecutifs fixes, dont au moins un hors des 24 connus ; renvoie {n, mean}
function score27(plain, set) {
  const cr = X.cribs(set), known = new Set(cr.map(e => e.idx)); let n = 0, s = 0;
  for (let i = 0; i + 4 <= plain.length; i++) {
    const g = plain.substr(i, 4); if (g.indexOf('?') >= 0) continue;
    let kn = 0; for (let k = 0; k < 4; k++) if (known.has(i + k)) kn++;
    if (kn === 4) continue;
    s += L.L13.qscore(g); n++;
  }
  return { n, mean: n ? s / n : null };
}
module.exports = { X, L, COUPLES, scanLot27, readSys27, score27, tmap, srcOf, c1Configs, getW, cycleSums, m26, D25 };
