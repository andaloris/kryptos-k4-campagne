// W23-B chiffreur23.js : fabrique les TEMOINS PLANTES (chiffres fictifs) de Hill affine (2x2 et 3x3) + UNE transposition (route, rail, rotation de grille).
// Programme SEPARE du solveur h23.cs et du generateur gen23.cs (ne les lit pas). Les constructeurs de transpositions (lignes 14-40) sont recopies de
// work/W15-R/chiffreur15.js (eux-memes ecrits a part des generateurs) ; la partie Hill et le chiffrement sont ecrits ici.
// Note : les rotations SIMPLES de largeur 2 et 48 sont toutes dans W5-C (fichiers *_deja.txt) : les temoins de bord sont donc des rotations a deux etages dont un etage a pour largeur 2 ou 48.
// Usage   : node chiffreur23.js
// Entrees : ../W4-G/clairs.txt (clairs de 97 lettres portant EASTNORTHEAST en 21-33 et BERLINCLOCK en 63-73, comptes depuis 0).
// Sorties : temoins23_t2a.txt, temoins23_t2b.txt, temoins23_t3a.txt, temoins23_t3b.txt (id TAB chiffre : entrees du solveur), temoins23_secrets.json (lu seulement par verif23.js).
// Modeles : x = indices du clair dans l'alphabet pa ; blocs de m lettres commencant en position phase + m*j (lettres hors blocs complets inchangees) ; Hill y = A x + b mod 26,
//   lettre chiffree = alphabet ac[y]. T[i] = position DANS LE CHIFFRE de la lettre claire i.
//   t2a / t3a (T APRES Hill) : h = Hill(clair) puis C[T[i]] = ac[h_i] ; t2b / t3b (T AVANT Hill) : P'[T[i]] = P[i], puis Hill sur P' (repere du chiffre), C = ac[y].
const fs = require('fs'), path = require('path'); const here = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ'; const N = 97;
const clairs = fs.readFileSync(path.join(here, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === N);
const CPOS = [21,22,23,24,25,26,27,28,29,30,31,32,33,63,64,65,66,67,68,69,70,71,72,73], CTXT = 'EASTNORTHEAST' + 'BERLINCLOCK';
for (const c of clairs) for (let j = 0; j < 24; j++) if (c[CPOS[j]] !== CTXT[j]) throw new Error('clair sans mots connus');
const mod = (x, m) => ((x % m) + m) % m;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function inv(T) { const U = new Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
// grille h x w, cellule (r,c) -> indice de clair, ou -1 si vide
function grille(w, mask) { const h = Math.ceil(N / w), holes = h * w - N; const g = []; for (let r = 0; r < h; r++) { g.push([]); for (let c = 0; c < w; c++) { const k = r * w + c - (mask ? holes : 0); g[r].push(k >= 0 && k < N ? k : -1); } } return g; }
function lire(ordreCellules, g) { // ordreCellules : liste de [r,c] ; renvoie T[i] = rang de la cellule i
  const T = new Array(N).fill(-1); let k = 0; for (const [r, c] of ordreCellules) { const i = g[r][c]; if (i >= 0) T[i] = k++; } if (k !== N) throw new Error('route incomplete'); return T; }
// ---- routes (reecrites ici) ----
function routeSpirale(w, mask, horaire, vers_interieur, coin) { // coin 0 haut-gauche ; 3 bas-droite
  const g = grille(w, mask), h = g.length; let r0 = 0, r1 = h - 1, c0 = 0, c1 = w - 1; const out = [];
  // spirale horaire depuis le haut-gauche, puis transformation par symetrie selon le coin et le sens
  const seq = []; while (r0 <= r1 && c0 <= c1) { for (let c = c0; c <= c1; c++) seq.push([r0, c]); for (let r = r0 + 1; r <= r1; r++) seq.push([r, c1]); if (r0 < r1) for (let c = c1 - 1; c >= c0; c--) seq.push([r1, c]); if (c0 < c1) for (let r = r1 - 1; r > r0; r--) seq.push([r, c0]); r0++; r1--; c0++; c1--; }
  let s = seq.map(([r, c]) => [r, c]);
  if (coin & 1) s = s.map(([r, c]) => [h - 1 - r, c]); if (coin & 2) s = s.map(([r, c]) => [r, w - 1 - c]);
  if (!vers_interieur) s.reverse(); return lire(s, g);
}
function routeDiag(w, mask, zig) { const g = grille(w, mask), h = g.length; const s = []; for (let d = 0; d <= h + w - 2; d++) { const cells = []; for (let r = 0; r < h; r++) { const c = d - r; if (c >= 0 && c < w) cells.push([r, c]); } if (zig && d % 2 === 1) cells.reverse(); for (const x of cells) s.push(x); } return lire(s, g); }
function routeBoustroCol(w, mask) { const g = grille(w, mask), h = g.length; const s = []; for (let c = 0; c < w; c++) { const col = []; for (let r = 0; r < h; r++) col.push([r, c]); if (c % 2 === 1) col.reverse(); for (const x of col) s.push(x); } return lire(s, g); }
// ---- palissade ----
function rail(R, off, bas) { const cyc = 2 * (R - 1); const rails = []; for (let q = 0; q < R; q++) rails.push([]); for (let i = 0; i < N; i++) { const x = (i + off) % cyc; rails[x < R ? x : cyc - x].push(i); } if (bas) rails.reverse(); const T = new Array(N); let k = 0; for (const q of rails) for (const i of q) T[i] = k++; return T; }
// ---- rotations de grille ----
function tourne(listeOrdre, w, mask, horaire) { // listeOrdre : liste des indices (dans l'ordre d'ecriture) ; renvoie la liste relue apres un quart de tour
  const n = listeOrdre.length, h = Math.ceil(n / w), holes = h * w - n; const g = []; for (let r = 0; r < h; r++) { g.push([]); for (let c = 0; c < w; c++) { const k = r * w + c - (mask ? holes : 0); g[r].push(k >= 0 && k < n ? listeOrdre[k] : -1); } }
  const out = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const v = horaire ? g[h - 1 - j][i] : g[j][w - 1 - i]; if (v >= 0) out.push(v); } return out; }
function rotT(etapes, mask) { let L = Array.from({ length: N }, (_, i) => i); for (const [w, hor] of etapes) L = tourne(L, w, mask, hor); const T = new Array(N); L.forEach((i, j) => { T[i] = j; }); return T; }
function det(A, m) { if (m === 2) return mod(A[0][0] * A[1][1] - A[0][1] * A[1][0], 26);
  return mod(A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]), 26); }
function randA(R, m) { for (;;) { const A = Array.from({ length: m }, () => Array.from({ length: m }, () => Math.floor(R() * 26))); const d = det(A, m); if (d % 2 !== 0 && d % 13 !== 0) return A; } }
function hill(x, m, phase, A, b) { const y = x.slice();
  for (let s = phase; s + m <= N; s += m) for (let r = 0; r < m; r++) { let t = b[r]; for (let c = 0; c < m; c++) t += A[r][c] * x[s + c]; y[s + r] = mod(t, 26); }
  return y; }
const AL = { std: STD, kry: KRY };
// id, lot, clair, m, phase, pa, ac, description, fonction T, inversion, graine
const TEM = [
  ['W2A1', 't2a', 0, 2, 1, 'std', 'kry', 'route spirale horaire vers interieur w=10 coin 0', () => routeSpirale(10, 0, true, true, 0), false, 301],
  ['W2A2', 't2a', 1, 2, 0, 'kry', 'std', 'rail r=48 off=20 haut-bas', () => rail(48, 20, false), true, 302],
  ['W2A3', 't2a', 2, 2, 1, 'kry', 'kry', 'rot2 w1=2 horaire w2=5 anti masque 0', () => rotT([[2, true], [5, false]], 0), false, 303],
  ['W2A4', 't2a', 3, 2, 0, 'std', 'kry', 'rot2 w1=48 horaire w2=5 anti masque 0', () => rotT([[48, true], [5, false]], 0), false, 304],
  ['W2A5', 't2a', 4, 2, 1, 'std', 'std', 'rail r=5 off=3 bas-haut', () => rail(5, 3, true), false, 305],
  ['W2A6', 't2a', 0, 2, 0, 'kry', 'std', 'route diagonales zigzag w=7', () => routeDiag(7, 0, true), true, 306],
  ['W2A7', 't2a', 1, 2, 1, 'std', 'std', 'rot2 w1=13 anti w2=9 horaire masque 1', () => rotT([[13, false], [9, true]], 1), false, 307],
  ['W2B1', 't2b', 0, 2, 1, 'kry', 'std', 'route spirale horaire vers exterieur w=12 coin 3', () => routeSpirale(12, 0, true, false, 3), false, 311],
  ['W2B2', 't2b', 1, 2, 0, 'std', 'kry', 'rail r=48 off=20 haut-bas', () => rail(48, 20, false), false, 312],
  ['W2B3', 't2b', 2, 2, 1, 'std', 'std', 'rot2 w1=2 anti w2=5 anti masque 0', () => rotT([[2, false], [5, false]], 0), true, 313],
  ['W2B4', 't2b', 3, 2, 0, 'kry', 'kry', 'rot2 w1=11 horaire w2=48 horaire masque 0', () => rotT([[11, true], [48, true]], 0), false, 314],
  ['W2B5', 't2b', 4, 2, 1, 'kry', 'std', 'rail r=30 off=17 haut-bas', () => rail(30, 17, false), false, 315],
  ['W2B6', 't2b', 0, 2, 0, 'std', 'kry', 'route boustrophedon colonnes w=13', () => routeBoustroCol(13, 0), false, 316],
  ['W2B7', 't2b', 1, 2, 1, 'kry', 'kry', 'rot2 w1=30 horaire w2=20 anti masque 0', () => rotT([[30, true], [20, false]], 0), false, 317],
  ['W3A1', 't3a', 0, 3, 2, 'std', 'kry', 'route boustrophedon colonnes w=13', () => routeBoustroCol(13, 0), false, 321],
  ['W3A2', 't3a', 1, 3, 1, 'kry', 'std', 'rail r=20 off=7 bas-haut', () => rail(20, 7, true), false, 322],
  ['W3A3', 't3a', 2, 3, 0, 'std', 'std', 'rot2 w1=13 anti w2=9 horaire masque 1', () => rotT([[13, false], [9, true]], 1), true, 323],
  ['W3A4', 't3a', 3, 3, 1, 'kry', 'kry', 'rail r=48 off=5 haut-bas', () => rail(48, 5, false), false, 324],
  ['W3A5', 't3a', 4, 3, 2, 'std', 'kry', 'rot2 w1=2 horaire w2=9 horaire masque 0', () => rotT([[2, true], [9, true]], 0), false, 325],
  ['W3B1', 't3b', 0, 3, 2, 'kry', 'std', 'route spirale horaire vers interieur w=10 coin 0', () => routeSpirale(10, 0, true, true, 0), false, 331],
  ['W3B2', 't3b', 1, 3, 1, 'std', 'kry', 'rail r=12 off=0 bas-haut', () => rail(12, 0, true), true, 332],
  ['W3B3', 't3b', 2, 3, 0, 'kry', 'kry', 'rot2 w1=48 anti w2=11 horaire masque 0', () => rotT([[48, false], [11, true]], 0), false, 333],
  ['W3B4', 't3b', 3, 3, 1, 'std', 'std', 'rot2 w1=30 horaire w2=20 anti masque 0', () => rotT([[30, true], [20, false]], 0), false, 334],
  ['W3B5', 't3b', 4, 3, 2, 'kry', 'std', 'rail r=48 off=20 haut-bas', () => rail(48, 20, false), false, 335],
];
const out = { t2a: [], t2b: [], t3a: [], t3b: [] }, secs = [];
for (const [id, lot, ci, m, ph, pa, ac, d, fT, inversion, seed] of TEM) {
  const R = rng(seed); const A = randA(R, m), b = Array.from({ length: m }, () => Math.floor(R() * 26));
  let T = fT(); if (inversion) T = inv(T); if (new Set(T).size !== N) throw new Error('pas une permutation ' + id);
  const P = clairs[ci]; const x = Array.from(P, ch => AL[pa].indexOf(ch)); const C = new Array(N);
  if (lot.endsWith('a')) { const h = hill(x, m, ph, A, b); for (let i = 0; i < N; i++) C[T[i]] = AL[ac][h[i]]; }
  else { const xp = new Array(N); for (let i = 0; i < N; i++) xp[T[i]] = x[i]; const y = hill(xp, m, ph, A, b); for (let k = 0; k < N; k++) C[k] = AL[ac][y[k]]; }
  out[lot].push(id + '\t' + C.join(''));
  secs.push({ id, lot, m, ph, pa, ac, desc: d + (inversion ? ' inverse' : ''), T, clair: P, A, b });
}
for (const l of Object.keys(out)) fs.writeFileSync(path.join(here, 'temoins23_' + l + '.txt'), out[l].join('\n') + '\n');
fs.writeFileSync(path.join(here, 'temoins23_secrets.json'), JSON.stringify(secs, null, 1));
console.log(secs.length + ' temoins ecrits');
