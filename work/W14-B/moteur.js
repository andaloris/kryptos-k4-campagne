// W14-B moteur.js : bibliotheque du solveur (dispositions 2D de E33 + retournements B8 + lots B4, B5, B6, B7).
// Ce que fait ce fichier : precalcule la cle lue sur la sculpture pour 166 320 dispositions (6 sources x calage G/D x miroir
//   x dr -27..27 x dc -31..31, avec et sans retournement haut-bas), puis, pour un chiffre de 97 lettres et un jeu de lettres
//   connues, compte les systemes coherents par nombre de verifications dans chaque lot.
// Lancement : n'est pas lance seul (voir balayage.js, verif_temoins.js). Lecture seule de grille.json, jeux.json, quadgrams.
// Date : 2026-12-18
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const ALPH = [STD, KRY];
const TOA = ALPH.map(a => { const t = new Int8Array(26); for (let i = 0; i < 26; i++) t[i] = a.indexOf(STD[i]); return t; }); // indice std -> indice dans l'alphabet
const W = 32, NR = 28, NP = 97;
const G = JSON.parse(fs.readFileSync(path.join(D, 'grille.json'), 'utf8'));
const J = JSON.parse(fs.readFileSync(path.join(D, 'jeux.json'), 'utf8'));
const SRC = [{ n: 'Ttop', g: 'T', a: 0, b: 13 }, { n: 'Tbot', g: 'T', a: 14, b: 27 }, { n: 'A', g: 'C', a: 0, b: 13 },
  { n: 'B', g: 'C', a: 14, b: 27 }, { n: 'C28', g: 'C', a: 0, b: 27 }, { n: 'T28', g: 'T', a: 0, b: 27 }];
const NDR = 55, NDC = 63, PER_CLASS = 2 * 6 * 2 * NDR * NDC; // 83 160
const ND = 2 * PER_CLASS; // 166 320

function buildGrid(rows, just) { // just 0 = gauche, 1 = droite
  return rows.map(s => { const a = new Int8Array(W).fill(-1); const off = just === 0 ? 0 : W - s.length;
    for (let i = 0; i < s.length; i++) { const ch = s.charCodeAt(i); if (ch >= 65 && ch <= 90) a[off + i] = ch - 65; } return a; });
}
function k4cells(just) {
  const rows = G.cipher, q = rows[24].indexOf('?'), out = [];
  for (let r = 24; r < 28; r++) { const s = rows[r], off = just === 0 ? 0 : W - s.length; for (let i = (r === 24 ? q + 1 : 0); i < s.length; i++) out.push([r, off + i]); }
  if (out.length !== NP) throw new Error('K4 cells ' + out.length);
  return out;
}
let KV = null, META = null;
function disp() { // indices : flip > just > src > mirror > dr > dc
  if (KV) return;
  KV = new Int8Array(ND * NP); META = new Int16Array(ND * 6); // flip, just, src, mirror, dr, dc
  const grids = [0, 1].map(j => ({ C: buildGrid(G.cipher, j), T: buildGrid(G.tableau, j), cells: k4cells(j) }));
  let d = 0;
  for (let flip = 0; flip < 2; flip++) for (let just = 0; just < 2; just++) for (let s = 0; s < 6; s++) for (let mir = 0; mir < 2; mir++)
    for (let dr = -27; dr <= 27; dr++) for (let dc = -31; dc <= 31; dc++) {
      const S = SRC[s], gr = grids[just], grid = gr[S.g], base = d * NP;
      META.set([flip, just, s, mir, dr, dc], d * 6);
      for (let i = 0; i < NP; i++) {
        const r = gr.cells[i][0], c = gr.cells[i][1]; let rr = r + dr;
        if (rr < S.a || rr > S.b) { KV[base + i] = -1; continue; }
        if (flip) rr = S.a + S.b - rr;
        const cc = (mir ? W - 1 - c : c) + dc;
        KV[base + i] = (cc < 0 || cc >= W) ? -1 : grid[rr][cc];
      }
      d++;
    }
}
function dname(d) { const m = META.subarray(d * 6, d * 6 + 6); return `${m[0] ? 'flip' : 'orig'}/${m[1] ? 'D' : 'G'}/${SRC[m[2]].n}/${m[3] ? 'mir' : 'dir'}/dr${m[4]}/dc${m[5]}`; }

// ---- jeux de lettres connues (27 jeux de jeux.json) ----
function cribSet(id) {
  const st = J.sets[id], out = [];
  J.pairs.forEach((pr, k) => { if (k === st.remove) return; out.push({ pos: pr.pos, keyPos: pr.pos, rankPos: pr.pos >= 63 ? pr.pos + st.delta : pr.pos, p: STD.indexOf(pr.p) }); });
  return { id, delta: st.delta, remove: st.remove, cribs: out };
}
// ---- quadgrammes ----
let QG = null;
function loadQG() {
  if (QG) return;
  const f = path.join(D, '..', 'W2-P4', 'quadgrams.txt'); const lines = fs.readFileSync(f, 'utf8').split('\n'); let tot = 0; const rec = [];
  for (const l of lines) { const m = l.trim().split(/\s+/); if (m.length < 2 || m[0].length !== 4) continue; const n = +m[1]; tot += n; rec.push([m[0], n]); }
  QG = new Float32Array(26 * 26 * 26 * 26).fill(Math.log10(0.01 / tot));
  for (const [q, n] of rec) { let k = 0; for (let i = 0; i < 4; i++) k = k * 26 + (q.charCodeAt(i) - 65); QG[k] = Math.log10(n / tot); }
}
// ---- flux ----
const S33 = []; for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let f = 0; f < 3; f++) for (let ka = 0; ka < 2; ka++) S33.push({ ap, ac, f, ka });
const S4 = []; for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let f = 0; f < 2; f++) S4.push({ ap, ac, f });
const S5 = []; for (let side = 0; side < 2; side++) for (let T = 0; T < 2; T++) for (let ka = 0; ka < 2; ka++) for (let sg = 0; sg < 2; sg++) S5.push({ side, T, ka, sg: sg ? -1 : 1 });
const S6 = []; for (let tab = 0; tab < 2; tab++) for (let ka = 0; ka < 2; ka++) for (let f = 0; f < 2; f++) for (let sg = 0; sg < 2; sg++) S6.push({ tab, ka, f, sg: sg ? -1 : 1 });
const S7 = []; for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let f = 0; f < 3; f++) for (let ka = 0; ka < 2; ka++) for (let sg = 0; sg < 2; sg++) S7.push({ ap, ac, f, ka, sg: sg ? -1 : 1 });
const sdesc = (s) => JSON.stringify(s).replace(/"/g, '');
const md = (x) => ((x % 26) + 26) % 26;
const NQ = 24;

function prep(ct, set) {
  const c = [], cs = new Int8Array(NP); for (let i = 0; i < NP; i++) cs[i] = ct.charCodeAt(i) - 65;
  const m = set.cribs.length, o = { m, pos: [], keyPos: [], rankPos: [], p: [], c: [], pa: [[], []], ca: [[], []] };
  for (const cr of set.cribs) { o.pos.push(cr.pos); o.keyPos.push(cr.keyPos); o.rankPos.push(cr.rankPos); o.p.push(cr.p); const cc = cs[cr.pos]; o.c.push(cc);
    for (let A = 0; A < 2; A++) { o.pa[A].push(TOA[A][cr.p]); o.ca[A].push(TOA[A][cc]); } }
  o.cs = cs; o.cac = [0, 1].map(A => { const a = new Int8Array(NP); for (let i = 0; i < NP; i++) a[i] = TOA[A][cs[i]]; return a; });
  return o;
}
const mkHist = () => new Array(26).fill(0);
// lots : sous-ensemble de ['E33','B4','B5','B6','B7']
function run(ct, setId, opts) {
  opts = opts || {}; disp();
  const lots = new Set(opts.lots || ['E33', 'B4', 'B5', 'B6', 'B7']); const listMin = opts.listMin == null ? 6 : opts.listMin; const listCap = opts.listCap || 20000;
  const set = cribSet(setId), P = prep(ct, set), m = P.m;
  const doRead = lots.has('B6') && set.delta === 0 && opts.read !== false; if (doRead) loadQG();
  const R = { setId, trials: {}, E33: [], B4: [], B5: [], B6: [], B7: [], top: { B4: [], B5: [], B6: [], B7: [] }, read: [{ nRead: 0, best: null }, { nRead: 0, best: null }] };
  for (let c = 0; c < 2; c++) {
    R.E33.push({ best: { h: -1 }, n10: 0, hist: mkHist(), nCov0: 0 });
    R.B4.push({ hist: mkHist(), histInj: mkHist() }); R.B5.push({ hist: mkHist() });
    R.B6.push({ hist: mkHist(), hq: Array.from({ length: NQ + 1 }, mkHist) }); R.B7.push({ hist: mkHist() });
  }
  const push = (lot, cls, d, s, q, v) => { const L = R.top[lot]; if (L.length < listCap) L.push({ cls, d, desc: dname(d), s, q, v }); else R.overflow = (R.overflow || 0) + 1; };
  // besoins par flux
  const need33 = S33.map(s => P.pa[s.ap].map((pi, j) => { const ci = P.ca[s.ac][j]; return md(s.f === 0 ? ci - pi : s.f === 1 ? ci + pi : pi - ci); }));
  const dv4 = S4.map(s => P.pa[s.ap].map((pi, j) => { const ci = P.ca[s.ac][j]; return md(s.f === 0 ? ci - pi : ci + pi); }));
  // B6 : rang par periode
  const rank6 = []; for (let q = 1; q <= NQ; q++) rank6.push(P.rankPos.map(x => ((x % q) + q) % q));
  // B7 : besoins
  const need7 = new Int8Array(S7.length * 97 * m).fill(-1);
  for (let si = 0; si < S7.length; si++) { const s = S7[si]; for (let L = 1; L <= 96; L++) for (let j = 0; j < m; j++) { const i = P.pos[j]; if (i - L < 0) continue;
    const dcur = md(P.cac[s.ac][i] - s.sg * P.cac[s.ac][i - L]); const pi = P.pa[s.ap][j];
    need7[(si * 97 + L) * m + j] = md(s.f === 0 ? dcur - pi : s.f === 1 ? dcur + pi : pi - dcur); } }
  const tj = new Int8Array(m), cj = new Int8Array(m), tka = [new Int8Array(m), new Int8Array(m)];
  const fst = new Int32Array(26), fval = new Int8Array(26), ist = new Int32Array(26), ival = new Int8Array(26); let stamp = 0;
  const rst = new Int32Array(32), rval = new Int8Array(32);
  const tr = { E33: 0, B4: 0, B5: 0, B6: 0, B7: 0 };
  for (let d = 0; d < ND; d++) {
    const base = d * NP, cls = d >= PER_CLASS ? 1 : 0; let cov = 0;
    for (let j = 0; j < m; j++) { const t = KV[base + P.keyPos[j]]; tj[j] = t; if (t >= 0) { cj[cov++] = j; } }
    if (!cov) continue;
    if (lots.has('E33')) {
      for (let s = 0; s < 24; s++) { const sp = S33[s], nd = need33[s], T = TOA[sp.ka]; let h = 0; for (let k = 0; k < cov; k++) { const j = cj[k]; if (T[tj[j]] === nd[j]) h++; }
        const E = R.E33[cls]; if (h > E.best.h || (h === E.best.h && cov > E.best.cov)) E.best = { h, cov, d, desc: dname(d), s, sd: sdesc(sp) };
        if (h >= 10) E.n10++; if (h === cov && cov >= 4) E.hist[cov]++; }
    }
    if (lots.has('B4')) {
      for (let s = 0; s < S4.length; s++) { const dv = dv4[s]; stamp++; let nd = 0, ok = true, inj = true;
        for (let k = 0; k < cov; k++) { const j = cj[k], t = tj[j], dd = dv[j];
          if (fst[t] === stamp) { if (fval[t] !== dd) { ok = false; break; } } else { fst[t] = stamp; fval[t] = dd; nd++; if (ist[dd] === stamp) { if (ival[dd] !== t) inj = false; } else { ist[dd] = stamp; ival[dd] = t; } } }
        if (ok) { const v = cov - nd; R.B4[cls].hist[v]++; if (inj) R.B4[cls].histInj[v]++; if (v >= listMin) push('B4', cls, d, s, 0, v + (inj ? 100 : 0)); } }
    }
    if (lots.has('B5')) {
      for (let s = 0; s < S5.length; s++) { const sp = S5[s]; stamp++; let nd = 0, ok = true; const TT = TOA[sp.ka];
        for (let k = 0; k < cov; k++) { const j = cj[k], tv = TT[tj[j]]; let id, val;
          if (sp.side === 0) { id = P.p[j]; val = md(P.ca[sp.T][j] - sp.sg * tv); } else { id = P.c[j]; val = md(P.pa[sp.T][j] + sp.sg * tv); }
          if (fst[id] === stamp) { if (fval[id] !== val) { ok = false; break; } } else { if (ist[val] === stamp) { ok = false; break; } fst[id] = stamp; fval[id] = val; ist[val] = stamp; nd++; } }
        if (ok) { const v = cov - nd; R.B5[cls].hist[v]++; if (v >= listMin) push('B5', cls, d, s, 0, v); } }
    }
    if (lots.has('B6')) {
      for (let s = 0; s < S6.length; s++) { const sp = S6[s], TT = TOA[sp.ka]; const rj = tka[0]; // reutilise tampon : r_j
        for (let k = 0; k < cov; k++) { const j = cj[k], tv = TT[tj[j]]; rj[j] = md((sp.f === 0 ? P.ca[sp.tab][j] - P.pa[sp.tab][j] : P.ca[sp.tab][j] + P.pa[sp.tab][j]) - sp.sg * tv); }
        for (let q = 1; q <= NQ; q++) { const rk = rank6[q - 1]; stamp++; let nd = 0, ok = true;
          for (let k = 0; k < cov; k++) { const j = cj[k], r = rk[j]; if (rst[r] === stamp) { if (rval[r] !== rj[j]) { ok = false; break; } } else { rst[r] = stamp; rval[r] = rj[j]; nd++; } }
          if (!ok) continue; const v = cov - nd; R.B6[cls].hist[v]++; R.B6[cls].hq[q][v]++;
          if (v >= listMin) push('B6', cls, d, s, q, v);
          if (doRead && v >= 4) readSys(R, P, cls, d, base, sp, q, rst, rval, stamp, s, v);
        } }
    }
    if (lots.has('B7') && cov >= 4) {
      for (let ka = 0; ka < 2; ka++) { const T = TOA[ka]; for (let j = 0; j < m; j++) tka[ka][j] = tj[j] >= 0 ? T[tj[j]] : -2; }
      for (let si = 0; si < S7.length; si++) { const sp = S7[si], tk = tka[sp.ka];
        for (let L = 1; L <= 96; L++) { const nb = (si * 97 + L) * m; let ok = true, cv = 0;
          for (let j = 0; j < m; j++) { const n = need7[nb + j]; if (n < 0 || tk[j] < 0) continue; if (n !== tk[j]) { ok = false; break; } cv++; }
          if (ok && cv >= 4) { R.B7[cls].hist[cv]++; if (cv >= listMin) push('B7', cls, d, si, L, cv); } } }
    }
  }
  R.trials = { dispositions: ND, E33: ND * 24, B4: ND * S4.length, B5: ND * S5.length, B6: ND * S6.length * NQ, B7: ND * S7.length * 96 };
  for (const lot of ['B4', 'B5', 'B6', 'B7']) { R.top[lot].sort((a, b) => b.v - a.v); R.top[lot] = R.top[lot].slice(0, opts.topN || 40); }
  return R;
}
// lecture directe B6 : positions dont le rang de cle est fixe et couvertes par la disposition
const KNOWN_POS = new Uint8Array(NP); for (let i = 21; i <= 33; i++) KNOWN_POS[i] = 1; for (let i = 63; i <= 73; i++) KNOWN_POS[i] = 1;
function readSys(R, P, cls, d, base, sp, q, rst, rval, stamp, s, v) {
  const T = TOA[sp.ka], A = ALPH[sp.tab]; const pl = new Int8Array(NP).fill(-1);
  for (let i = 0; i < NP; i++) { const t = KV[base + i]; if (t < 0) continue; const rk = i % q; if (rst[rk] !== stamp) continue;
    const key = md(rval[rk] + sp.sg * T[t]); const ci = P.cac[sp.tab][i]; const pi = sp.f === 0 ? md(ci - key) : md(key - ci); pl[i] = STD.indexOf(A[pi]); }
  let nW = 0, nOut = 0, sum = 0, sumAll = 0;
  for (let w = 0; w + 3 < NP; w++) { if (pl[w] < 0 || pl[w + 1] < 0 || pl[w + 2] < 0 || pl[w + 3] < 0) continue; nW++;
    const sc = QG[((pl[w] * 26 + pl[w + 1]) * 26 + pl[w + 2]) * 26 + pl[w + 3]]; sumAll += sc;
    if (!(KNOWN_POS[w] || KNOWN_POS[w + 1] || KNOWN_POS[w + 2] || KNOWN_POS[w + 3])) { nOut++; sum += sc; } }
  if (nW < 30 || nOut < 12) return;
  const RD = R.read[cls]; RD.nRead++; const mean = sum / nOut;
  if (!RD.best || mean > RD.best.meanOut) { let txt = ''; for (let i = 0; i < NP; i++) txt += pl[i] < 0 ? '.' : STD[pl[i]]; RD.best = { meanOut: mean, meanAll: sumAll / nW, nW, nOut, q, v, desc: dname(d), s: sdesc(sp), txt }; }
}
module.exports = { run, disp, dname, cribSet, prep, STD, KRY, ALPH, TOA, SRC, S33, S4, S5, S6, S7, ND, PER_CLASS, NP, W, G, J, get KV() { return KV; }, get META() { return META; }, sdesc, md, k4cells, buildGrid };
