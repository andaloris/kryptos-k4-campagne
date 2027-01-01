// W16-E chiffreur16.js : TEMOINS PLANTES a periodes 27-52 (familles ROUTE, RAIL, ROT). Programme SEPARE du solveur ; les fonctions de transposition viennent de lib16.js
//   (copie de work/W15-R/chiffreur15.js, ecrite a part du solveur et du generateur). Modele : C[T[i]] = S2(S1(P[i])), cles periodiques p1 (indice i) et p2 (indice T[i]).
// Usage : node chiffreur16.js   Entrees : lib16.js, work/W4-G/clairs.txt (via lib16). Sorties : temoins16_<fam>.txt (id TAB chiffre), temoins16_secrets.json (T complet, lu par verif16.js seul).
'use strict';
const L = require('./lib16.js')(); const fs = require('fs'); const { clairs, STD, KRY, N, mod, rng, inv, etage } = L;
const TEM = [
  ['XR1', 0, 'route', 'diagonales zigzag w=5', () => L.routeDiag(5, 0, true), false, 3, 40, 'std', 'V', 'V', 301],
  ['XR2', 1, 'route', 'diagonales zigzag w=5', () => L.routeDiag(5, 0, true), false, 40, 40, 'kry', 'B', 'V', 302],
  ['XR3', 2, 'route', 'spirale horaire vers exterieur w=12 coin 3', () => L.routeSpirale(12, 0, true, false, 3), false, 30, 45, 'std', 'V', 'B', 303],
  ['XL1', 3, 'rail', 'rail r=16 off=7 haut-bas', () => L.rail(16, 7, false), true, 2, 30, 'kry', 'V', 'V', 311],
  ['XL2', 4, 'rail', 'rail r=4 off=0 haut-bas', () => L.rail(4, 0, false), true, 41, 27, 'std', 'W', 'B', 312],
  ['XL3', 0, 'rail', 'rail r=30 off=17 haut-bas', () => L.rail(30, 17, false), false, 47, 35, 'std', 'V', 'V', 313],
  ['XL4', 1, 'rail', 'rail r=16 off=7 haut-bas', () => L.rail(16, 7, false), true, 35, 2, 'std', 'B', 'B', 314],
  ['XT1', 2, 'rot', 'rot2 w1=3 horaire w2=11 horaire', () => L.rotT([[3, true], [11, true]], 0), true, 2, 33, 'kry', 'B', 'V', 321],
  ['XT2', 3, 'rot', 'rot2 w1=14 horaire w2=7 horaire', () => L.rotT([[14, true], [7, true]], 0), false, 42, 42, 'std', 'V', 'W', 322],
  ['XT3', 4, 'rot', 'rot2 w1=20 horaire w2=11 horaire', () => L.rotT([[20, true], [11, true]], 0), false, 50, 52, 'kry', 'V', 'V', 323],
];
const out = { route: [], rail: [], rot: [] }, secs = [];
for (const [id, ci, fam, d, fT, inversion, p1, p2, alph, f1, f2, seed] of TEM) {
  const r = rng(seed); const al = alph === 'kry' ? KRY : STD; const P = clairs[ci].split('');
  const k1 = Array.from({ length: p1 }, () => Math.floor(r() * 26)), k2 = Array.from({ length: p2 }, () => Math.floor(r() * 26));
  let T = fT(); if (inversion) T = inv(T); if (new Set(T).size !== N) throw new Error('pas une permutation ' + id);
  const C = new Array(N); for (let i = 0; i < N; i++) { const s1 = etage(al, f1, P[i], k1[mod(i, p1)]); C[T[i]] = etage(al, f2, s1, k2[mod(T[i], p2)]); }
  out[fam].push(id + '\t' + C.join('')); secs.push({ id, fam, desc: d + (inversion ? ' inverse' : ''), T, clair: P.join(''), p1, p2, alph, f1, f2 });
}
for (const f of ['route', 'rail', 'rot']) fs.writeFileSync('temoins16_' + f + '.txt', out[f].join('\n') + '\n');
fs.writeFileSync('temoins16_secrets.json', JSON.stringify(secs, null, 1)); console.log(secs.length + ' temoins ecrits');
