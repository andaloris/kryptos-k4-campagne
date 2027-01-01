// W9-C (copie de W9-A/sym.js, modifiee : etage externe EXT = flux connu, constantes d'identifiant 128+j ; rhs avec flux ; resolution avec flux)
// W9-A : moteur symbolique des modeles a deux etages alignes (lot A1 de la carte W7-C).
// Ce que fait ce module : (1) construit, pour une structure (deux etages + formes + parametres), le dechiffrement SYMBOLIQUE
//   (clair = expression lineaire mod 26 des inconnues et des lettres du chiffre) ; (2) calcule l'espace nul a gauche du
//   systeme des 24 equations (aux positions connues) dans Z2 et Z13 ; (3) classe un chiffre : coherent (base), coherent apres
//   retrait d'une lettre connue (retrait), ou incoherent ; (4) resout completement un systeme coherent (clair fixe ?).
// Usage : module, charge par w9_lin.js.  Entrees : common.js.   Date : 16/12/2026.
'use strict';
const C = require('./common.js');
const md = C.md;
const KPOS = C.PAIRS.map(q => q.pos);       // 24 positions connues (0-indexees)
const KPL = C.PAIRS.map(q => q.p.charCodeAt(0) - 65);
const NK = 24;
const MAXID = 8192;
const accV = new Int32Array(MAXID), flagV = new Uint8Array(MAXID), accC = new Int32Array(256), flagC = new Uint8Array(256);
const LG2 = Math.log10(2), LG13 = Math.log10(13);
const INV13 = [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12];

// expression = { vi, vc, ci, cc } : somme vc[i]*u[vi[i]] + somme cc[i]*C'[ci[i]]   (C' = indices du chiffre)
function comb(terms) {
  const tv = [], tc = [];
  for (const t of terms) {
    const k = t[0], e = t[1];
    for (let i = 0; i < e.vi.length; i++) { const id = e.vi[i]; if (!flagV[id]) { flagV[id] = 1; tv.push(id); } accV[id] += k * e.vc[i]; }
    for (let i = 0; i < e.ci.length; i++) { const id = e.ci[i]; if (!flagC[id]) { flagC[id] = 1; tc.push(id); } accC[id] += k * e.cc[i]; }
  }
  const vi = [], vc = [], ci = [], cc = [];
  for (const id of tv) { const v = md(accV[id]); accV[id] = 0; flagV[id] = 0; if (v) { vi.push(id); vc.push(v); } }
  for (const id of tc) { const v = md(accC[id]); accC[id] = 0; flagC[id] = 0; if (v) { ci.push(id); cc.push(v); } }
  return { vi, vc, ci, cc };
}
const varE = (id, k) => ({ vi: [id], vc: [md(k)], ci: [], cc: [] });
const cstE = (m) => ({ vi: [], vc: [], ci: [m], cc: [1] });

// decoupage en mots (W6-G, test A) : renvoie Int32Array(97) d'indices de cle dans le mot (-1 = inconnu)
const WCACHE = new Map();
function wordIdx(one, s) {
  const key = one * 100 + s; if (WCACHE.has(key)) return WCACHE.get(key);
  const a = new Int32Array(97).fill(-1), i0 = 21 - s;
  const W = one ? [[21, 13, i0], [63, 6, 0], [69, 5, 0]] : [[21, 4, i0], [25, 9, 0], [63, 6, 0], [69, 5, 0]];
  for (const [p, n, st] of W) for (let t = 0; t < n; t++) a[p + t] = st + t;
  for (let j = 21 - i0; j < 21; j++) a[j] = j - (21 - i0);     // debut du mot qui porte EAST
  WCACHE.set(key, a); return a;
}

// spec : { stages:[st0, st1], forms:[[s0,e0],[s1,e1]] }  ;  st = {t:'V',q} {t:'G',p} {t:'GRID',w,o} {t:'W',L,one,s} {t:'AP',L} {t:'AC',L}
// delta : decalage de l'indice de cle du bloc 2.  npos : nombre de positions calculees (74 suffit pour les 24 equations).
function build(spec, delta, npos) {
  const st = spec.stages, fm = spec.forms;
  let nv = 0; const base = [0, 0];
  for (let k = 0; k < 2; k++) {
    const s = st[k]; base[k] = nv;
    if (s.t === 'V') nv += s.q; else if (s.t === 'G') nv += s.p + 1; else if (s.t === 'GRID') { s.R = Math.floor((npos + 100 + s.o) / s.w) + 2; nv += s.w + s.R; } else if (s.t === 'W') nv += s.L;
  }
  const extra = new Map();
  const newVar = (key) => { let v = extra.get(key); if (v === undefined) { v = nv++; extra.set(key, v); } return v; };
  const x0 = new Array(npos), x1 = new Array(npos);
  const kap = (k, j, tj) => {
    const s = st[k], b = base[k];
    switch (s.t) {
      case 'V': return varE(b + (tj % s.q), 1);
      case 'G': return comb([[1, varE(b + (tj % s.p), 1)], [1, varE(b + s.p, Math.floor(tj / s.p))]]);
      case 'GRID': { const u = tj + s.o; return comb([[1, varE(b + (u % s.w), 1)], [1, varE(b + s.w + Math.floor(u / s.w), 1)]]); }
      case 'EXT': return { vi: [], vc: [], ci: [128 + j], cc: [1] };
      case 'W': { const id = wordIdx(s.one, s.s)[j]; return id >= 0 ? varE(b + (id % s.L), 1) : varE(newVar('w' + j), 1); }
      case 'AP': if (j < s.L) return varE(newVar('p' + k + '_' + j), 1); return k === 0 ? x0[j - s.L] : x1[j - s.L];
      case 'AC': if (j < s.L) return varE(newVar('p' + k + '_' + j), 1); return k === 0 ? x1[j - s.L] : cstE(j - s.L);
    }
    throw new Error('stage ' + s.t);
  };
  const s0 = fm[0][0], e0 = fm[0][1], s1 = fm[1][0], e1 = fm[1][1];
  for (let j = 0; j < npos; j++) {
    const tj = j >= 63 ? j + delta : j;
    // etage 2 : C = s1*x1 + e1*kappa2  =>  x1 = s1*(C - e1*kappa2)
    x1[j] = comb([[s1, cstE(j)], [-s1 * e1, kap(1, j, tj)]]);
    // etage 1 : x1 = s0*x0 + e0*kappa1  =>  x0 = s0*(x1 - e0*kappa1)
    x0[j] = comb([[s0, x1[j]], [-s0 * e0, kap(0, j, tj)]]);
  }
  return { nv, x0 };
}

// espace nul a gauche des 24 lignes (coefficients sur les inconnues) dans Z2 et Z13
function leftNull(x0) {
  const colmap = new Map(); let nc = 0;
  for (let k = 0; k < NK; k++) { const e = x0[KPOS[k]]; for (const id of e.vi) if (!colmap.has(id)) colmap.set(id, nc++); }
  const A = new Int32Array(NK * Math.max(nc, 1));
  for (let k = 0; k < NK; k++) { const e = x0[KPOS[k]]; for (let i = 0; i < e.vi.length; i++) A[k * nc + colmap.get(e.vi[i])] = e.vc[i]; }
  const out = { nc, rows: new Array(NK) };
  for (let k = 0; k < NK; k++) out.rows[k] = x0[KPOS[k]];
  for (const p of [2, 13]) {
    const W = nc + NK, M = new Int16Array(NK * W);
    for (let k = 0; k < NK; k++) { for (let c = 0; c < nc; c++) M[k * W + c] = A[k * nc + c] % p; M[k * W + nc + k] = 1; }
    let rank = 0;
    for (let c = 0; c < nc && rank < NK; c++) {
      let piv = -1; for (let r = rank; r < NK; r++) if (M[r * W + c]) { piv = r; break; }
      if (piv < 0) continue;
      if (piv !== rank) for (let q = 0; q < W; q++) { const t = M[piv * W + q]; M[piv * W + q] = M[rank * W + q]; M[rank * W + q] = t; }
      const inv = p === 2 ? 1 : INV13[M[rank * W + c]];
      if (inv !== 1) for (let q = c; q < W; q++) M[rank * W + q] = (M[rank * W + q] * inv) % p;
      for (let r = rank + 1; r < NK; r++) { const f = M[r * W + c]; if (f) for (let q = c; q < W; q++) { let v = (M[r * W + q] - f * M[rank * W + q]) % p; if (v < 0) v += p; M[r * W + q] = v; } }
      rank++;
    }
    const m = NK - rank, Y = new Int8Array(m * NK);
    for (let a = 0; a < m; a++) for (let k = 0; k < NK; k++) Y[a * NK + k] = M[(rank + a) * W + nc + k];
    out['m' + p] = m; out['Y' + p] = Y;
  }
  out.lfp0 = out.m2 * LG2 + out.m13 * LG13;
  // lfp apres retrait de la ligne k
  out.lfpK = new Float64Array(NK);
  for (let k = 0; k < NK; k++) {
    let a2 = 0, a13 = 0;
    for (let a = 0; a < out.m2; a++) if (out.Y2[a * NK + k]) { a2 = 1; break; }
    for (let a = 0; a < out.m13; a++) if (out.Y13[a * NK + k]) { a13 = 1; break; }
    out.lfpK[k] = (out.m2 - a2) * LG2 + (out.m13 - a13) * LG13;
  }
  return out;
}

// b_k = P'_k - (partie chiffre de la ligne k) ; Pk = indices des 24 lettres claires connues dans l'alphabet du clair ; Cidx = chiffre indexe
const bBuf = new Int32Array(NK);
function rhs(NS, Pk, Cidx, Sv) {
  for (let k = 0; k < NK; k++) { const e = NS.rows[k]; let s = Pk[k]; for (let i = 0; i < e.ci.length; i++) { const id = e.ci[i]; s -= e.cc[i] * (id < 128 ? Cidx[id] : Sv[id - 128]); } bBuf[k] = md(s); }
  return bBuf;
}
// classe : 0 incoherent, 1 base, 2 retrait (cand = masque des rangs retirables), lfp du systeme
function classify(NS, b) {
  let ok = true; const f = [null, null];
  for (const p of [2, 13]) {
    const m = NS['m' + p], Y = NS['Y' + p], ff = new Int8Array(m); let any = false;
    for (let a = 0; a < m; a++) { let s = 0; for (let k = 0; k < NK; k++) s += Y[a * NK + k] * b[k]; s %= p; ff[a] = s; if (s) any = true; }
    f[p === 2 ? 0 : 1] = ff; if (any) ok = false;
  }
  if (ok) return { cls: 1, cand: 0, lfp: NS.lfp0 };
  let cand = (1 << 24) - 1;
  for (const p of [2, 13]) {
    const m = NS['m' + p], Y = NS['Y' + p], ff = f[p === 2 ? 0 : 1]; let a0 = -1;
    for (let a = 0; a < m; a++) if (ff[a]) { a0 = a; break; }
    if (a0 < 0) continue;
    for (let k = 0; k < NK; k++) {
      if (!(cand >> k & 1)) continue;
      const y = Y[a0 * NK + k]; if (!y) { cand &= ~(1 << k); continue; }
      const lam = p === 2 ? 1 : (ff[a0] * INV13[y]) % 13;
      for (let a = 0; a < m; a++) { if ((((ff[a] - lam * Y[a * NK + k]) % p) + p) % p) { cand &= ~(1 << k); break; } }
    }
    if (!cand) return { cls: 0, cand: 0, lfp: 0 };
  }
  return { cls: 2, cand, lfp: 0 };
}

// resolution complete : renvoie { fixed: bool, plain: tableau d'indices (ou null), nfix, nsol }.
// remove : rang (0-23) de la lettre connue retiree (-1 aucune) ; aP : nom de l'alphabet du clair
function solveFull(spec, delta, Pk, Cidx, remove, Sv) {
  const B = build(spec, delta, 97);
  const S = new C.Lin(B.nv);
  for (let k = 0; k < NK; k++) {
    if (k === remove) continue;
    const e = B.x0[KPOS[k]]; const co = new Array(B.nv).fill(0); for (let i = 0; i < e.vi.length; i++) co[e.vi[i]] = e.vc[i];
    let s = Pk[k]; for (let i = 0; i < e.ci.length; i++) { const id = e.ci[i]; s -= e.cc[i] * (id < 128 ? Cidx[id] : Sv[id - 128]); }
    S.add(co, md(s));
  }
  if (!S.solve()) return { fixed: false, plain: null, nfix: 0, bad: true };
  const plain = new Array(97).fill(-1); let nfix = 0;
  for (let j = 0; j < 97; j++) {
    const e = B.x0[j]; const f = new Int32Array(B.nv); for (let i = 0; i < e.vi.length; i++) f[e.vi[i]] = e.vc[i];
    const v2 = S._eval(S.e2, f), v13 = S._eval(S.e13, f);
    if (v2 === null || v13 === null) continue;
    let v = -1; for (let t = 0; t < 26; t++) if (t % 2 === v2 && t % 13 === v13) { v = t; break; }
    let s = v; for (let i = 0; i < e.ci.length; i++) { const id = e.ci[i]; s += e.cc[i] * (id < 128 ? Cidx[id] : Sv[id - 128]); }
    plain[j] = md(s); nfix++;
  }
  return { fixed: nfix === 97, plain, nfix, bad: false };
}

module.exports = { C, md, KPOS, KPL, NK, build, leftNull, rhs, classify, solveFull, wordIdx, LG2, LG13 };
