// W9-B : tests avec masque libre : B1 {M,W}, B2 {M,QG}, B7 G>M, B8 AP>M, B9 AC>M. Systemes lineaires sur Z26 (union-find, ou Lin pour B9),
// injectivite du masque, une erreur toleree, jeux de delta +-1 quand l'etage a un indice de cle.
// Entrees : lib9.js, common.js, ../W3-P7/alphabets.txt.  Usage : node b_mask.js B1|B2|B7|B8|B9 <ct de> <ct a> <prefixe> [fichier chiffre temoin]
// Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt, avancement (voir b_q.js).  Date : 16/12/2026.
'use strict';
const X9 = require('./lib9.js');
const { C, L8, AIDX, KPL, KPOS, T, PS1, KILL1, psAuto, evalE3, R, Cnt, hitLine, LG26, UF, ufSolve, ufTol, md, isKnownPos } = X9;
const [TEST, A0, A1, PRE, WIT] = process.argv.slice(2);
const S = L8.setup([A0, A1, PRE, WIT]);
const hw = (s) => { if (s) S.hits.write(s); };
const ALPH = ['std', 'KA'];
const cnts = new Map();
const getCnt = (name) => { let c = cnts.get(name); if (!c) { c = new Cnt(name); cnts.set(name, c); } return c; };
const uf = new UF(64);
const EA = new Int32Array(24), EB = new Int32Array(24), EC = new Int32Array(24);
function record(ct, sub, par, cnt) {
  const lfp = R.CL * LG26; cnt.add(R.CLS, lfp);
  if (lfp >= 4 || WIT) hw(hitLine(ct.name, sub, par, R.CLS, R.REM, R.DS, lfp));
}
// numerotation des lettres claires (13) et chiffrees (14) aux positions connues, par ct
function nodeMaps(dat) {
  const LN = new Int32Array(26).fill(-1), CN = new Int32Array(26).fill(-1); let nl = 0, nc = 0;
  for (let a = 0; a < 24; a++) { if (LN[KPL[a]] < 0) LN[KPL[a]] = nl++; if (CN[dat.CL[a]] < 0) CN[dat.CL[a]] = nc++; }
  return { LN, CN, nl, nc };
}

// ---- B1 {M,W}
const WORD_OFF = []; // [{name, off[24]}]
(function () {
  for (const type of ['a', 'b']) for (let o0 = 0; o0 <= 21; o0++) {
    const off = new Int32Array(24);
    for (let i = 0; i < 13; i++) off[i] = type === 'a' ? (i < 4 ? o0 + i : i - 4) : o0 + i;
    for (let i = 0; i < 6; i++) off[13 + i] = i; for (let i = 0; i < 5; i++) off[19 + i] = i;
    WORD_OFF.push({ name: 'seg' + type + o0, off });
  }
})();
function runB1(ct) {
  const dat = ct.dat, { LN, CN, nl, nc } = nodeMaps(dat); let sys = 0;
  const injL = Int32Array.from({ length: nl }, (_, i) => i), injC = Int32Array.from({ length: nc }, (_, i) => i);
  for (const sg of WORD_OFF) for (let L = 1; L <= 12; L++) {
    // M>W : rho(P) - z_o = alpha(C)
    for (const al of ALPH) { const A = AIDX[al]; sys++;
      for (let a = 0; a < 24; a++) { EA[a] = LN[KPL[a]]; EB[a] = nl + (sg.off[a] % L); EC[a] = A[dat.CL[a]]; }
      if (ufTol(uf, nl + L, 24, EA, EB, EC, PS1, injL, nl) >= 0) record(ct, 'B1 M>W L=' + L, 'M>W ' + sg.name + ' a=' + al + ' L=' + L, getCnt('B1 M>W L=' + L));
    }
    // W>M : y_c - k_o = +-alpha(P)
    for (const al of ALPH) { const A = AIDX[al]; for (const form of ['Vig', 'Beau']) { sys++;
      for (let a = 0; a < 24; a++) { EA[a] = CN[dat.CL[a]]; EB[a] = nc + (sg.off[a] % L); EC[a] = form === 'Vig' ? A[KPL[a]] : md(-A[KPL[a]]); }
      if (ufTol(uf, nc + L, 24, EA, EB, EC, PS1, injC, nc) >= 0) record(ct, 'B1 W>M L=' + L, 'W>M ' + sg.name + ' a=' + al + ' ' + form + ' L=' + L, getCnt('B1 W>M L=' + L)); } }
  }
  for (const c of cnts.values()) c.sys = c.name.includes('M>W') ? 88 : 176; return sys;
}

// ---- B2 {M,QG}
let ALPHS = null;
function runB2(ct) {
  if (!ALPHS) ALPHS = X9.loadAlphabets();
  const dat = ct.dat, { LN, CN, nl, nc } = nodeMaps(dat); let sys = 0;
  const injL = Int32Array.from({ length: nl }, (_, i) => i), injC = Int32Array.from({ length: nc }, (_, i) => i);
  const PM = 16;
  // aretes par (p, delta) : noeud de classe
  const EBm = [], EBc = [];
  for (let p = 1; p <= PM; p++) { EBm[p] = []; EBc[p] = []; for (let di = 0; di < 3; di++) { EBm[p][di] = Int32Array.from({ length: 24 }, (_, a) => nl + X9.CLS[di][p][a]); EBc[p][di] = Int32Array.from({ length: 24 }, (_, a) => nc + X9.CLS[di][p][a]); } }
  const EAm = Int32Array.from({ length: 24 }, (_, a) => LN[KPL[a]]), EAc = Int32Array.from({ length: 24 }, (_, a) => CN[dat.CL[a]]);
  const idx = ALPHS.idx;
  const ECx = new Int32Array(24);
  for (let k = 0; k < ALPHS.n; k++) {
    const o = k * 26;
    // M>QG : rho(P) - z_r = Ac(C)
    for (let a = 0; a < 24; a++) ECx[a] = idx[o + dat.CL[a]];
    for (let p = 1; p <= PM; p++) {
      sys++;
      const r = ufTol(uf, nl + p, 24, EAm, EBm[p][0], ECx, PS1, injL, nl);
      if (r >= 0) { record(ct, 'B2 M>QG p=' + p, 'M>QG ' + ALPHS.names[k] + ' p=' + p, getCnt('B2 M>QG p=' + p)); continue; }
      for (let di = 1; di <= 2; di++) { const cl = ufSolve(uf, nl + p, 24, EAm, EBm[p][di], ECx, PS1, 0, injL, nl); if (cl >= 0) { const c = getCnt('B2 M>QG p=' + p); const lfp = cl * LG26; c.add(2, lfp); if (lfp >= 4 || WIT) hw(hitLine(ct.name, 'B2 M>QG p=' + p, 'M>QG ' + ALPHS.names[k] + ' p=' + p, 2, -1, di, lfp)); break; } }
    }
    // QG>M : y_c - K_r = +-Ap(P)
    for (const form of ['Vig', 'Beau']) {
      for (let a = 0; a < 24; a++) { const v = idx[o + KPL[a]]; ECx[a] = form === 'Vig' ? v : (26 - v) % 26; }
      for (let p = 1; p <= PM; p++) {
        sys++;
        let r = ufTol(uf, nc + p, 24, EAc, EBc[p][0], ECx, PS1, injC, nc);
        if (r >= 0) { record(ct, 'B2 QG>M p=' + p, 'QG>M ' + ALPHS.names[k] + ' ' + form + ' p=' + p, getCnt('B2 QG>M p=' + p)); continue; }
        for (let di = 1; di <= 2; di++) { const cl = ufSolve(uf, nc + p, 24, EAc, EBc[p][di], ECx, PS1, 0, injC, nc); if (cl >= 0) { const c = getCnt('B2 QG>M p=' + p); const lfp = cl * LG26; c.add(2, lfp); if (lfp >= 4 || WIT) hw(hitLine(ct.name, 'B2 QG>M p=' + p, 'QG>M ' + ALPHS.names[k] + ' ' + form + ' p=' + p, 2, -1, di, lfp)); break; } }
      }
    }
  }
  // les sous-tests sans systeme coherent doivent aussi apparaitre dans les comptes
  for (let p = 1; p <= PM; p++) { getCnt('B2 M>QG p=' + p); getCnt('B2 QG>M p=' + p); }
  for (const c of cnts.values()) c.sys = c.name.includes('M>QG') ? ALPHS.n : 2 * ALPHS.n; return sys;
}

// ---- B7 G>M
function runB7(ct) {
  const dat = ct.dat, { CN, nc } = nodeMaps(dat); let sys = 0;
  const injC = Int32Array.from({ length: nc }, (_, i) => i);
  const EAc = Int32Array.from({ length: 24 }, (_, a) => CN[dat.CL[a]]);
  const E2 = [new Int32Array(24), new Int32Array(24), new Int32Array(24)];
  for (let p = 1; p <= 12; p++) { const EBs = [0, 1, 2].map(di => Int32Array.from({ length: 24 }, (_, a) => nc + X9.CLS[di][p][a]));
    for (const al of ALPH) { const A = AIDX[al];
      for (const form of ['Vig', 'Beau']) for (let d = 0; d <= 25; d++) {
        sys++;
        for (let di = 0; di < 3; di++) for (let a = 0; a < 24; a++) { const q = (d * X9.QR[di][p][a]) % 26; E2[di][a] = form === 'Vig' ? (A[KPL[a]] + q) % 26 : md(q - A[KPL[a]]); }
        const nm = 'B7 p=' + p, par = 'G>M a=' + al + ' ' + form + ' p=' + p + ' d=' + d;
        if (ufTol(uf, nc + p, 24, EAc, EBs[0], E2[0], PS1, injC, nc) >= 0) { record(ct, nm, par, getCnt(nm)); continue; }
        for (let di = 1; di <= 2; di++) { const cl = ufSolve(uf, nc + p, 24, EAc, EBs[di], E2[di], PS1, 0, injC, nc); if (cl >= 0) { const c = getCnt(nm); const lfp = cl * LG26; c.add(2, lfp); if (lfp >= 4 || WIT) hw(hitLine(ct.name, nm, par, 2, -1, di, lfp)); break; } }
      }
    }
  }
  for (let p = 1; p <= 12; p++) getCnt('B7 p=' + p);
  for (const c of cnts.values()) c.sys = 104; return sys;
}

// ---- B8 AP>M : tau^-1(C_j) = alpha(P_j) +- alpha(P_{j-L}) aux couples connus a distance L ; fonction injective
function runB8(ct) {
  const dat = ct.dat; let sys = 0;
  const Xs = [new Int32Array(24), new Int32Array(24), new Int32Array(24)], Ys = Xs.map(() => new Int32Array(24));
  const Ls = []; for (let L = 1; L <= 12; L++) Ls.push(L); for (let L = 30; L <= 52; L++) Ls.push(L);
  for (const L of Ls) {
    let valid = 0; const PA = [], PB = [];
    for (let a = 0; a < 24; a++) if (KPOS[a] - L >= 0 && isKnownPos[KPOS[a] - L] >= 0) valid |= 1 << a;
    const ranks = []; for (let a = 0; a < 24; a++) if (valid >> a & 1) ranks.push(a);
    for (let i = 0; i < ranks.length; i++) for (let j = i + 1; j < ranks.length; j++) { PA.push(ranks[i]); PB.push(ranks[j]); }
    const tab = { A: Int32Array.from(PA), B: Int32Array.from(PB) };
    const { ps, kill } = psAuto(L);
    for (const al of ALPH) { const A = AIDX[al];
      for (const form of ['sum', 'diff']) {
        sys++;
        for (let a = 0; a < 24; a++) { if (valid >> a & 1) { const r = isKnownPos[KPOS[a] - L]; Xs[0][a] = form === 'sum' ? (A[KPL[a]] + A[KPL[r]]) % 26 : md(A[KPL[a]] - A[KPL[r]]); Ys[0][a] = dat.CL[a]; } else { Xs[0][a] = 100 + a; Ys[0][a] = 200 + a; } }
        const nm = 'B8 L=' + L;
        if (evalE3(Xs, Ys, [tab, tab, tab], [new Int32Array(24), new Int32Array(24), new Int32Array(24)], valid, ps, kill, false) === 0)
          record(ct, nm, 'AP>M a=' + al + ' ' + form + ' L=' + L, getCnt(nm));
      }
    }
    getCnt('B8 L=' + L);
  }
  for (const c of cnts.values()) c.sys = 4; return sys;
}

// ---- B9 AC>M : s(C_j) = alpha(P_j) + s(C_{j-L}) (Vig) ou s(C_j) + s(C_{j-L}) = alpha(P_j) (Var) ; Lin sur Z26
function runB9(ct) {
  const dat = ct.dat, c = ct.c; let sys = 0;
  const LOG2 = Math.log10(2), LOG13 = Math.log10(13);
  function solveWith(L, al, form, skipMask, ps) {
    const A = AIDX[al]; const lin = new C.Lin(26); let ne = 0; const vars = new Set();
    for (let a = 0; a < 24; a++) { const j = KPOS[a]; if (j < L || (ps[a] & skipMask)) continue;
      const cj = c[j], cp = c[j - L]; vars.add(cj); vars.add(cp); ne++;
      lin.addSparse([[cj, 1], [cp, form === 'Vig' ? -1 : 1]], A[KPL[a]]); }
    if (ne === 0) return -1;
    if (!lin.solve()) return -1;
    if (lin.anyForcedEqual([...vars])) return -1;
    return (ne - lin.e2.piv.length) * LOG2 + (ne - lin.e13.piv.length) * LOG13;
  }
  for (let L = 1; L <= 72; L++) {
    const { ps } = psAuto(L);
    for (const al of ALPH) for (const form of ['Vig', 'Var']) {
      sys++;
      let lfp = solveWith(L, al, form, 0, ps), cls = 0, rem = -1;
      if (lfp < 0) { for (let q = 0; q < 24 && lfp < 0; q++) { lfp = solveWith(L, al, form, 1 << q, ps); if (lfp >= 0) { cls = 1; rem = q; } } }
      const nm = 'B9 L=' + L;
      if (lfp >= 0) { getCnt(nm).add(cls, lfp); if (lfp >= 4 || WIT) hw(hitLine(ct.name, nm, 'AC>M a=' + al + ' ' + form + ' L=' + L, cls, rem, 0, lfp)); }
    }
    getCnt('B9 L=' + L);
  }
  for (const c2 of cnts.values()) c2.sys = 4; return sys;
}

let trialsTot = 0;
for (const ct of S.cts) {
  ct.dat = X9.ctData(ct.c); cnts.clear();
  const t0 = Date.now(); let sys;
  if (TEST === 'B1') sys = runB1(ct); else if (TEST === 'B2') sys = runB2(ct); else if (TEST === 'B7') sys = runB7(ct); else if (TEST === 'B8') sys = runB8(ct); else sys = runB9(ct);
  trialsTot += sys;
  L8.finish(S, TEST, ct, [...cnts.values()], t0, ' systemes ' + sys);
}
L8.essais(S, TEST, 'chiffres ' + S.cts.length + ' systemes par chiffre ' + (S.cts.length ? trialsTot / S.cts.length : 0));
S.hits.end(); S.cnt.end();
