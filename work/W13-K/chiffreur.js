// W13-K chiffreur.js : fabrique les TEMOINS PLANTES (chiffres fictifs). Programme SEPARE du solveur (w13k.cs), ecrit sans le lire.
// Role    : chiffrer des clairs anglais de 97 lettres (work/W4-G/clairs.txt, ils portent EASTNORTHEAST en 21-33 et BERLINCLOCK en 63-73,
//           comptes a partir de 0) avec "cle, transposition, cle" : C[T[i]] = S2( S1( P[i] ) ), S1 cle periodique p1 indexee par i,
//           S2 cle periodique p2 indexee par T[i]. Chaque etage est Vigenere (C=P+K), Beaufort (C=K-P) ou Variant (C=P-K)
//           sur l'alphabet std ou KRYPTOS (indices dans l'alphabet), avec ses propres cles aleatoires.
// Usage   : node chiffreur.js
// Sorties : temoins.txt (id<TAB>chiffre : entree du solveur), temoins_secrets.json (parametres : lus seulement par verif.js).
// Conventions : T[i] = position DANS LE CHIFFRE de la lettre claire i. Colonnes de largeur w : le clair est ecrit en lignes de w,
//   les colonnes sont lues dans l'ordre ord[0], ord[1]... (haut vers bas si sens=0, bas vers haut si sens=1), la k-ieme lettre
//   lue va en position chiffree k ; "inverse" : T remplace par sa reciproque. Decimation : T[i] = (a*i+b) mod 97.
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const N = 97;
const clairs = fs.readFileSync(path.join(here, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === N);
const CPOS = [21,22,23,24,25,26,27,28,29,30,31,32,33,63,64,65,66,67,68,69,70,71,72,73], CTXT = 'EASTNORTHEAST' + 'BERLINCLOCK';
for (const c of clairs) for (let j = 0; j < 24; j++) if (c[CPOS[j]] !== CTXT[j]) throw new Error('clair sans mots connus');
const mod = (x, m) => ((x % m) + m) % m;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function colT(w, ord, dir) { const T = new Array(N).fill(-1); let k = 0; const nr = Math.ceil(N / w);
  for (const c of ord) { if (dir === 0) { for (let l = 0; l < nr; l++) { const p = l * w + c; if (p < N) T[p] = k++; } } else { for (let l = nr - 1; l >= 0; l--) { const p = l * w + c; if (p < N) T[p] = k++; } } }
  return T; }
function inv(T) { const U = new Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function buildT(s) { if (s.type === 'dec') return Array.from({ length: N }, (_, i) => (s.a * i + s.b) % N); let T = colT(s.w, s.ord, s.sens); return s.inv ? inv(T) : T; }
function descT(s) { if (s.type === 'dec') return 'decimation a=' + s.a + ' b=' + s.b; return 'colonnes w=' + s.w + ' ordre=' + s.ord.join('') + ' sens=' + s.sens + (s.inv ? ' inverse' : ' direct'); }
// un etage : forme 'V' C=P+K, 'B' C=K-P, 'W' C=P-K (indices dans l'alphabet al)
function etage(al, f, x, k) { const i = al.indexOf(x); const o = f === 'V' ? i + k : f === 'B' ? k - i : i - k; return al[mod(o, 26)]; }
const ID = Array.from({ length: 8 }, (_, i) => i);
// id, clair, T, p1, p2, alphabet, forme etage 1, forme etage 2, graine, [lettre connue fausse j]
const TEM = [
  ['TW01', 0, { type: 'col', w: 7, ord: [0,1,2,3,4,5,6], sens: 0, inv: false }, 5, 7, 'std', 'V', 'V', 101],
  ['TW02', 1, { type: 'col', w: 5, ord: [3,1,4,2,0], sens: 1, inv: true }, 8, 6, 'kry', 'B', 'V', 102],
  ['TW03', 2, { type: 'dec', a: 38, b: 11 }, 3, 9, 'std', 'V', 'B', 103],
  ['TW04', 3, { type: 'col', w: 3, ord: [1,2,0], sens: 0, inv: false }, 12, 10, 'kry', 'W', 'W', 104],
  ['TW05', 4, { type: 'dec', a: 1, b: 0 }, 7, 10, 'std', 'B', 'B', 105],
  ['TW06', 0, { type: 'dec', a: 59, b: 70 }, 13, 4, 'std', 'B', 'W', 106],
  ['TW07', 1, { type: 'col', w: 8, ord: [5,2,0,1,3,7,4,6], sens: 1, inv: true }, 2, 26, 'kry', 'V', 'V', 107],
  ['TW08', 2, { type: 'col', w: 6, ord: [4,2,0,5,1,3], sens: 0, inv: true }, 26, 2, 'std', 'W', 'B', 108],
  ['TW09', 3, { type: 'col', w: 4, ord: [2,0,3,1], sens: 0, inv: false }, 17, 16, 'std', 'V', 'V', 109],
  ['TW10', 4, { type: 'dec', a: 95, b: 3 }, 10, 11, 'kry', 'V', 'B', 110],
  ['TW11', 0, { type: 'col', w: 2, ord: [1,0], sens: 0, inv: false }, 14, 3, 'kry', 'B', 'B', 111],
  ['TW13', 2, { type: 'col', w: 5, ord: [2,0,4,1,3], sens: 0, inv: false }, 6, 5, 'kry', 'V', 'B', 113, undefined, 1],
  ['TW14', 3, { type: 'dec', a: 60, b: 5 }, 7, 4, 'std', 'W', 'V', 114, undefined, -1],
  ['TW12', 1, { type: 'col', w: 7, ord: [6,4,2,0,1,3,5], sens: 1, inv: true }, 4, 9, 'std', 'V', 'V', 112, 3] // lettre connue j=3 (T) fausse
];
const out = [], sec = [];
for (const t of TEM) {
  const [id, ci, Ts, p1, p2, alph, f1, f2, seed, fausse, shift] = t; const dl = shift || 0; const r = rng(seed); const al = alph === 'kry' ? KRY : STD;
  let P = clairs[ci].split('');
  const vrai = P.slice(); let fnote = '-';
  const k1 = Array.from({ length: p1 }, () => Math.floor(r() * 26)), k2 = Array.from({ length: p2 }, () => Math.floor(r() * 26));
  const T = buildT(Ts); const C = new Array(N);
  for (let i = 0; i < N; i++) { const s1 = etage(al, f1, P[i], k1[mod(i + (i >= 63 ? dl : 0), p1)]); C[T[i]] = etage(al, f2, s1, k2[mod(T[i] + (i >= 63 ? dl : 0), p2)]); }
  // lettre connue fausse : le clair CHIFFRE a cette position differe du mot connu (le solveur croit toujours le mot connu)
  if (fausse !== undefined) { P = vrai.slice(); const pos = CPOS[fausse]; const nv = STD[(STD.indexOf(P[pos]) + 7) % 26]; P[pos] = nv; fnote = 'j=' + fausse + ' ' + vrai[pos] + '->' + nv;
    for (let i = 0; i < N; i++) { const s1 = etage(al, f1, P[i], k1[mod(i + (i >= 63 ? dl : 0), p1)]); C[T[i]] = etage(al, f2, s1, k2[mod(T[i] + (i >= 63 ? dl : 0), p2)]); } }
  out.push(id + '\t' + C.join(''));
  sec.push({ id, clair: vrai.join(''), clairChiffre: P.join(''), T: descT(Ts), p1, p2, alph, f1, f2, k1, k2, fausse: fnote, decalage: dl });
}
fs.writeFileSync(path.join(here, 'temoins.txt'), out.join('\n') + '\n');
fs.writeFileSync(path.join(here, 'temoins_secrets.json'), JSON.stringify(sec, null, 1));
console.log(out.length + ' temoins ecrits');
