// W15-H chiffreur.js : fabrique les TEMOINS PLANTES (chiffres fictifs). Programme SEPARE du solveur h15.cs (ne l'importe pas).
// Hypothese chiffree : Hill m x m affine (m = 2, 3) + un etage (cle de blocs periodique, cle par lettre, autocle par le chiffre,
//   masque libre, transposition de la famille W5-C avant ou apres Hill), avec les alphabets std ou KRYPTOS (clair pa, chiffre ca).
// Usage   : node chiffreur.js
// Entrees : ../W4-G/clairs.txt (clairs de 97 lettres portant EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73, comptes depuis 0).
// Sorties : temoins_<lot>.txt (id<TAB>chiffre), temoins_secrets.json (parametres et clair, lus seulement par verif.js).
// Conventions : bloc de m lettres commencant en position phase + m*j ; Hill : y = A x + b (x indices dans pa) ; lettre = ca[y].
//   Cle de blocs "apres" : y = A x + b + v[j mod P] ; "avant" : y = A (x + k[j mod P]) + b ; cle par lettre avant : x_i + key[i mod p].
//   Autocle : c_i = h_i - sg * c_{i-L} (i >= L), c_i = h_i + amorce_i sinon, ou h = sortie de Hill sur le clair ; indices dans ca.
//   Transposition : T[i] = position CHIFFREE de la lettre claire i (convention de work/W13-K/chiffreur.js, recopiee).
//   h4a : h = Hill(clair) puis C[T[i]] = ca[h_i] ; h4b : P'[T[i]] = P[i] puis Hill sur P' (repere du chiffre).
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ', AL = { std: STD, kry: KRY };
const N = 97;
const clairs = fs.readFileSync(path.join(here, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === N);
const CPOS = [21,22,23,24,25,26,27,28,29,30,31,32,33,63,64,65,66,67,68,69,70,71,72,73], CTXT = 'EASTNORTHEAST' + 'BERLINCLOCK';
for (const c of clairs) for (let j = 0; j < 24; j++) if (c[CPOS[j]] !== CTXT[j]) throw new Error('clair sans mots connus');
const mod = (x, m) => ((x % m) + m) % m;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// transpositions (recopie de work/W13-K/chiffreur.js)
function colT(w, ord, dir) { const T = new Array(N).fill(-1); let k = 0; const nr = Math.ceil(N / w);
  for (const c of ord) { if (dir === 0) { for (let l = 0; l < nr; l++) { const p = l * w + c; if (p < N) T[p] = k++; } } else { for (let l = nr - 1; l >= 0; l--) { const p = l * w + c; if (p < N) T[p] = k++; } } }
  return T; }
function invT(T) { const U = new Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function buildT(s) { if (s.type === 'dec') return Array.from({ length: N }, (_, i) => (s.a * i + s.b) % N); const T = colT(s.w, s.ord, s.sens); return s.inv ? invT(T) : T; }
function descT(s) { if (s.type === 'dec') return 'decimation a=' + s.a + ' b=' + s.b; return 'colonnes w=' + s.w + ' ordre=' + s.ord.join('') + ' sens=' + s.sens + (s.inv ? ' inverse' : ' direct'); }
function det(A, m) { if (m === 2) return mod(A[0][0] * A[1][1] - A[0][1] * A[1][0], 26);
  return mod(A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]), 26); }
function randA(R, m) { for (;;) { const A = Array.from({ length: m }, () => Array.from({ length: m }, () => Math.floor(R() * 26))); const d = det(A, m); if (d % 2 !== 0 && d % 13 !== 0) return A; } }
function randV(R, m) { return Array.from({ length: m }, () => Math.floor(R() * 26)); }
// Hill par blocs sur un vecteur de nombres x ; addBefore(j) et addAfter(j) : vecteurs ajoutes au bloc j (ou null)
function hill(x, m, phase, A, b, addBefore, addAfter) {
  const y = x.slice();
  for (let s = phase, j = 0; s + m <= N; s += m, j++) {
    const v = []; for (let c = 0; c < m; c++) v.push(x[s + c] + (addBefore ? addBefore(j, s, c) : 0));
    for (let r = 0; r < m; r++) { let t = b[r]; for (let c = 0; c < m; c++) t += A[r][c] * v[c]; if (addAfter) t += addAfter(j, s, r); y[s + r] = mod(t, 26); }
  }
  return y;
}
const idx = (al, ch) => al.indexOf(ch);
const out = {}; const secrets = {};
function add(lot, id, ci, par, text) { (out[lot] = out[lot] || []).push(id + '\t' + text); secrets[id] = { lot, plain: clairs[ci], params: par }; }
function perm26(R) { const a = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
let seed = 15000;
// ---- lot h1 : cle de blocs libre
function mkH1(id, ci, pa, ca, phase, P, mode, m) { // mode : 'apres' | 'avant' | 'lettre_apres'
  const R = rng(++seed); const A = randA(R, m), b = randV(R, m); const pl = clairs[ci]; const x = Array.from(pl, ch => idx(AL[pa], ch));
  const keys = Array.from({ length: Math.max(P, 1) }, () => randV(R, m)); const key = Array.from({ length: P }, () => Math.floor(R() * 26));
  let y;
  if (mode === 'apres') y = hill(x, m, phase, A, b, null, (j, s, r) => keys[j % P][r]);
  else if (mode === 'avant') y = hill(x, m, phase, A, b, (j, s, c) => keys[j % P][c], null);
  else y = hill(x, m, phase, A, b, null, (j, s, r) => key[(s + r) % P]); // cle par lettre de periode P apres Hill
  add('h1', id, ci, { pa, ca, phase, P, mode, A, b }, Array.from(y, v => AL[ca][v]).join(''));
}
mkH1('A1', 0, 'std', 'std', 0, 1, 'apres', 2);
mkH1('A2', 1, 'kry', 'std', 1, 3, 'apres', 2);
mkH1('A3', 2, 'std', 'kry', 0, 5, 'avant', 2);
mkH1('A4', 3, 'kry', 'kry', 1, 7, 'apres', 2);
mkH1('A5', 4, 'std', 'std', 0, 8, 'apres', 2);   // bord : peu de verifications
mkH1('A6', 0, 'kry', 'std', 1, 7, 'lettre_apres', 2); // cle par lettre de periode 7 apres Hill (periode 7 blocs)
mkH1('A7', 1, 'std', 'kry', 1, 4, 'avant', 2);
// ---- lot h1b : cle par lettre avant Hill
function mkH1b(id, ci, pa, ca, phase, p) {
  const R = rng(++seed); const m = 2; const A = randA(R, m), b = randV(R, m); const x = Array.from(clairs[ci], ch => idx(AL[pa], ch)); const key = Array.from({ length: p }, () => Math.floor(R() * 26));
  const y = hill(x, m, phase, A, b, (j, s, c) => key[(s + c) % p], null);
  add('h1b', id, ci, { pa, ca, phase, p, A, b }, Array.from(y, v => AL[ca][v]).join(''));
}
mkH1b('B1', 0, 'std', 'kry', 1, 9);
mkH1b('B2', 1, 'kry', 'kry', 0, 5);
mkH1b('B3', 2, 'std', 'std', 0, 13); // bord
mkH1b('B4', 3, 'kry', 'std', 1, 11);
// ---- lot h2p / h2c : masque libre
function mkMask(id, ci, side, al, phase) {
  const R = rng(++seed); const m = 2; const A = randA(R, m), b = randV(R, m); const pl = clairs[ci]; const perm = perm26(R);
  let text;
  if (side === 'p') { const tau = perm; const x = Array.from(pl, ch => tau[ch.charCodeAt(0) - 65]); const y = hill(x, m, phase, A, b, null, null); text = Array.from(y, v => AL[al][v]).join(''); add('h2p', id, ci, { side, ca: al, phase, A, b, tau }, text); }
  else { const sig = perm; const x = Array.from(pl, ch => idx(AL[al], ch)); const y = hill(x, m, phase, A, b, null, null); text = Array.from(y, v => String.fromCharCode(65 + sig[v])).join(''); add('h2c', id, ci, { side, pa: al, phase, A, b, sig }, text); }
}
mkMask('C1', 0, 'p', 'kry', 1); mkMask('C2', 1, 'p', 'std', 0); mkMask('C3', 2, 'p', 'std', 1);
mkMask('D1', 3, 'c', 'kry', 0); mkMask('D2', 4, 'c', 'std', 1); mkMask('D3', 0, 'c', 'std', 0);
// ---- lot h3 : autocle par le chiffre sur la sortie de Hill
function mkAC(id, ci, pa, ca, phase, L, sg, m, lot) {
  const R = rng(++seed); const A = randA(R, m), b = randV(R, m); const x = Array.from(clairs[ci], ch => idx(AL[pa], ch)); const h = hill(x, m, phase, A, b, null, null);
  const c = new Array(N); for (let i = 0; i < N; i++) c[i] = i < L ? mod(h[i] + Math.floor(R() * 26), 26) : mod(h[i] - sg * c[i - L], 26);
  add(lot, id, ci, { pa, ca, phase, L, sg, m, A, b }, Array.from(c, v => AL[ca][v]).join(''));
}
mkAC('E1', 0, 'std', 'std', 0, 7, -1, 2, 'h3'); mkAC('E2', 1, 'std', 'kry', 1, 20, 1, 2, 'h3'); mkAC('E3', 2, 'kry', 'std', 0, 45, -1, 2, 'h3');
mkAC('E4', 3, 'std', 'std', 1, 70, 1, 2, 'h3'); // bord
mkAC('E5', 4, 'kry', 'kry', 0, 1, -1, 2, 'h3');
// ---- lots h4a / h4b : transposition
function mkT(id, ci, pa, ca, phase, ts, order, m, lot) {
  const R = rng(++seed); const A = randA(R, m), b = randV(R, m); const T = buildT(ts); const x = Array.from(clairs[ci], ch => idx(AL[pa], ch)); const c = new Array(N);
  if (order === 'a') { const h = hill(x, m, phase, A, b, null, null); for (let i = 0; i < N; i++) c[T[i]] = h[i]; }
  else { const xp = new Array(N); for (let i = 0; i < N; i++) xp[T[i]] = x[i]; const y = hill(xp, m, phase, A, b, null, null); for (let i = 0; i < N; i++) c[i] = y[i]; }
  add(lot, id, ci, { pa, ca, phase, order, m, T: descT(ts), A, b }, Array.from(c, v => AL[ca][v]).join(''));
}
mkT('F1', 0, 'std', 'std', 0, { type: 'dec', a: 11, b: 5 }, 'a', 2, 'h4a');
mkT('F2', 1, 'kry', 'std', 1, { type: 'col', w: 5, ord: [3,1,4,2,0], sens: 1, inv: true }, 'a', 2, 'h4a');
mkT('F3', 2, 'std', 'kry', 0, { type: 'col', w: 8, ord: [5,2,0,1,3,7,4,6], sens: 0, inv: false }, 'a', 2, 'h4a');
mkT('F4', 3, 'kry', 'kry', 1, { type: 'dec', a: 1, b: 0 }, 'a', 2, 'h4a'); // bord : identite = Hill seul
mkT('G1', 0, 'std', 'kry', 0, { type: 'col', w: 8, ord: [6,0,3,1,7,2,5,4], sens: 1, inv: false }, 'b', 2, 'h4b');
mkT('G2', 1, 'kry', 'kry', 1, { type: 'dec', a: 38, b: 70 }, 'b', 2, 'h4b');
mkT('G3', 2, 'std', 'std', 0, { type: 'col', w: 3, ord: [1,2,0], sens: 0, inv: true }, 'b', 2, 'h4b');
mkT('G4', 3, 'kry', 'std', 1, { type: 'dec', a: 96, b: 0 }, 'b', 2, 'h4b'); // bord : renversement
// ---- H5 : m = 3
mkAC('H1', 0, 'std', 'std', 1, 9, -1, 3, 'h5a'); mkAC('H2', 1, 'kry', 'std', 2, 25, 1, 3, 'h5a'); mkAC('H3', 2, 'std', 'kry', 0, 14, -1, 3, 'h5a');
mkAC('H4', 3, 'std', 'std', 0, 55, 1, 3, 'h5a'); // bord
mkT('J1', 0, 'std', 'std', 2, { type: 'dec', a: 11, b: 5 }, 'a', 3, 'h5ta');
mkT('J2', 1, 'kry', 'std', 1, { type: 'col', w: 6, ord: [4,2,0,5,1,3], sens: 0, inv: true }, 'a', 3, 'h5ta');
mkT('J3', 2, 'std', 'kry', 0, { type: 'dec', a: 59, b: 70 }, 'a', 3, 'h5ta');
mkT('K1', 0, 'std', 'std', 1, { type: 'col', w: 5, ord: [3,1,4,2,0], sens: 0, inv: false }, 'b', 3, 'h5tb');
mkT('K2', 1, 'kry', 'kry', 2, { type: 'dec', a: 38, b: 11 }, 'b', 3, 'h5tb');
mkT('K3', 2, 'std', 'std', 0, { type: 'col', w: 7, ord: [0,1,2,3,4,5,6], sens: 1, inv: true }, 'b', 3, 'h5tb');
for (const lot of Object.keys(out)) fs.writeFileSync(path.join(here, 'temoins_' + lot + '.txt'), out[lot].join('\n') + '\n');
fs.writeFileSync(path.join(here, 'temoins_secrets.json'), JSON.stringify(secrets));
console.log(Object.keys(out).map(l => l + ':' + out[l].length).join(' '));
