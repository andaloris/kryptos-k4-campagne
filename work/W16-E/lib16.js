// W16-E lib16.js : fonctions de transposition (routes, palissade, rotations) COPIEES de work/W15-R/chiffreur15.js (reecrites a part du solveur) ; utilisees par scan16.js et chiffreur16.js.
'use strict';
module.exports = () => {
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

return { clairs, CPOS, STD, KRY, N, mod, rng, inv, routeSpirale, routeDiag, routeBoustroCol, rail, rotT, etage };
};
