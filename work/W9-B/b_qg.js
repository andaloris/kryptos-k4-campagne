// W9-B : tests a alphabet mot-cle (Quagmire) : B10 {G,QG}, B11 AP>QG, B12 {AC,QG} (QG>AC et AC>QG), B13 {GR,QG}, B15 {QG,N}.
// Types I (clair A, chiffre std), II (clair std, chiffre A), III (A des deux cotes), formes Vig (Ac(C)=Ap(x)+K) et Beau (Ac(C)=K-Ap(x)),
// 58 128 alphabets (29 064 mots x deux sens), cle periodique libre K_r (r = t mod p), tolerance d'une erreur, jeux de delta.
// Entrees : lib9.js, common.js, ../W3-P7/alphabets.txt, ../W2-P4/quadgrams.txt.
// Usage : node b_qg.js B10|B11|B12a|B12b|B13|B15 <ct de> <ct a> <prefixe sortie> [fichier chiffre temoin]
// Sorties : <prefixe>_hits.tsv (coherents testables ; avec note de quadgrammes quand le clair est fixe), _cnt.tsv, _essais.txt, avancement.
// Date : 16/12/2026.
'use strict';
const X9 = require('./lib9.js');
const { C, L8, AIDX, ALET, KPL, KPOS, T, ZERO24, PS1, KILL1, psAuto, validGE, evalEq, tolEq, classVals, tolWin, R, Cnt, hitLine, LG26, UF, ufSolve, md, isKnownPos, setStatic2, ALLB, popc } = X9;
const [TEST, A0, A1, PRE, WIT] = process.argv.slice(2);
const S = L8.setup([A0, A1, PRE, WIT]);
const hw = (s) => { if (s) S.hits.write(s); };
const ALPH = ['std', 'KA'];
const AL = X9.loadAlphabets(); const NA = AL.n, IDX = AL.idx;
const INV = new Uint8Array(NA * 26); for (let k = 0; k < NA; k++) for (let L = 0; L < 26; L++) INV[k * 26 + IDX[k * 26 + L]] = L;
const cnts = new Map();
const getCnt = (name) => { let c = cnts.get(name); if (!c) { c = new Cnt(name); cnts.set(name, c); } return c; };
const TYPES = ['I', 'II', 'III'], QF = ['Vig', 'Beau'];
const CLSP = []; for (let p = 0; p <= 52; p++) CLSP.push(p === 0 ? null : [X9.CLS[0][p], X9.CLS[1][p], X9.CLS[2][p]]);
const LOG26_10 = Math.log10(2.6);
let EXTRA_TRIALS = 0;

// f[a] = Ac(U[a]) -/+ Ap(W[a]) selon le type et la forme (U : lettre cote chiffre, W : lettre cote clair, indices std)
function fillF(f, o, U, W, type, qf, valid) {
  for (let a = 0; a < 24; a++) {
    if (((valid >> a) & 1) === 0) { f[a] = 0; continue; }
    const ac = type === 0 ? U[a] : IDX[o + U[a]], ap = type === 1 ? W[a] : IDX[o + W[a]];
    f[a] = qf === 0 ? (ac - ap + 26) % 26 : (ac + ap) % 26;
  }
}
// dechiffrement complet d'un systeme coherent dont toutes les classes sont connues : renvoie la chaine ou null
function decQG(k, type, qf, K, p, flux, delta, c) {
  const o = k * 26; const out = new Array(97);
  for (let j = 0; j < 97; j++) {
    const t = j >= 63 ? j + delta : j; const Kr = K[t % p]; if (Kr < 0) return null;
    const ac = type === 0 ? c[j] : IDX[o + c[j]];
    const v = qf === 0 ? md(ac - Kr - flux[j]) : md(Kr + flux[j] - ac);
    out[j] = type === 1 ? v : INV[o + v];
  }
  return out;
}
function recordF(ct, sub, par, cnt, lfp, extra) {
  cnt.add(R.CLS, lfp);
  if (lfp >= 4 || WIT) hw(hitLine(ct.name, sub, par, R.CLS, R.REM, R.DS, lfp, extra));
}
const scoreExtra = (pl) => pl ? [C.quad(pl).toFixed(3), C.toStr(pl)] : ['', ''];

// ---------------- B10 {G,QG}
const DQP = []; // DQP[p][d] = [dq0, dq1, dq2]
for (let p = 1; p <= 14; p++) { DQP[p] = []; for (let d = 0; d <= 25; d++) DQP[p][d] = [0, 1, 2].map(di => Int32Array.from({ length: 24 }, (_, a) => (d * X9.QR[di][p][a]) % 26)); }
const OFF0 = [0, 0, 0];
function runB10(ct) {
  setStatic2(false);
  const dat = ct.dat, f = new Int32Array(24); let sys = 0;
  for (let k = 0; k < NA; k++) { const o = k * 26;
    for (let type = 0; type < 3; type++) for (let qf = 0; qf < 2; qf++) {
      fillF(f, o, dat.CL, dat.PL, type, qf, ALLB);
      for (let p = 1; p <= 14; p++) for (let d = 0; d <= 25; d++) {
        sys++;
        if (evalEq(f, DQP[p][d], OFF0, CLSP[p], p, ALLB, PS1, KILL1, true) === 0) {
          const nm = 'B10 p=' + p, lfp = (R.CL - (d > 0 ? 1 : 0)) * LG26;
          if (lfp >= 4 || WIT) {
            const di = R.DS, K = classVals(f, DQP[p][d][di], 0, CLSP[p][di], p, ALLB, KILL1, R.REM);
            const delta = X9.DELTAS[di], flux = new Array(97); for (let j = 0; j < 97; j++) flux[j] = (d * Math.floor((j >= 63 ? j + delta : j) / p)) % 26;
            recordF(ct, nm, 'G+QG ' + TYPES[type] + ' ' + AL.names[k] + ' ' + QF[qf] + ' p=' + p + ' d=' + d, getCnt(nm), lfp, scoreExtra(decQG(k, type, qf, K, p, flux, delta, ct.c)));
          } else getCnt(nm).add(R.CLS, lfp);
        }
      }
    }
  }
  for (let p = 1; p <= 14; p++) getCnt('B10 p=' + p);
  for (const c of cnts.values()) c.sys = NA * 6 * 26; return sys;
}

// ---------------- B11 AP>QG et B12a QG>AC : lettres derivees a distance L, puis egalite par classe
const LIST_B11 = []; for (let L = 1; L <= 12; L++) LIST_B11.push(L); for (let L = 30; L <= 52; L++) LIST_B11.push(L);
const LIST_B12 = []; for (let L = 1; L <= 24; L++) LIST_B12.push(L);
function runLag(ct, mode) {
  setStatic2(true);
  const dat = ct.dat, c = ct.c, f = new Int32Array(24); let sys = 0;
  const U = new Int32Array(24), W = new Int32Array(24);
  const Ls = mode === 'B11' ? LIST_B11 : LIST_B12, PM = 12;
  for (const L of Ls) {
    const { ps, kill } = psAuto(L);
    let valid = 0;
    if (mode === 'B11') { for (let a = 0; a < 24; a++) if (KPOS[a] - L >= 0 && isKnownPos[KPOS[a] - L] >= 0) valid |= 1 << a; } else valid = validGE(L);
    if (popc(valid) < 6) continue;
    for (const al of ALPH) { const A = AIDX[al], LE = ALET[al];
      for (const form of ['Vig', 'Beau', 'Var']) {
        for (let a = 0; a < 24; a++) {
          if (!(valid >> a & 1)) { U[a] = 0; W[a] = 0; continue; }
          if (mode === 'B11') { const r = isKnownPos[KPOS[a] - L]; const x = form === 'Vig' ? A[KPL[a]] + A[KPL[r]] : form === 'Beau' ? A[KPL[r]] - A[KPL[a]] : A[KPL[a]] - A[KPL[r]]; U[a] = dat.CL[a]; W[a] = LE[md(x)]; }
          else { const j = KPOS[a]; const x = form === 'Vig' ? A[c[j]] - A[c[j - L]] : form === 'Beau' ? A[c[j - L]] - A[c[j]] : A[c[j]] + A[c[j - L]]; U[a] = LE[md(x)]; W[a] = KPL[a]; }
        }
        for (let k = 0; k < NA; k++) { const o = k * 26;
          for (let type = 0; type < 3; type++) for (let qf = 0; qf < 2; qf++) {
            fillF(f, o, U, W, type, qf, valid);
            for (let p = 1; p <= PM; p++) {
              sys++;
              if (evalEq(f, [ZERO24, ZERO24, ZERO24], OFF0, CLSP[p], p, valid, ps, kill, true) === 0) {
                const nm = mode + ' p=' + p, lfp = R.CL * LG26;
                recordF(ct, nm, (mode === 'B11' ? 'AP>QG ' : 'QG>AC ') + TYPES[type] + ' ' + AL.names[k] + ' ' + QF[qf] + ' a=' + al + ' ' + form + ' L=' + L + ' p=' + p, getCnt(nm), lfp, []);
              }
            }
          }
        }
      }
    }
  }
  for (let p = 1; p <= PM; p++) getCnt(mode + ' p=' + p);
  for (const c2 of cnts.values()) c2.sys = sys / PM; return sys;
}

// ---------------- B12b AC>QG : autocle calculee dans l'alphabet du clair Ap du QG ; K_{r_j} - K_{r_{j-L}} = Ac(C_j) - Ac(C_{j-L}) -/+ Ap(P_j)
const ufq = new UF(64);
function runB12b(ct) {
  const dat = ct.dat, c = ct.c; let sys = 0;
  const EAq = new Int32Array(24), EBq = new Int32Array(24), ECq = new Int32Array(24), EPq = new Int32Array(24);
  const PM = 12;
  for (let L = 1; L <= 24; L++) {
    const { ps } = psAuto(L); let ne = 0; const ranks = [];
    for (let a = 0; a < 24; a++) if (KPOS[a] >= L) ranks.push(a);
    for (let k = 0; k < NA; k++) { const o = k * 26;
      for (let type = 0; type < 3; type++) for (const sign of [-1, 1]) {
        // c_a = Ac(C_j) - Ac(C_{j-L}) + sign * Ap(P_j)
        const cc = new Int32Array(24);
        for (const a of ranks) { const j = KPOS[a]; const acj = type === 0 ? c[j] : IDX[o + c[j]], acl = type === 0 ? c[j - L] : IDX[o + c[j - L]]; const ap = type === 1 ? KPL[a] : IDX[o + KPL[a]]; cc[a] = md(acj - acl + sign * ap); }
        for (let p = 1; p <= PM; p++) {
          sys++;
          // equations : K_{r_j} - K_{r_{j-L}} = cc ; classes par t = j (base) ; delta traite plus bas
          let nes = 0;
          for (const a of ranks) { const j = KPOS[a]; EAq[nes] = j % p; EBq[nes] = (j - L) % p; ECq[nes] = cc[a]; EPq[nes] = ps[a]; nes++; }
          let r = ufSolve(ufq, p, nes, EAq, EBq, ECq, EPq, 0, null, 0), cls = 0, rem = -1, cl = r;
          if (r < 0) { let cand = ufq.cf; cl = -1;
            while (cand) { const q = 31 - Math.clz32(cand & -cand); cand &= cand - 1; if (q > 23) break;
              const r2 = ufSolve(ufq, p, nes, EAq, EBq, ECq, EPq, 1 << q, null, 0); if (r2 >= 0) { cls = 1; rem = q; cl = r2; break; } } }
          if (cl < 0 && ranks.length > 0) { // delta : classes du bloc 2 decalees
            for (let di = 1; di <= 2 && cl < 0; di++) { let n2 = 0;
              for (const a of ranks) { const j = KPOS[a], t = j >= 63 ? j + X9.DELTAS[di] : j, tl = j - L >= 63 ? j - L + X9.DELTAS[di] : j - L; EAq[n2] = t % p; EBq[n2] = tl % p; ECq[n2] = cc[a]; EPq[n2] = ps[a]; n2++; }
              const r3 = ufSolve(ufq, p, n2, EAq, EBq, ECq, EPq, 0, null, 0); if (r3 >= 0) { cls = 2; cl = r3; R_DSset = di; } }
          }
          if (cl >= 0) { const nm = 'B12b p=' + p, lfp = cl * LG26; const cn = getCnt(nm); cn.add(cls, lfp);
            if (lfp >= 4 || WIT) hw(hitLine(ct.name, nm, 'AC>QG ' + TYPES[type] + ' ' + AL.names[k] + ' sign=' + sign + ' L=' + L + ' p=' + p, cls, rem, cls === 2 ? R_DSset : 0, lfp)); }
        }
      }
    }
  }
  for (let p = 1; p <= PM; p++) getCnt('B12b p=' + p);
  for (const c2 of cnts.values()) c2.sys = sys / PM; return sys;
}
let R_DSset = 0;

// ---------------- B15 {QG,N} et B13 {GR,QG}
let STREAM = null, DQG = null;
function buildStreams() {
  STREAM = L8.loadStreams(); const NS = STREAM.n; DQG = [[], []]; // DQG[sgn][di] = Uint8Array(NS*24)
  for (let sg = 0; sg < 2; sg++) for (let di = 0; di < 3; di++) { const arr = new Uint8Array(NS * 24);
    for (let s = 0; s < NS; s++) for (let a = 0; a < 24; a++) { const g = STREAM.arr[0][s * 100 + T[di][a]]; arr[s * 24 + a] = sg === 0 ? g : (26 - g) % 26; }
    DQG[sg].push(arr); }
}
// pre-filtre par paires (tolerant a une erreur) : trois paires disjointes de meme classe, au moins deux doivent concorder sur la difference e_a - e_b.
// Renvoie les amorces s candidates (exactes apres evalEq/tolEq complet).
const DIFFT = new Map();
function diffTab(di, a, b) { const key = (di * 32 + a) * 32 + b; let t = DIFFT.get(key); if (t) return t;
  t = new Uint8Array(STREAM.n); const dq = DQG[0][di], NS = STREAM.n;
  for (let s = 0; s < NS; s++) { let v = dq[s * 24 + a] - dq[s * 24 + b]; if (v < 0) v += 26; t[s] = v; }
  DIFFT.set(key, t); return t; }
function candList(f, di, p, sg) {
  const cls = CLSP[p][di], last = new Int32Array(p).fill(-1), pairs = [];
  for (let a = 0; a < 24 && pairs.length < 4; a++) { const c = cls[a];
    if (last[c] < 0) last[c] = a; else { pairs.push([last[c], a]); last[c] = -1; } }
  const NS = STREAM.n, out = [];
  if (pairs.length < 3) { for (let s = 0; s < NS; s++) out.push(s); return out; }
  const D = pairs.map(([a, b]) => diffTab(di, a, b));
  const t = pairs.map(([a, b]) => { let v = f[a] - f[b]; if (v < 0) v += 26; return sg === 0 ? v : (26 - v) % 26; });
  const D1 = D[0], D2 = D[1], D3 = D[2], t1 = t[0], t2 = t[1], t3 = t[2];
  if (pairs.length === 3) {   // au moins 2 sur 3
    for (let s = 0; s < NS; s++) { if (D1[s] === t1) { if (D2[s] === t2 || D3[s] === t3) out.push(s); } else if (D2[s] === t2 && D3[s] === t3) out.push(s); }
    return out; }
  const D4 = D[3], t4 = t[3];  // au moins 3 sur 4 (une erreur touche au plus une paire)
  for (let s = 0; s < NS; s++) {
    const m = (D1[s] === t1 ? 1 : 0) + (D2[s] === t2 ? 1 : 0);
    if (m === 0) continue;
    if (m + (D3[s] === t3 ? 1 : 0) + (D4[s] === t4 ? 1 : 0) >= 3) out.push(s);
  }
  return out;
}
function runWin(ct, withStreams) {
  setStatic2(false);
  if (withStreams && !STREAM) buildStreams();
  const dat = ct.dat, f = new Int32Array(24); let sys = 0, surv = 0;
  const PM = +process.env.PMAX || 12; const NS = withStreams ? STREAM.n : 0;
  const dqw = [null, null, null];
  for (let k = 0; k < NA; k++) { const o = k * 26;
    for (let type = 0; type < 3; type++) for (let qf = 0; qf < 2; qf++) {
      fillF(f, o, dat.CL, dat.PL, type, qf, ALLB);
      for (let p = 1; p <= PM; p++) {
        sys++;
        let rr = tolWin(f, CLSP[p][0], p, ALLB), cls = -1, rem = -1, di = 0, nct = 0;
        if (rr >= 0) { cls = rr; rem = rr === 1 ? R.REM : -1; nct = X9.lastNCT(); }
        else for (let d2 = 1; d2 <= 2; d2++) { if (tolWin(f, CLSP[p][d2], p, ALLB) === 0) { cls = 2; di = d2; nct = X9.lastNCT(); break; } }
        if (cls < 0) continue;
        const valid = rem >= 0 ? ALLB & ~(1 << rem) : ALLB; const closures = popc(valid) - nct; const lfp = closures * LOG26_10;
        const par = TYPES[type] + ' ' + AL.names[k] + ' ' + QF[qf] + ' p=' + p;
        const c15 = getCnt('B15 p=' + p); c15.add(cls, lfp);
        if (lfp >= 4 || WIT) hw(hitLine(ct.name, 'B15 p=' + p, 'QG+N ' + par, cls, rem, di, lfp));
        if (!withStreams) continue;
        surv++;
        // etape 2 : amorces Gromark, e = f - s g egal par classe (meme jeu et meme retrait que le pre-filtre pour delta ; tolerant pour base/retrait)
        for (let sg = 0; sg < 2; sg++) {
          const cands = candList(f, cls === 2 ? di : 0, p, sg);
          for (let ci = 0; ci < cands.length; ci++) {
            const s = cands[ci];
            EXTRA_TRIALS++;
            let ok = -1;
            if (cls === 2) { ok = tolEq(f, DQG[sg][di], s * 24, CLSP[p][di], p, ALLB, PS1) === -1 ? 0 : -1; }
            else {
              const dqs = [DQG[sg][0], DQG[sg][1], DQG[sg][2]], offs = [s * 24, s * 24, s * 24];
              ok = evalEq(f, dqs, offs, CLSP[p], p, ALLB, PS1, KILL1, false);
            }
            if (ok === 0) {
              const ccls = cls === 2 ? 2 : R.CLS, crem = cls === 2 ? -1 : R.REM, ccl = cls === 2 ? (24 - X9.lastNCT()) : R.CL; const lfpg = ccl * LG26;
              const nm = 'B13 p=' + p; const cn = getCnt(nm); cn.add(ccls, lfpg);
              if (lfpg >= 4 || WIT) {
                const delta = X9.DELTAS[di], sgn = sg === 0 ? 1 : -1; const flux = new Array(97); const gs = STREAM.arr[0];
                for (let j = 0; j < 97; j++) flux[j] = md(sgn * gs[s * 100 + (j >= 63 ? j + delta : j)]);
                const dqv = DQG[sg][di], K = classVals(f, dqv, s * 24, CLSP[p][di], p, ALLB, KILL1, crem);
                hw(hitLine(ct.name, nm, 'GR+QG ' + par + ' s=' + sgn + ' ' + STREAM.id(s), ccls, crem, di, lfpg, scoreExtra(decQG(k, type, qf, K, p, flux, delta, ct.c))));
              }
            }
          }
        }
      }
    }
  }
  for (let p = 1; p <= PM; p++) { getCnt('B15 p=' + p); if (withStreams) getCnt('B13 p=' + p); }
  for (const c2 of cnts.values()) c2.sys = NA * 6;
  S.extra = ' survivants ' + surv; return sys;
}

let trialsTot = 0;
for (const ct of S.cts) {
  ct.dat = X9.ctData(ct.c); cnts.clear(); EXTRA_TRIALS = 0;
  const t0 = Date.now(); let sys;
  if (TEST === 'B10') sys = runB10(ct); else if (TEST === 'B11') sys = runLag(ct, 'B11'); else if (TEST === 'B12a') sys = runLag(ct, 'B12a');
  else if (TEST === 'B12b') sys = runB12b(ct); else if (TEST === 'B13') sys = runWin(ct, true); else sys = runWin(ct, false);
  trialsTot += sys + EXTRA_TRIALS;
  L8.finish(S, TEST, ct, [...cnts.values()], t0, ' systemes ' + sys + (EXTRA_TRIALS ? ' + amorces ' + EXTRA_TRIALS : '') + (S.extra || ''));
}
L8.essais(S, TEST, 'chiffres ' + S.cts.length + ' systemes par chiffre ' + (S.cts.length ? trialsTot / S.cts.length : 0));
S.hits.end(); S.cnt.end();
