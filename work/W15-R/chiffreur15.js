// W15-R chiffreur15.js : fabrique les TEMOINS PLANTES (chiffres fictifs) des trois familles ROUTE, RAIL, ROT. Programme SEPARE du solveur et du generateur
//           (ecrit sans les lire : routes, palissade et rotations reimplementees ici autrement).
// Role    : chiffrer des clairs anglais de 97 lettres (work/W4-G/clairs.txt : ils portent EASTNORTHEAST en 21-33 et BERLINCLOCK en 63-73, a partir de 0)
//           avec "cle, transposition, cle" : C[T[i]] = S2( S1( P[i] ) ), S1 cle periodique p1 indexee par i, S2 cle periodique p2 indexee par T[i].
//           Chaque etage est Vigenere (C=P+K), Beaufort (C=K-P) ou Variant (C=P-K) sur l'alphabet std ou KRYPTOS, avec ses propres cles aleatoires.
// Usage   : node chiffreur15.js
// Sorties : temoins_route.txt, temoins_rail.txt, temoins_rot.txt (id TAB chiffre : entrees du solveur), temoins15_secrets.json (parametres, T complet : lu seulement par verif15.js).
// Conventions : T[i] = position DANS LE CHIFFRE de la lettre claire i. Le clair est ecrit en lignes de largeur w (cases vides en fin de derniere
//   ligne, sauf mask=1 : en debut de premiere ligne) ; ROUTE : le chiffre se lit en suivant le parcours de la grille ; RAIL : le clair est ecrit en zigzag sur r rails,
//   decale de off, le chiffre est la lecture des rails ; ROT : la grille tourne d'un quart de tour (cw/ccw) et se relit par rangees (cases vides sautees).
//   "inverse" : T est remplace par sa reciproque.
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname;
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
function etage(al, f, x, k) { const i = al.indexOf(x); const o = f === 'V' ? i + k : f === 'B' ? k - i : i - k; return al[mod(o, 26)]; }
// id, clair, famille, description, fonction T, inverse, p1, p2, alphabet, f1, f2, graine
const TEM = [
  ['WR1', 0, 'route', 'spirale horaire vers interieur w=10 coin 0', () => routeSpirale(10, 0, true, true, 0), false, 5, 6, 'std', 'V', 'V', 201],
  ['WR2', 1, 'route', 'diagonales zigzag w=7', () => routeDiag(7, 0, true), true, 3, 9, 'kry', 'B', 'V', 202],
  ['WR3', 2, 'route', 'boustrophedon colonnes w=13', () => routeBoustroCol(13, 0), false, 8, 4, 'std', 'W', 'B', 203],
  ['WR4', 3, 'route', 'spirale horaire vers exterieur w=12 coin 3', () => routeSpirale(12, 0, true, false, 3), false, 26, 2, 'kry', 'V', 'V', 204],
  ['WL1', 4, 'rail', 'rail r=5 off=3 haut-bas', () => rail(5, 3, false), false, 4, 7, 'std', 'V', 'B', 211],
  ['WL2', 0, 'rail', 'rail r=12 off=0 bas-haut', () => rail(12, 0, true), true, 9, 3, 'kry', 'B', 'B', 212],
  ['WL3', 1, 'rail', 'rail r=30 off=17 haut-bas', () => rail(30, 17, false), false, 6, 6, 'std', 'W', 'V', 213],
  ['WL4', 2, 'rail', 'rail r=48 off=20 haut-bas', () => rail(48, 20, false), true, 2, 26, 'std', 'V', 'V', 214],
  ['WL5', 3, 'rail', 'rail r=20 off=7 bas-haut', () => rail(20, 7, true), false, 25, 26, 'kry', 'B', 'W', 215],
  ['WT1', 3, 'rot', 'rot1 w=11 horaire', () => rotT([[11, true]], 0), false, 7, 5, 'kry', 'V', 'V', 221],
  ['WT2', 4, 'rot', 'rot2 w1=20 horaire w2=11 horaire (type K3)', () => rotT([[20, true], [11, true]], 0), false, 6, 6, 'std', 'B', 'V', 222],
  ['WT3', 0, 'rot', 'rot2 w1=13 anti w2=9 horaire masque debut', () => rotT([[13, false], [9, true]], 1), true, 3, 8, 'std', 'V', 'W', 223],
  ['WT4', 1, 'rot', 'rot2 w1=30 horaire w2=20 anti', () => rotT([[30, true], [20, false]], 0), false, 26, 25, 'kry', 'W', 'W', 224],
];
const sec = {}, out = { route: [], rail: [], rot: [] }, secs = [];
for (const [id, ci, fam, d, fT, inversion, p1, p2, alph, f1, f2, seed] of TEM) {
  const r = rng(seed); const al = alph === 'kry' ? KRY : STD; const P = clairs[ci].split('');
  const k1 = Array.from({ length: p1 }, () => Math.floor(r() * 26)), k2 = Array.from({ length: p2 }, () => Math.floor(r() * 26));
  let T = fT(); if (inversion) T = inv(T); if (new Set(T).size !== N) throw new Error('pas une permutation ' + id);
  const C = new Array(N); for (let i = 0; i < N; i++) { const s1 = etage(al, f1, P[i], k1[mod(i, p1)]); C[T[i]] = etage(al, f2, s1, k2[mod(T[i], p2)]); }
  out[fam].push(id + '\t' + C.join(''));
  secs.push({ id, fam, desc: d + (inversion ? ' inverse' : ''), T, clair: P.join(''), p1, p2, alph, f1, f2, k1, k2 });
}
for (const f of ['route', 'rail', 'rot']) fs.writeFileSync(path.join(here, 'temoins_' + f + '.txt'), out[f].join('\n') + '\n');
fs.writeFileSync(path.join(here, 'temoins15_secrets.json'), JSON.stringify(secs, null, 1));
console.log(secs.length + ' temoins ecrits');
