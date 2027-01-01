// W9-B : bibliotheque commune du lot B (B1-B15) : alphabets mot-cle, union-find sur Z26, tests d'egalite par classe (une erreur
// toleree), test de bijection par rang (E3), fenetre cyclique de 10, comptage, ecriture des hits.
// Entrees : lib8.js / common.js / enc.js (copies de W7-C, W8-A), ../W3-P7/alphabets.txt.  Sorties : aucune (module).
// Date : 16/12/2026.  Pas de lancement direct.
'use strict';
const fs = require('fs'), path = require('path');
const L8 = require('./lib8.js');
const C = L8.C;
const { AIDX, ALET, PAIRS, NK, KPOS, KPL, isKnownPos, DELTAS, LG26 } = L8;
const ALLB = (1 << 24) - 1;
const md = (x) => ((x % 26) + 26) % 26;
const popc = L8.popc;
const NB1 = 13; // rangs 0-12 : bloc 1 ; 13-23 : bloc 2

// ---------------- alphabets mot-cle (29 064 lignes x 2 sens)
function loadAlphabets() {
  const lines = fs.readFileSync(path.join(__dirname, '..', 'W3-P7', 'alphabets.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
  const n = lines.length, NA = 2 * n, idx = new Uint8Array(NA * 26), names = new Array(NA);
  lines.forEach((l, i) => {
    const f = l.trim().split(/\s+/); const a = f[1]; if (a.length !== 26) throw new Error('alphabet ' + l);
    names[i] = f[0]; names[i + n] = f[0] + '~';
    for (let k = 0; k < 26; k++) { const L = a.charCodeAt(k) - 65; idx[i * 26 + L] = k; idx[(i + n) * 26 + L] = 25 - k; }
  });
  return { n: NA, idx, names };
}

// ---------------- donnees par chiffre
function ctData(c) { // c : tableau de 97 indices std
  const CL = new Int32Array(24), PL = new Int32Array(24);
  for (let a = 0; a < 24; a++) { CL[a] = c[KPOS[a]]; PL[a] = KPL[a]; }
  return { c, CL, PL };
}
// indices de cle par jeu de delta : T[di][a]
const T = DELTAS.map(d => Int32Array.from(KPOS, (pos) => (pos >= 63 ? pos + d : pos)));
// tables de classes et de rangees : CLS[di][p][a] = t mod p ; QR[di][p][a] = floor(t/p)
const PMAXG = 52;
const CLS = DELTAS.map((d, di) => { const o = [null]; for (let p = 1; p <= PMAXG; p++) o.push(Int32Array.from(T[di], t => t % p)); return o; });
const QR = DELTAS.map((d, di) => { const o = [null]; for (let p = 1; p <= PMAXG; p++) o.push(Int32Array.from(T[di], t => Math.floor(t / p))); return o; });
const ZERO24 = new Int32Array(24);
const PS1 = Int32Array.from({ length: 24 }, (_, a) => 1 << a);   // equation a n'utilise que le rang a
const KILL1 = PS1;                                                 // retirer q tue l'equation q
// equations a deux rangs (autocle a distance L) : ps[a] = bit a | bit du rang de la position pos-L si connue
function psAuto(L) { const ps = new Int32Array(24), kill = new Int32Array(24);
  for (let a = 0; a < 24; a++) { ps[a] = 1 << a; const r = KPOS[a] - L >= 0 ? isKnownPos[KPOS[a] - L] : -1; if (r >= 0) ps[a] |= 1 << r; }
  for (let a = 0; a < 24; a++) for (let q = 0; q < 24; q++) if (ps[a] >> q & 1) kill[q] |= 1 << a;
  return { ps, kill }; }
// equations dont la position >= L (autocle par le chiffre ou valeurs de D definies) : masque valide
function validGE(L) { let m = 0; for (let a = 0; a < 24; a++) if (KPOS[a] >= L) m |= 1 << a; return m; }

// ---------------- egalite par classe avec une erreur toleree
const REF = new Int32Array(64), REFR = new Int32Array(64);
let SAMEBLK = false, NCT = 0, STATIC2 = false;
function setStatic2(b) { STATIC2 = b; }
// f[a], dq[off+a] : e_a = f[a] - dq[off+a] (mod 26) doit etre egal pour tous les a de meme classe ; renvoie -1 (coherent), 0 (impossible),
// ou le masque des rangs dont le retrait peut regler tous les conflits (a verifier).
function tolEq(f, dq, off, cls, ncls, valid, ps) {
  for (let c = 0; c < ncls; c++) REF[c] = -1;
  let cand = ALLB, conf = false, nt = 0;
  for (let a = 0; a < 24; a++) {
    if (((valid >> a) & 1) === 0) continue;
    let v = f[a] - dq[off + a]; if (v < 0) v += 26;
    const c = cls[a], r = REF[c];
    if (r < 0) { REF[c] = v; REFR[c] = a; nt++; }
    else if (r !== v) {
      conf = true; const ra = REFR[c];
      if ((a < NB1 && ra < NB1) || (STATIC2 && a >= NB1 && ra >= NB1)) SAMEBLK = true;
      cand &= ps[a] | ps[ra]; if (cand === 0) return 0;
    }
  }
  NCT = nt;
  return conf ? cand : -1;
}
// resultat : R_CLS (0 base, 1 retrait, 2 delta), R_REM (rang retire ou -1), R_CL (cycles fermes)
let R_CLS = 0, R_REM = -1, R_CL = 0, R_DS = 0;
// dqs = [dq0, dq1, dq2] (ou null pour tout zero), off0/1/2 : decalages dans dq ; clss = [cls0, cls1, cls2] ; hasDelta : essayer delta +-1
function evalEq(f, dqs, offs, clss, ncls, valid, ps, kill, hasDelta) {
  SAMEBLK = false;
  const nv = popc(valid);
  let r = tolEq(f, dqs[0], offs[0], clss[0], ncls, valid, ps);
  if (r === -1) { R_CLS = 0; R_REM = -1; R_CL = nv - NCT; R_DS = 0; return 0; }
  if (r !== 0) {
    let cand = r;
    while (cand) { const q = 31 - Math.clz32(cand & -cand); cand &= cand - 1;
      const v2 = valid & ~kill[q];
      if (tolEq(f, dqs[0], offs[0], clss[0], ncls, v2, ps) === -1) { R_CLS = 1; R_REM = q; R_CL = popc(v2) - NCT; R_DS = 0; return 0; } }
  }
  if (hasDelta && !SAMEBLK) {
    for (let di = 1; di <= 2; di++) if (tolEq(f, dqs[di], offs[di], clss[di], ncls, valid, ps) === -1) { R_CLS = 2; R_REM = -1; R_CL = nv - NCT; R_DS = di; return 0; }
  }
  return -1;
}
// valeurs de classe K_r d'un systeme coherent (jeu choisi : di, retrait rem) : renvoie tableau K[ncls] (-1 si classe non touchee)
function classVals(f, dq, off, cls, ncls, valid, kill, rem) {
  const v = rem >= 0 ? valid & ~kill[rem] : valid; const K = new Array(ncls).fill(-1);
  for (let a = 0; a < 24; a++) if ((v >> a) & 1) { let x = f[a] - dq[off + a]; if (x < 0) x += 26; K[cls[a]] = x; }
  return K;
}

// ---------------- fenetre cyclique de 10 (une classe : ses valeurs tiennent dans 10 residus consecutifs)
function fitsWin(m) {
  if (m === 0) return true; if (popc(m) > 10) return false;
  let x = m;
  while (x) { const s = 31 - Math.clz32(x & -x); x &= x - 1;
    const rot = ((m >>> s) | (m << (26 - s))) & 0x3ffffff; if (rot < 1024) return true; }
  return false;
}
const WM = new Int32Array(64);
// renvoie 0 base, 1 retrait (R_REM), -1 echec ; R_CL = positions - classes - 1 (le -1 : le chiffre inconnu de chaque classe) -> approx
function tolWin(f, cls, ncls, valid) {
  for (let c = 0; c < ncls; c++) WM[c] = 0;
  let nt = 0;
  for (let a = 0; a < 24; a++) if ((valid >> a) & 1) { const c = cls[a]; if (WM[c] === 0) nt++; WM[c] |= 1 << f[a]; }
  let bad = -1, nbad = 0;
  for (let c = 0; c < ncls; c++) if (WM[c] && !fitsWin(WM[c])) { nbad++; bad = c; if (nbad > 1) return -1; }
  if (nbad === 0) { R_CLS = 0; R_REM = -1; NCT = nt; return 0; }
  for (let a = 0; a < 24; a++) if (((valid >> a) & 1) && cls[a] === bad) {
    let m = 0; for (let b = 0; b < 24; b++) if (b !== a && ((valid >> b) & 1) && cls[b] === bad) m |= 1 << f[b];
    if (fitsWin(m)) { R_CLS = 1; R_REM = a; NCT = nt - (m === 0 ? 1 : 0); return 1; }
  }
  return -1;
}

// ---------------- bijection par rang (E3) : X[a] -> Y[a] fonction injective par classe (paires PA/PB de meme classe)
function e3(X, Y, PA, PB, ps, kmask) {
  let cand = ALLB, conf = false;
  for (let i = 0; i < PA.length; i++) {
    const a = PA[i], b = PB[i];
    if (kmask & ((1 << a) | (1 << b))) continue;
    if ((X[a] === X[b]) !== (Y[a] === Y[b])) {
      conf = true; if (a < NB1 && b < NB1) SAMEBLK = true; else if (STATIC2 && a >= NB1 && b >= NB1) SAMEBLK = true;
      cand &= ps[a] | ps[b]; if (cand === 0) return 0;
    }
  }
  return conf ? cand : -1;
}
const CXM = new Int32Array(64);
// couples distincts (classe, X) parmi les rangs valides (X dans 0-25 pour ces rangs)
function distinctCX(X, cls, valid) {
  for (let c = 0; c < 64; c++) CXM[c] = 0;
  for (let a = 0; a < 24; a++) if ((valid >> a) & 1) CXM[cls[a]] |= 1 << X[a];
  let n = 0; for (let c = 0; c < 64; c++) n += popc(CXM[c]); return n;
}
// evalue un systeme E3 sur les trois jeux de delta ; XY(di) -> remplit X,Y du delta di ; renvoie 0 si coherent (R_CLS, R_REM, R_CL) sinon -1
function evalE3(Xs, Ys, tabs, clss, valid, ps, kill, hasDelta) {
  SAMEBLK = false;
  const nv = popc(valid);
  let r = e3(Xs[0], Ys[0], tabs[0].A, tabs[0].B, ps, ~valid);
  if (r === -1) { R_CLS = 0; R_REM = -1; R_DS = 0; R_CL = nv - distinctCX(Xs[0], clss[0], valid); return 0; }
  if (r !== 0) {
    let cand = r & valid;
    while (cand) { const q = 31 - Math.clz32(cand & -cand); cand &= cand - 1;
      const v2 = valid & ~kill[q];
      if (e3(Xs[0], Ys[0], tabs[0].A, tabs[0].B, ps, ~v2) === -1) { R_CLS = 1; R_REM = q; R_DS = 0; R_CL = popc(v2) - distinctCX(Xs[0], clss[0], v2); return 0; } }
  }
  if (hasDelta && !SAMEBLK) {
    for (let di = 1; di <= 2; di++) if (e3(Xs[di], Ys[di], tabs[di].A, tabs[di].B, ps, ~valid) === -1) { R_CLS = 2; R_REM = -1; R_DS = di; R_CL = nv - distinctCX(Xs[di], clss[di], valid); return 0; }
  }
  return -1;
}

// ---------------- union-find sur Z26 : val[a] - val[b] = c
class UF {
  constructor(n) { this.p = new Int32Array(n); this.w = new Int32Array(n); this.m = new Int32Array(n); this.acc = 0; this.cf = 0; this.mark = new Int32Array(n * 26); this.st = 0; }
  reset(n) { for (let i = 0; i < n; i++) { this.p[i] = i; this.w[i] = 0; this.m[i] = 0; } }
  find(x) { let acc = 0; while (this.p[x] !== x) { acc += this.w[x]; x = this.p[x]; } this.acc = acc % 26; return x; }
  // 0 fusion, 1 cycle ferme coherent, -1 conflit (this.cf = masque des positions candidates)
  add(a, b, c, ps) {
    const ra = this.find(a), wa = this.acc, rb = this.find(b), wb = this.acc;
    if (ra === rb) {
      let d = (wa - wb - c) % 26; if (d < 0) d += 26;
      if (d === 0) { this.m[ra] |= ps; return 1; }
      this.cf = this.m[ra] | ps; return -1;
    }
    let ww = (c - wa + wb) % 26; if (ww < 0) ww += 26;
    this.p[ra] = rb; this.w[ra] = ww; this.m[rb] |= this.m[ra] | ps; return 0;
  }
  // injectivite : les noeuds inj[0..n-1] ont des valeurs distinctes dans une meme composante
  injOK(inj, n) {
    this.st++; const st = this.st; if (st > 2e9) { this.mark.fill(0); this.st = 1; }
    for (let i = 0; i < n; i++) { const r = this.find(inj[i]); const k = r * 26 + this.acc; if (this.mark[k] === this.st) return false; this.mark[k] = this.st; }
    return true;
  }
}
// resout un jeu d'equations (EA, EB, EC, EPS[0..ne)) en sautant celles dont EPS & skip ; renvoie cycles fermes, -1 conflit, -2 injectivite
function ufSolve(uf, nn, ne, EA, EB, EC, EPS, skip, inj, ninj) {
  uf.reset(nn); let cl = 0;
  for (let i = 0; i < ne; i++) { if (EPS[i] & skip) continue; const r = uf.add(EA[i], EB[i], EC[i], EPS[i]); if (r < 0) return -1; cl += r; }
  if (ninj > 0 && !uf.injOK(inj, ninj)) return -2;
  return cl;
}
// avec tolerance : renvoie 0 (base), 1 (retrait, R_REM), -1 (echec) ; R_CL
function ufTol(uf, nn, ne, EA, EB, EC, EPS, inj, ninj) {
  let r = ufSolve(uf, nn, ne, EA, EB, EC, EPS, 0, inj, ninj);
  if (r >= 0) { R_CLS = 0; R_REM = -1; R_CL = r; return 0; }
  let cand = r === -1 ? uf.cf : ALLB;
  while (cand) { const q = 31 - Math.clz32(cand & -cand); cand &= cand - 1; if (q > 23) break;
    const r2 = ufSolve(uf, nn, ne, EA, EB, EC, EPS, 1 << q, inj, ninj);
    if (r2 >= 0) { R_CLS = 1; R_REM = q; R_CL = r2; return 1; } }
  return -1;
}

// ---------------- hits / comptage
// hit : ct nom, sous-test, params, classe (base/retrait:r/delta:+-1), lfp, extra...
const WITFRAG = process.env.FRAG || '';
function hitLine(ctName, sub, par, cls, rem, ds, lfp, extra) {
  if (WITFRAG && !par.includes(WITFRAG)) return '';
  const tag = cls === 0 ? 'base' : cls === 1 ? 'retrait:' + rem : 'delta:' + (ds === 1 ? '-1' : '+1');
  return [ctName, sub, par, ['base', 'retrait', 'delta'][cls], tag, lfp.toFixed(1)].concat(extra || []).join('\t') + '\n';
}
const R = { get CLS() { return R_CLS; }, get REM() { return R_REM; }, get CL() { return R_CL; }, get DS() { return R_DS; } };
const bitsOf = (m) => { const o = []; while (m) { o.push(31 - Math.clz32(m & -m)); m &= m - 1; } return o; };
function lastNCT() { return NCT; }
module.exports = Object.assign({}, L8, { L8, C, ALLB, md, NB1, loadAlphabets, ctData, T, CLS, QR, ZERO24, PS1, KILL1, psAuto, validGE, tolEq, evalEq, classVals, setStatic2,
  fitsWin, tolWin, e3, evalE3, distinctCX, UF, ufSolve, ufTol, hitLine, R, bitsOf, lastNCT, PMAXG });
