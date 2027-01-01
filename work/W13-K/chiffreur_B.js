// W13-K chiffreur_B.js : TEMOINS PLANTES du lot B (deux tableaux differents). Programme SEPARE de w13kb.cs, ecrit sans le lire.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt avec C[T[i]] = S2( S1( P[i] ) ) ; S1 sur le tableau A1 avec la cle k1 (periode p1,
//           indexee par i), S2 sur le tableau A2 (l'autre) avec la cle k2 (periode p2, indexee par T[i]). Chaque etage est Vigenere (V :
//           sortie = entree + cle), Beaufort (B : cle - entree) ou Variant (W : entree - cle), les indices etant ceux de CHAQUE tableau.
//           Entre les deux etages la lettre est conservee (rang relu dans le tableau suivant).
// Usage   : node chiffreur_B.js        Sorties : temoinsB.txt (id<TAB>chiffre), temoinsB_secrets.json
'use strict';
const fs = require('fs'), path = require('path'); const here = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ'; const N = 97;
const clairs = fs.readFileSync(path.join(here, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === N);
const mod = (x, m) => ((x % m) + m) % m;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function colT(w, ord, dir) { const T = new Array(N).fill(-1); let k = 0; const nr = Math.ceil(N / w);
  for (const c of ord) { if (dir === 0) { for (let l = 0; l < nr; l++) { const p = l * w + c; if (p < N) T[p] = k++; } } else { for (let l = nr - 1; l >= 0; l--) { const p = l * w + c; if (p < N) T[p] = k++; } } } return T; }
function inv(T) { const U = new Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function buildT(s) { if (s.type === 'dec') return Array.from({ length: N }, (_, i) => (s.a * i + s.b) % N); let T = colT(s.w, s.ord, s.sens); return s.inv ? inv(T) : T; }
function descT(s) { if (s.type === 'dec') return 'decimation a=' + s.a + ' b=' + s.b; return 'colonnes w=' + s.w + ' ordre=' + s.ord.join('') + ' sens=' + s.sens + (s.inv ? ' inverse' : ' direct'); }
function etage(al, f, x, k) { const i = al.indexOf(x); const o = f === 'V' ? i + k : f === 'B' ? k - i : i - k; return al[mod(o, 26)]; }
const TEM = [
  ['TB01', 0, { type: 'col', w: 7, ord: [0,1,2,3,4,5,6], sens: 0, inv: false }, 3, 5, 'sk', 'V', 'V', 201],
  ['TB02', 1, { type: 'dec', a: 38, b: 11 }, 4, 3, 'ks', 'B', 'V', 202],
  ['TB03', 2, { type: 'col', w: 5, ord: [3,1,4,2,0], sens: 1, inv: true }, 5, 6, 'sk', 'V', 'B', 203],
  ['TB04', 3, { type: 'dec', a: 1, b: 0 }, 6, 4, 'ks', 'B', 'B', 204],
  ['TB05', 4, { type: 'col', w: 3, ord: [1,2,0], sens: 0, inv: false }, 7, 5, 'sk', 'W', 'V', 205],
  ['TB06', 0, { type: 'dec', a: 59, b: 70 }, 2, 9, 'ks', 'V', 'W', 206],
  ['TB07', 1, { type: 'col', w: 8, ord: [5,2,0,1,3,7,4,6], sens: 1, inv: true }, 8, 3, 'sk', 'B', 'W', 207],
  ['TB08', 2, { type: 'col', w: 6, ord: [4,2,0,5,1,3], sens: 0, inv: true }, 5, 8, 'ks', 'W', 'B', 208],
  ['TB09', 3, { type: 'col', w: 4, ord: [2,0,3,1], sens: 0, inv: false }, 12, 11, 'sk', 'V', 'V', 209],
  ['TB10', 4, { type: 'col', w: 7, ord: [3,5,1,0,6,2,4], sens: 0, inv: false }, 9, 8, 'ks', 'V', 'W', 210],
  ['TB11', 0, { type: 'dec', a: 19, b: 40 }, 10, 7, 'sk', 'B', 'B', 211]
];
const out = [], sec = [];
for (const [id, ci, Ts, p1, p2, ord, f1, f2, seed] of TEM) {
  const r = rng(seed); const A1 = ord === 'sk' ? STD : KRY, A2 = ord === 'sk' ? KRY : STD; const P = clairs[ci];
  const k1 = Array.from({ length: p1 }, () => Math.floor(r() * 26)), k2 = Array.from({ length: p2 }, () => Math.floor(r() * 26));
  const T = buildT(Ts); const C = new Array(N);
  for (let i = 0; i < N; i++) { const s1 = etage(A1, f1, P[i], k1[i % p1]); C[T[i]] = etage(A2, f2, s1, k2[T[i] % p2]); }
  out.push(id + '\t' + C.join('')); sec.push({ id, clair: P, T: descT(Ts), p1, p2, ord, f1, f2, k1, k2 });
}
fs.writeFileSync(path.join(here, 'temoinsB.txt'), out.join('\n') + '\n'); fs.writeFileSync(path.join(here, 'temoinsB_secrets.json'), JSON.stringify(sec, null, 1));
console.log(out.length + ' temoins B ecrits');
