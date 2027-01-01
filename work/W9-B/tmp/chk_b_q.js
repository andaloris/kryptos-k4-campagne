// W9-B : tests B3 {Q,G}, B4 Q>AC, B5 {Q,GR}, B6 {Q,RK} : alphabets libres par rang (Q) + un second etage ; test de bijection par rang (E3)
// sur les valeurs que l'autre etage fixe, tolerance d'une erreur, jeux de delta +-1.
// Entrees : lib9.js, common.js (jeux, melanges, textes), K4 + 20 melanges.
// Usage : node b_q.js B3|B4|B5|B6 <ct de> <ct a> <prefixe sortie> [fichier chiffre temoin]
// Sorties : <prefixe>_hits.tsv (systemes coherents testables, ou tous si temoin), <prefixe>_cnt.tsv (comptes par sous-test et p),
//   <prefixe>_essais.txt, ligne ajoutee a $AVANCE (defaut <prefixe>_avance.txt) par chiffre fini.  Date : 16/12/2026.
'use strict';
const fs = require('fs');
const X9 = require('./lib9.js');
const { C, L8, AIDX, KPL, T, ZERO24, PS1, KILL1, psAuto, validGE, evalE3, R, Cnt, hitLine, LG26, setStatic2 } = X9;
const [TEST, A0, A1, PRE, WIT] = process.argv.slice(2);
const S = L8.setup([A0, A1, PRE, WIT]);
const hw = (s) => { if (s) S.hits.write(s); };
const ALPH = ['std', 'KA'];
const ALL = X9.ALLB;
const TAB = T.map(t => C.pairTables(Array.from(t), 52));
const CLSd = (p) => [X9.CLS[0][p], X9.CLS[1][p], X9.CLS[2][p]];
const QRd = (p) => [X9.QR[0][p], X9.QR[1][p], X9.QR[2][p]];
const md = X9.md;
const cnts = new Map();
const getCnt = (name) => { let c = cnts.get(name); if (!c) { c = new Cnt(name); cnts.set(name, c); } return c; };
const arr3 = () => [new Int32Array(24), new Int32Array(24), new Int32Array(24)];
let trialsTot = 0;

function record(ct, sub, par, cnt) {
  const lfp = R.CL * LG26;
  cnt.add(R.CLS, lfp);
  if (lfp >= 4 || WIT) hw(hitLine(ct.name, sub, par, R.CLS, R.REM, R.DS, lfp));
}

// ---- B3 {Q,G}
function runB3(ct) {
  const d0 = ct.dat; const Xs = arr3(), Ys = arr3(); let sys = 0;
  for (let p = 1; p <= 48; p++) {
    const tabs = [TAB[0][p], TAB[1][p], TAB[2][p]], clss = CLSd(p), qr = QRd(p);
    for (const al of ALPH) { const A = AIDX[al];
      for (let d = 0; d <= 25; d++) {
        for (const ord of ['Q>G', 'G>Q']) {
          for (let di = 0; di < 3; di++) for (let a = 0; a < 24; a++) {
            const sh = (d * qr[di][a]) % 26;
            if (ord === 'Q>G') { Xs[di][a] = KPL[a]; Ys[di][a] = md(A[d0.CL[a]] - sh); }
            else { Xs[di][a] = md(A[KPL[a]] + sh); Ys[di][a] = d0.CL[a]; }
          }
          sys++;
          if (evalE3(Xs, Ys, tabs, clss, ALL, PS1, KILL1, true) === 0) record(ct, 'B3 ' + ord + ' p=' + p, ord + ' a=' + al + ' p=' + p + ' d=' + d, getCnt('B3 ' + ord + ' p=' + p));
        }
      }
    }
  }
  for (const c of cnts.values()) c.sys = 52; return sys;
}
// ---- B4 Q>AC
function runB4(ct) {
  const d0 = ct.dat, c = ct.c; const Xs = arr3(), Ys = arr3(); let sys = 0;
  for (let L = 1; L <= 72; L++) {
    const valid = validGE(L), { ps, kill } = psAuto(L);
    for (const al of ALPH) { const A = AIDX[al];
      for (const form of ['diff', 'sum']) {
        const D = new Int32Array(24); for (let a = 0; a < 24; a++) { const j = X9.KPOS[a]; D[a] = j >= L ? (form === 'diff' ? md(A[c[j]] - A[c[j - L]]) : md(A[c[j]] + A[c[j - L]])) : 100 + a; }
        for (let di = 0; di < 3; di++) for (let a = 0; a < 24; a++) { Xs[di][a] = (valid >> a & 1) ? KPL[a] : 200 + a; Ys[di][a] = D[a]; }
        for (let p = 1; p <= 48; p++) {
          sys++;
          const tabs = [TAB[0][p], TAB[1][p], TAB[2][p]], clss = CLSd(p);
          if (evalE3(Xs, Ys, tabs, clss, valid, ps, kill, true) === 0) record(ct, 'B4 p=' + p, 'a=' + al + ' ' + form + ' L=' + L + ' p=' + p, getCnt('B4 p=' + p));
        }
      }
    }
  }
  for (const c2 of cnts.values()) c2.sys = 288; return sys;
}
// ---- B5 / B6 : flux connu (Gromark ou cle courante)
let STR = null;
function runFlux(ct, name) {
  if (!STR) STR = name === 'B5' ? L8.loadStreams() : L8.loadWindows();
  const d0 = ct.dat; const Xs = arr3(), Ys = arr3(); let sys = 0;
  const ST = STR, SZ = ST.S;
  const tabsP = []; const clssP = []; for (let p = 0; p <= 24; p++) { if (p === 0) { tabsP.push(null); clssP.push(null); continue; } tabsP.push([TAB[0][p], TAB[1][p], TAB[2][p]]); clssP.push(CLSd(p)); }
  const pnames = []; for (let p = 0; p <= 24; p++) pnames.push(' p=' + p);
  const cn = {}; // sous-test -> p -> Cnt
  for (const ord of ['Q>F', 'F>Q']) for (let p = 1; p <= 24; p++) cn[ord + p] = getCnt(name + ' ' + ord + ' p=' + p);
  for (let w = 0; w < ST.n; w++) {
    for (let ai = 0; ai < 2; ai++) { const A = AIDX[ALPH[ai]]; const arr = ST.arr[ai];
      for (const s of [1, -1]) {
        for (let oi = 0; oi < 2; oi++) {
          const ord = oi === 0 ? 'Q>F' : 'F>Q';
          for (let di = 0; di < 3; di++) for (let a = 0; a < 24; a++) {
            const h = arr[w * SZ + T[di][a]];
            if (oi === 0) { Xs[di][a] = KPL[a]; Ys[di][a] = md(A[d0.CL[a]] - s * h); }
            else { Xs[di][a] = md(A[KPL[a]] + s * h); Ys[di][a] = d0.CL[a]; }
          }
          for (let p = 1; p <= 24; p++) {
            sys++;
            if (evalE3(Xs, Ys, tabsP[p], clssP[p], ALL, PS1, KILL1, true) === 0)
              record(ct, name + ' ' + ord + ' p=' + p, ord + ' a=' + ALPH[ai] + ' s=' + s + ' ' + ST.id(w) + ' p=' + p, cn[ord + p]);
          }
        }
      }
    }
  }
  for (const c of cnts.values()) c.sys = ST.n * 4; return sys;
}

const cts = S.cts;
for (const ct of cts) {
  ct.dat = X9.ctData(ct.c);
  cnts.clear();
  const t0 = Date.now();
  let sys;
  if (TEST === 'B3') sys = runB3(ct); else if (TEST === 'B4') sys = runB4(ct); else sys = runFlux(ct, TEST);
  trialsTot += sys;
  L8.finish(S, TEST, ct, [...cnts.values()], t0, ' systemes ' + sys);
}
L8.essais(S, TEST, 'chiffres ' + cts.length + ' systemes par chiffre ' + (cts.length ? trialsTot / cts.length : 0));
S.hits.end(); S.cnt.end();
