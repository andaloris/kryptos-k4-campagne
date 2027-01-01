// W9-B : test B14 {RK,QG} : Quagmire a alphabet mot-cle (58 128 alphabets, types I-III, formes Vig/Beau) + cle courante de la sculpture
// ajoutee dans l'espace d'indices du QG (e_a = f_a - s h_a egal par classe r = t mod p, h = lettre de la fenetre de 97 lettres indexee dans std ou KA).
// Rencontre au milieu : pour chaque p, un ecart g multiple de p (35-47) apparie des positions du bloc 1 avec des positions du bloc 2 ; trois
// paires consecutives (deux triplets disjoints, pour tolerer une erreur) donnent une cle de 26^3 sur les differences de la fenetre ; les
// fenetres candidates sont verifiees par le test complet (une erreur toleree, delta +-1).  p = 1..15.
// Entrees : lib9.js, common.js (fenetres via lib8), alphabets.txt.  Usage : node b_rk.js B14 <ct de> <ct a> <prefixe> [fichier chiffre temoin]
// Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt, avancement.  Date : 16/12/2026.
'use strict';
const X9 = require('./lib9.js');
const { C, L8, AIDX, KPL, KPOS, T, PS1, KILL1, evalEq, classVals, R, Cnt, hitLine, LG26, md, setStatic2, ALLB } = X9;
const [TEST, A0, A1, PRE, WIT] = process.argv.slice(2);
const S = L8.setup([A0, A1, PRE, WIT]);
const hw = (s) => { if (s) S.hits.write(s); };
const AL = X9.loadAlphabets(); const NA = AL.n, IDX = AL.idx;
const INV = new Uint8Array(NA * 26); for (let k = 0; k < NA; k++) for (let L = 0; L < 26; L++) INV[k * 26 + IDX[k * 26 + L]] = L;
const WN = L8.loadWindows(); const NW = WN.n;
const TYPES = ['I', 'II', 'III'], QF = ['Vig', 'Beau'], ALPH = ['std', 'KA'];
const CLSP = []; for (let p = 0; p <= 52; p++) CLSP.push(p === 0 ? null : [X9.CLS[0][p], X9.CLS[1][p], X9.CLS[2][p]]);
const OFF0 = [0, 0, 0];
const PMAX = 15;
const cnts = new Map(); const getCnt = (name) => { let c = cnts.get(name); if (!c) { c = new Cnt(name); cnts.set(name, c); } return c; };
// paires (rang a, rang b, g) par (p, delta)
const nOverlap = (g, dl) => { const lo = Math.max(21, 63 - g + dl), hi = Math.min(33, 73 - g + dl); return hi - lo + 1; };
const GAPS = []; // GAPS[p][di] = {g, pairs: [[a_pos, b_pos]...], keys: [[idx0, idx1, idx2], ...]}
for (let p = 1; p <= PMAX; p++) { GAPS[p] = [];
  for (let di = 0; di < 3; di++) { const dl = X9.DELTAS[di]; let best = -1, bg = 0;
    for (let g = p * Math.ceil(30 / p); g <= 52; g += p) { const n = nOverlap(g, dl); if (n > best) { best = n; bg = g; } }
    const pairs = []; for (let a = 21; a <= 33; a++) { const b = a + bg - dl; if (b >= 63 && b <= 73) pairs.push([a, b]); }
    const keys = []; if (pairs.length >= 3) keys.push(pairs.slice(0, 3)); if (pairs.length >= 6) keys.push(pairs.slice(pairs.length - 3));
    GAPS[p][di] = { g: bg, pairs, keys }; } }
// tables : (alphabet de cle ai, ecart g, depart ts) -> CSR sur 26^3 cles
const TABLES = new Map();
function getTable(ai, g, ts) {
  const id = ai + '|' + g + '|' + ts; let tb = TABLES.get(id); if (tb) return tb;
  const arr = WN.arr[ai], start = new Int32Array(17577 + 1), keyOf = new Int32Array(NW);
  for (let w = 0; w < NW; w++) { const o = w * 97; let key = 0;
    for (let i = 0; i < 3; i++) key = key * 26 + md(arr[o + ts + i] - arr[o + ts + i + g]); keyOf[w] = key; start[key + 1]++; }
  for (let i = 0; i < 17577; i++) start[i + 1] += start[i];
  const fill = start.slice(0, 17577), list = new Int32Array(NW); for (let w = 0; w < NW; w++) list[fill[keyOf[w]]++] = w;
  tb = { start, list }; TABLES.set(id, tb); return tb;
}
function decQG(k, type, qf, K, p, flux, delta, c) {
  const o = k * 26; const out = new Array(97);
  for (let j = 0; j < 97; j++) { const t = j >= 63 ? j + delta : j; const Kr = K[t % p]; if (Kr < 0) return null;
    const ac = type === 0 ? c[j] : IDX[o + c[j]]; const v = qf === 0 ? md(ac - Kr - flux[j]) : md(Kr + flux[j] - ac); out[j] = type === 1 ? v : INV[o + v]; }
  return out;
}
const seen = new Set();
function runB14(ct) {
  setStatic2(false);
  const dat = ct.dat, f = new Int32Array(24); let sys = 0, cand = 0;
  const dqs = [new Int32Array(24), new Int32Array(24), new Int32Array(24)];
  for (let k = 0; k < NA; k++) { const o = k * 26;
    for (let type = 0; type < 3; type++) for (let qf = 0; qf < 2; qf++) {
      for (let a = 0; a < 24; a++) { const ac = type === 0 ? dat.CL[a] : IDX[o + dat.CL[a]], ap = type === 1 ? KPL[a] : IDX[o + KPL[a]]; f[a] = qf === 0 ? (ac - ap + 26) % 26 : (ac + ap) % 26; }
      seen.clear();
      for (let p = 1; p <= PMAX; p++) for (let di = 0; di < 3; di++) { const G = GAPS[p][di];
        for (const key3 of G.keys) {
          const ts = key3[0][0];
          const ra = [key3[0][0] - 21, key3[1][0] - 21, key3[2][0] - 21], rb = [key3[0][1] - 63 + 13, key3[1][1] - 63 + 13, key3[2][1] - 63 + 13];
          const d0 = md(f[ra[0]] - f[rb[0]]), d1 = md(f[ra[1]] - f[rb[1]]), d2 = md(f[ra[2]] - f[rb[2]]);
          for (const s of [1, -1]) {
            const kk = (md(s * d0) * 26 + md(s * d1)) * 26 + md(s * d2);
            for (let ai = 0; ai < 2; ai++) {
              const tb = getTable(ai, G.g, ts);
              for (let q = tb.start[kk]; q < tb.start[kk + 1]; q++) {
                const w = tb.list[q]; const sk = ai + '|' + s + '|' + p + '|' + w; if (seen.has(sk)) continue; seen.add(sk); cand++;
                const arr = WN.arr[ai];
                for (let dd = 0; dd < 3; dd++) { const Td = T[dd]; for (let a = 0; a < 24; a++) { const h = arr[w * 97 + Td[a]]; dqs[dd][a] = s === 1 ? h : (26 - h) % 26; } }
                if (evalEq(f, dqs, OFF0, CLSP[p], p, ALLB, PS1, KILL1, true) === 0) {
                  const lfp = R.CL * LG26; const nm = 'B14 p=' + p; const cn = getCnt(nm); cn.add(R.CLS, lfp);
                  if (lfp >= 4 || WIT) {
                    const dd = R.DS, K = classVals(f, dqs[dd], 0, CLSP[p][dd], p, ALLB, KILL1, R.REM), delta = X9.DELTAS[dd];
                    const flux = new Array(97); for (let j = 0; j < 97; j++) flux[j] = s * arr[w * 97 + (j >= 63 ? j + delta : j)];
                    const pl = decQG(k, type, qf, K, p, flux.map(x => md(x)), delta, ct.c);
                    hw(hitLine(ct.name, nm, 'RK+QG ' + TYPES[type] + ' ' + AL.names[k] + ' ' + QF[qf] + ' a=' + ALPH[ai] + ' s=' + s + ' ' + WN.id(w) + ' p=' + p, R.CLS, R.REM, R.DS, lfp, pl ? [C.quad(pl).toFixed(3), C.toStr(pl)] : ['', '']));
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  sys = NA * 3 * 2 * 2 * PMAX * NW; // systemes implicites (alphabet, type, forme, cle alpha, signe, p, fenetre)
  for (let p = 1; p <= PMAX; p++) getCnt('B14 p=' + p);
  for (const c of cnts.values()) c.sys = sys / PMAX; S.extra = ' candidats verifies ' + cand; return sys;
}
let tot = 0;
for (const ct of S.cts) { ct.dat = X9.ctData(ct.c); cnts.clear(); const t0 = Date.now(); const sys = runB14(ct); tot += sys; L8.finish(S, TEST, ct, [...cnts.values()], t0, ' systemes implicites ' + sys + (S.extra || '')); }
L8.essais(S, TEST, 'chiffres ' + S.cts.length + ' systemes implicites par chiffre ' + (S.cts.length ? tot / S.cts.length : 0));
S.hits.end(); S.cnt.end();
