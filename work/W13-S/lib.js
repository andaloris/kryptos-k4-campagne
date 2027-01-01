// W13-S lib.js : noyau du solveur (bibliotheque, pas de calcul propre).
// Systeme d_i = somme_j k_j[i mod p_j] (mod 26), cles libres. Coherence = coherence dans F_2 et dans F_13 (CRT).
// Fournit : jeux de lettres connues, preparation d'un jeu de periodes (Gauss dans F_2 et F_13 avec suivi des
// combinaisons nulles), test de coherence d'un second membre, positions fixees (lecture directe), quadgrammes.
// Usage : require('./lib.js'). Rien a lancer.
'use strict';
const fs = require('fs'), path = require('path');
const W6 = path.join(__dirname, '..', 'W6-F');
const J = JSON.parse(fs.readFileSync(path.join(W6, 'jeux.json'), 'utf8'));
const ALPHS = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
// flux : [alphabet, signe] ; d = idx(c) + signe*idx(p) mod 26 ; signe -1 : c-p ; +1 : c+p
const FLUX = [['std', -1, 'std C-P'], ['std', 1, 'std C+P'], ['KRY', -1, 'KRY C-P'], ['KRY', 1, 'KRY C+P']];
const LOG2 = Math.log10(2), LOG13 = Math.log10(13);
const KNOWN = new Set(J.pairs.map(p => p.pos));
const INV13 = [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12];

// couples d'un jeu : [{idx (indice de cle), p, pos}]
function cribs(set) {
  const out = [];
  J.pairs.forEach((pr, k) => { if (k === set.remove) return; out.push({ idx: pr.pos >= 63 ? pr.pos + set.delta : pr.pos, p: pr.p, pos: pr.pos }); });
  return out;
}
// second membre (entiers 0..25) pour un texte et un flux
function rhs(ct, cr, f) {
  const A = ALPHS[FLUX[f][0]], sg = FLUX[f][1], b = new Int32Array(cr.length);
  for (let j = 0; j < cr.length; j++) b[j] = (((A.indexOf(ct[cr[j].pos]) + sg * A.indexOf(cr[j].p)) % 26) + 26) % 26;
  return b;
}
// Gauss-Jordan dans F_q sur [A | I] ; rows[r] = liste des colonnes (0/1) de la ligne r
function elim(q, rows, U) {
  const n = rows.length, W = U + n, M = [];
  for (let r = 0; r < n; r++) { const a = new Int16Array(W); for (const c of rows[r]) a[c] = 1; a[U + r] = 1; M.push(a); }
  let rank = 0; const piv = [];
  const inv = q === 2 ? [0, 1] : INV13;
  for (let col = 0; col < U && rank < n; col++) {
    let pr = -1; for (let r = rank; r < n; r++) if (M[r][col] % q !== 0) { pr = r; break; }
    if (pr < 0) continue;
    const t = M[pr]; M[pr] = M[rank]; M[rank] = t;
    const row = M[rank], iv = inv[((row[col] % q) + q) % q];
    if (iv !== 1) for (let k = 0; k < W; k++) row[k] = (row[k] * iv) % q;
    for (let r = 0; r < n; r++) {
      if (r === rank) continue; const o = M[r], f = o[col] % q; if (f === 0) continue;
      for (let k = 0; k < W; k++) { let v = (o[k] - f * row[k]) % q; if (v < 0) v += q; o[k] = v; }
    }
    piv.push(col); rank++;
  }
  const nulls = [];
  for (let r = rank; r < n; r++) nulls.push(Int16Array.from(M[r].subarray(U)));
  return { q, rank, piv, M, U, n, nulls };
}
// prepare un jeu de periodes pour un jeu de lettres connues
function prepare(periods, cr) {
  const off = []; let U = 0; for (const p of periods) { off.push(U); U += p; }
  const rows = cr.map(c => periods.map((p, j) => off[j] + (c.idx % p)));
  const e2 = elim(2, rows, U), e13 = elim(13, rows, U), n = cr.length;
  const force = (n - e2.rank) * LOG2 + (n - e13.rank) * LOG13;
  return { periods, off, U, n, e2, e13, force, cr };
}
function consistent(prep, b) {
  const e = prep.e13, n = prep.n;
  for (const y of e.nulls) { let s = 0; for (let j = 0; j < n; j++) s += y[j] * b[j]; if (s % 13 !== 0) return false; }
  const e2 = prep.e2;
  for (const y of e2.nulls) { let s = 0; for (let j = 0; j < n; j++) s += y[j] * (b[j] & 1); if ((s & 1) !== 0) return false; }
  return true;
}
// pour la position x (indice de cle idx), renvoie {w2,w13} (combinaisons des lignes connues) ou null si non fixee
function fixedComb(prep, e, idx) {
  const cols = prep.periods.map((p, j) => prep.off[j] + (idx % p)), U = prep.U, q = e.q;
  const x = new Int16Array(U); for (const c of cols) x[c] = 1;
  const res = new Int16Array(U); for (let c = 0; c < U; c++) res[c] = x[c];
  const w = new Int16Array(prep.n);
  for (let k = 0; k < e.rank; k++) {
    const c = x[e.piv[k]]; if (c === 0) continue;
    const R = e.M[k];
    for (let t = 0; t < U; t++) { let v = (res[t] - c * R[t]) % q; if (v < 0) v += q; res[t] = v; }
    for (let t = 0; t < prep.n; t++) w[t] = (w[t] + c * R[U + t]) % q;
  }
  for (let t = 0; t < U; t++) if (res[t] !== 0) return null;
  return w;
}
// positions fixees (mod 2 et mod 13) : renvoie tableau de longueur 97 de {w2,w13} ou null
function fixedInfo(prep, keyIdx) {
  const out = new Array(97).fill(null);
  for (let x = 0; x < 97; x++) {
    const w13 = fixedComb(prep, prep.e13, keyIdx(x)); if (!w13) continue;
    const w2 = fixedComb(prep, prep.e2, keyIdx(x)); if (!w2) continue;
    out[x] = { w2, w13 };
  }
  return out;
}
function crt(r2, r13) { for (let v = 0; v < 26; v++) if (v % 2 === r2 && v % 13 === r13) return v; return -1; }
// valeur d_x pour un second membre b
function dval(fx, b) {
  let s2 = 0, s13 = 0; for (let j = 0; j < b.length; j++) { s2 += fx.w2[j] * (b[j] & 1); s13 += fx.w13[j] * b[j]; }
  return crt(((s2 % 2) + 2) % 2, ((s13 % 13) + 13) % 13);
}
// clair a la position x depuis d (flux f) et chiffre ct
function plainAt(ct, x, d, f) {
  const A = ALPHS[FLUX[f][0]], sg = FLUX[f][1], ci = A.indexOf(ct[x]);
  const pi = sg === -1 ? (((ci - d) % 26) + 26) % 26 : (((d - ci) % 26) + 26) % 26;
  return A[pi];
}
// quadgrammes
let QG = null;
function quad() {
  if (QG) return QG;
  const L = fs.readFileSync(path.join(__dirname, '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split('\n');
  let tot = 0; const raw = [];
  for (const l of L) { const t = l.trim().split(/\s+/); if (t.length < 2 || t[0].length !== 4) continue; const c = +t[1]; tot += c; raw.push([t[0], c]); }
  const floor = Math.log10(0.01 / tot), T = new Float64Array(26 * 26 * 26 * 26).fill(floor);
  for (const [g, c] of raw) { let k = 0; for (const ch of g) k = k * 26 + (ch.charCodeAt(0) - 65); T[k] = Math.log10(c / tot); }
  QG = { T, floor, tot }; return QG;
}
function qscore(s4) { let k = 0; for (let i = 0; i < 4; i++) k = k * 26 + (s4.charCodeAt(i) - 65); return quad().T[k]; }
// fenetres de 4 positions fixees : renvoie {all:[starts], hors:[starts]}
function windows(fixed) {
  const all = [], hors = [];
  for (let s = 0; s + 3 < 97; s++) {
    if (!(fixed[s] && fixed[s + 1] && fixed[s + 2] && fixed[s + 3])) continue;
    all.push(s);
    if (!(KNOWN.has(s) || KNOWN.has(s + 1) || KNOWN.has(s + 2) || KNOWN.has(s + 3))) hors.push(s);
  }
  return { all, hors };
}
// periodes
function triplets() { const o = []; for (let a = 2; a <= 26; a++) for (let b = a + 1; b <= 26; b++) for (let c = b + 1; c <= 26; c++) o.push([a, b, c]); return o; }
function quads() { const o = []; for (let a = 2; a <= 16; a++) for (let b = a + 1; b <= 16; b++) for (let c = b + 1; c <= 16; c++) for (let d = c + 1; d <= 16; d++) o.push([a, b, c, d]); return o; }
function equivalent(ps) { for (let i = 0; i < ps.length; i++) for (let j = 0; j < ps.length; j++) if (i !== j && ps[j] % ps[i] === 0) return true; return false; }
function readTexts(file, n) { return fs.readFileSync(file, 'utf8').split('\n').filter(x => x).slice(0, n); }
module.exports = { J, ALPHS, FLUX, KNOWN, cribs, rhs, prepare, consistent, fixedInfo, dval, plainAt, quad, qscore, windows, triplets, quads, equivalent, readTexts, crt, LOG2, LOG13 };
