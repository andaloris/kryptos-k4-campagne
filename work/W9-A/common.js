// W7-C : outils communs aux tests T1-T6 (donnees, jeux, quadgrammes, solveur lineaire exact sur Z26, test de residus).
// Entrees : ../W6-F/jeux.json, ../W6-F/melanges.txt, ../W2-P4/quadgrams.txt, ../W6-R/textes.txt.  Date : 14/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const ALPHS = { std: STD, KA: KA };
const AIDX = {}; for (const n in ALPHS) { AIDX[n] = new Int32Array(26); for (let i = 0; i < 26; i++) AIDX[n][ALPHS[n].charCodeAt(i) - 65] = i; }
// AIDX[n][stdLetter] = index dans l'alphabet n ; ALET[n][index] = lettre std
const ALET = {}; for (const n in ALPHS) { ALET[n] = new Int32Array(26); for (let i = 0; i < 26; i++) ALET[n][i] = ALPHS[n].charCodeAt(i) - 65; }
const md = (x) => ((x % 26) + 26) % 26;

const J = JSON.parse(fs.readFileSync(path.join(D, '..', 'W6-F', 'jeux.json'), 'utf8'));
const PAIRS = J.pairs; // 24 {pos, p}
const SETS = J.sets;   // 27 {id, remove, delta}
function loadCts(nmel) {
  const L = fs.readFileSync(path.join(D, '..', 'W6-F', 'melanges.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === 97);
  return L.slice(0, 1 + nmel).map((s, k) => ({ name: k === 0 ? 'K4' : 'mel' + k, s, c: Array.from(s, ch => ch.charCodeAt(0) - 65) }));
}
function keyIndex(j, delta) { return j >= 63 ? j + delta : j; }
// liste des connus pour un jeu : [{k (rang 0-23), pos, t (indice de cle), p (lettre std)}]
function knowns(set) {
  const out = [];
  PAIRS.forEach((pr, k) => { if (k === set.remove) return; out.push({ k, pos: pr.pos, t: keyIndex(pr.pos, set.delta), p: pr.p.charCodeAt(0) - 65 }); });
  return out;
}
// Tableau plaintext connu par position gravee (-1 = inconnu) pour un jeu
function plainMap(set) { const a = new Int32Array(97).fill(-1); for (const q of knowns(set)) a[q.pos] = q.p; return a; }

// ---- quadgrammes
let QT = null, QF = 0;
function loadQuad() {
  if (QT) return;
  QT = new Float64Array(26 * 26 * 26 * 26).fill(NaN); let tot = 0; const rows = [];
  for (const l of fs.readFileSync(path.join(D, '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split(/\r?\n/)) {
    const f = l.trim().split(/\s+/); if (f.length < 2 || f[0].length !== 4) continue; const n = +f[1]; tot += n; rows.push([f[0], n]);
  }
  for (const [q, n] of rows) { const i = ((q.charCodeAt(0) - 65) * 26 + q.charCodeAt(1) - 65) * 676 + (q.charCodeAt(2) - 65) * 26 + q.charCodeAt(3) - 65; QT[i] = Math.log10(n / tot); }
  QF = Math.log10(0.01 / tot);
  for (let i = 0; i < QT.length; i++) if (isNaN(QT[i])) QT[i] = QF;
}
function quad(arr) { loadQuad(); let s = 0, n = 0; for (let i = 0; i + 4 <= arr.length; i++) { s += QT[((arr[i] * 26 + arr[i + 1]) * 26 + arr[i + 2]) * 26 + arr[i + 3]]; n++; } return s / n; }
const toStr = (arr) => String.fromCharCode(...Array.from(arr, x => x + 65));

// ---- textes de cle courante (W6-R)
function loadTexts() {
  const out = [];
  for (const l of fs.readFileSync(path.join(D, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) {
    const f = l.split('\t'); if (f.length < 2) continue; const t = f[1].replace(/[^A-Z]/g, '');
    if (t.length >= 97) out.push({ name: f[0], t: Array.from(t, ch => ch.charCodeAt(0) - 65) });
  }
  return out;
}

// ---- test de residus par paires, avec tolerance d'une lettre retiree (jeux 1-24) : machinerie commune T1, T3, T5
// ts : indices de cle des 24 connus (pour delta donne). Construit pour chaque p (1..PMAX) la liste des paires (a,b) dont
// l'ecart d'indice est multiple de p. p = 0 : toutes les paires (test d'injectivite, T3).
function pairTables(ts, PMAX) {
  const byP = [];
  for (let p = 0; p <= PMAX; p++) {
    const A = [], B = [];
    for (let a = 0; a < ts.length; a++) for (let b = a + 1; b < ts.length; b++) if (p === 0 || (ts[b] - ts[a]) % p === 0) { A.push(a); B.push(b); }
    byP.push({ A: Int32Array.from(A), B: Int32Array.from(B) });
  }
  return byP;
}
// Rend un masque de bits sur les 24 rangs : bits = lettres dont le retrait rend le systeme coherent ; ALL si coherent tel quel ;
// 0 si mort meme avec une lettre retiree.  conflict(a,b) -> true si la paire est contradictoire.
const ALL24 = (1 << 24) - 1;
function candMask(tab, conflict) {
  let cand = ALL24; const A = tab.A, B = tab.B;
  for (let i = 0; i < A.length; i++) { const a = A[i], b = B[i]; if (conflict(a, b)) { cand &= (1 << a) | (1 << b); if (cand === 0) return 0; } }
  return cand;
}

// versions sans fermeture (rapides) : residus differents (cle periodique) ; injectivite (masque) avec X = lettre de depart
function candDiff(tab, r) {
  let cand = ALL24; const A = tab.A, B = tab.B;
  for (let i = 0; i < A.length; i++) { const a = A[i], b = B[i]; if (r[a] !== r[b]) { cand &= (1 << a) | (1 << b); if (cand === 0) return 0; } }
  return cand;
}
function candInj(tab, r, X) {
  let cand = ALL24; const A = tab.A, B = tab.B;
  for (let i = 0; i < A.length; i++) { const a = A[i], b = B[i]; if ((X[a] === X[b]) !== (r[a] === r[b])) { cand &= (1 << a) | (1 << b); if (cand === 0) return 0; } }
  return cand;
}

// ---- solveur lineaire exact sur Z26 = Z2 x Z13
const INV13 = [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12];
class Lin {
  constructor(nv) { this.nv = nv; this.rows = []; }
  add(coef, rhs) { const r = new Int32Array(this.nv + 1); for (let i = 0; i < this.nv; i++) r[i] = md(coef[i] || 0); r[this.nv] = md(rhs); this.rows.push(r); }
  addSparse(pairs, rhs) { const r = new Int32Array(this.nv + 1); for (const [v, c] of pairs) r[v] = md(r[v] + c); r[this.nv] = md(rhs); this.rows.push(r); }
  _elim(m) {
    const nv = this.nv, R = this.rows.map(r => Int32Array.from(r, x => x % m)); const piv = []; let row = 0;
    for (let c = 0; c < nv && row < R.length; c++) {
      let s = -1; for (let i = row; i < R.length; i++) if (R[i][c]) { s = i; break; }
      if (s < 0) continue; const t = R[s]; R[s] = R[row]; R[row] = t;
      const inv = m === 2 ? 1 : INV13[R[row][c]]; for (let k = c; k <= nv; k++) R[row][k] = (R[row][k] * inv) % m;
      for (let i = 0; i < R.length; i++) if (i !== row && R[i][c]) { const f = R[i][c]; for (let k = c; k <= nv; k++) R[i][k] = ((R[i][k] - f * R[row][k]) % m + m) % m; }
      piv.push(c); row++;
    }
    for (let i = row; i < R.length; i++) if (R[i][nv]) return null; // incoherent
    return { R: R.slice(0, row), piv, m };
  }
  solve() { this.e2 = this._elim(2); if (!this.e2) return false; this.e13 = this._elim(13); return !!this.e13; }
  // valeur de la forme lineaire f (tableau nv) si determinee dans Z_m, sinon null
  _eval(E, f) {
    const m = E.m, g = Int32Array.from(f, x => md(x) % m); let val = 0;
    for (let i = 0; i < E.R.length; i++) { const c = E.piv[i], fc = g[c]; if (!fc) continue; const r = E.R[i]; for (let k = 0; k < this.nv; k++) g[k] = ((g[k] - fc * r[k]) % m + m) % m; val = (val + fc * r[this.nv]) % m; }
    for (let k = 0; k < this.nv; k++) if (g[k]) return null; return val;
  }
  // vrai si deux des variables de la liste sont forcees egales (mod 26) : formes reduites identiques dans Z2 et Z13
  anyForcedEqual(vars) {
    const sig = (E, v) => { const f = new Int32Array(this.nv); f[v] = 1; const m = E.m; let val = 0;
      for (let i = 0; i < E.R.length; i++) { const c = E.piv[i], fc = f[c]; if (!fc) continue; const r = E.R[i]; for (let k = 0; k < this.nv; k++) f[k] = ((f[k] - fc * r[k]) % m + m) % m; val = (val + fc * r[this.nv]) % m; }
      return f.join(',') + '|' + val; };
    const seen = new Set();
    for (const v of vars) { const k = sig(this.e2, v) + '#' + sig(this.e13, v); if (seen.has(k)) return true; seen.add(k); }
    return false;
  }
  forcedEqual(u, v) { const f = new Int32Array(this.nv); f[u] = 1; f[v] = -1; const a = this._eval(this.e2, f); if (a !== 0) return false; const b = this._eval(this.e13, f); return b === 0; }
  freeDims() { return { f2: this.nv - this.e2.piv.length, f13: this.nv - this.e13.piv.length }; }
  // enumere toutes les solutions (valeurs mod 26) si leur nombre <= max ; sinon null
  solutions(max) {
    const fd = this.freeDims(); const n = Math.pow(2, fd.f2) * Math.pow(13, fd.f13); if (n > max) return null;
    const part = (E) => { const m = E.m, nv = this.nv, isP = new Array(nv).fill(-1); E.piv.forEach((c, i) => isP[c] = i);
      const free = []; for (let c = 0; c < nv; c++) if (isP[c] < 0) free.push(c);
      const sols = []; const tot = Math.pow(m, free.length);
      for (let z = 0; z < tot; z++) { const x = new Int32Array(nv); let q = z; for (const c of free) { x[c] = q % m; q = Math.floor(q / m); }
        for (let i = 0; i < E.R.length; i++) { const r = E.R[i]; let s = r[nv]; for (const c of free) s -= r[c] * x[c]; x[E.piv[i]] = ((s % m) + m) % m; }
        sols.push(x); }
      return sols; };
    const S2 = part(this.e2), S13 = part(this.e13), out = [];
    for (const a of S2) for (const b of S13) { const x = new Int32Array(this.nv); for (let i = 0; i < this.nv; i++) { let v = b[i]; if ((v & 1) !== a[i]) v += 13; x[i] = v; } out.push(x); }
    return out;
  }
}

module.exports = { STD, KA, ALPHS, AIDX, ALET, md, J, PAIRS, SETS, loadCts, keyIndex, knowns, plainMap, quad, loadQuad, toStr, loadTexts, pairTables, candMask, candDiff, candInj, ALL24, Lin };
