// work/W21-V/d1_temoins.js : session principale, vague 21. TEMOINS PLANTES pour l'hypothese « lettre perdue ou ajoutee
// dans la gravure » (classe D1), modele E57 (deux cles periodiques libres + un flux), ecrits a part des verificateurs.
// Role    : delta = +1 : clair de 98 lettres (un clair de work/W4-G/clairs.txt ou l'on insere une lettre en position 50 :
//           EASTNORTHEAST reste en 21-33, BERLINCLOCK passe en 64-74), chiffre a l'indice vrai x, puis la lettre chiffree
//           de la position g (34..62) est RETIREE : texte grave de 97 lettres, BERLINCLOCK en 63-73.
//           delta = -1 : clair de 96 lettres (une lettre retiree en position 50 : BERLINCLOCK en 62-72), chiffre, puis une
//           lettre au hasard est INSEREE en position g : texte grave de 97 lettres, BERLINCLOCK en 63-73.
//           Chiffrement : rang(C[x]) = e*rang(P[x]) + k1[x mod p1] + k2[x mod p2] + s[x] dans le tableau (std ou KRYPTOS),
//           e = +1 (forme c-p) ou -1 (forme c+p) ; s[x] = d*floor(x/q) (A3) ou sg*g[x] (A4, flux Gromark : amorce, regle
//           1 : k[n] = k[n-L]+k[n-L+1] ; regle 2 : k[n] = k[n-1]+k[n-L], mod 10).
// Usage   : node work/W21-V/d1_temoins.js
// Sorties : work/W21-V/d1_temoins_p1.txt (delta +1), d1_temoins_m1.txt (delta -1) (id<TAB>texte grave),
//           d1_temoins_secrets.json.
'use strict';
const fs = require('fs');
const AL = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', kry: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const m = x => ((x % 26) + 26) % 26;
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; }; }
function gromark(amorce, regle, n) { const L = amorce.length, k = Array.from(amorce, Number); for (let i = L; i < n; i++) k.push((regle === 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % 10); return k; }
function fabrique(t) {
  const al = AL[t.tab], r = rng(t.graine), src = clairs[t.clair];
  const P = t.delta === 1 ? src.slice(0, 50) + 'X' + src.slice(50) : src.slice(0, 50) + src.slice(51);
  const k1 = Array.from({ length: t.p1 }, () => Math.floor(r() * 26)), k2 = Array.from({ length: t.p2 }, () => Math.floor(r() * 26));
  const g = t.lot === 'A4' ? gromark(t.amorce, t.regle, P.length) : null;
  let C = '';
  for (let x = 0; x < P.length; x++) { const s = t.lot === 'A3' ? t.d * Math.floor(x / t.q) : t.sg * g[x];
    C += al[m((t.forme === 'c-p' ? 1 : -1) * al.indexOf(P[x]) + k1[x % t.p1] + k2[x % t.p2] + s)]; }
  const grave = t.delta === 1 ? C.slice(0, t.g) + C.slice(t.g + 1) : C.slice(0, t.g) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(r() * 26)] + C.slice(t.g);
  if (grave.length !== 97) throw new Error('longueur');
  return grave;
}
const T = [
  { id: 'D1P01', delta: 1, lot: 'A3', tab: 'std', forme: 'c-p', p1: 5, p2: 7, d: 7, q: 7, g: 34, clair: 0, graine: 31 },
  { id: 'D1P02', delta: 1, lot: 'A4', tab: 'kry', forme: 'c+p', p1: 4, p2: 9, amorce: '40713', regle: 2, sg: -1, g: 62, clair: 1, graine: 32 },
  { id: 'D1P03', delta: 1, lot: 'A4', tab: 'std', forme: 'c-p', p1: 3, p2: 10, amorce: '86', regle: 1, sg: 1, g: 47, clair: 2, graine: 33 },
  { id: 'D1M01', delta: -1, lot: 'A3', tab: 'kry', forme: 'c+p', p1: 6, p2: 5, d: 19, q: 6, g: 62, clair: 3, graine: 34 },
  { id: 'D1M02', delta: -1, lot: 'A4', tab: 'std', forme: 'c-p', p1: 7, p2: 4, amorce: '9052', regle: 1, sg: 1, g: 34, clair: 4, graine: 35 },
  { id: 'D1M03', delta: -1, lot: 'A3', tab: 'std', forme: 'c-p', p1: 4, p2: 11, d: 3, q: 11, g: 55, clair: 0, graine: 36 },
];
const sortie = { 1: [], '-1': [] };
for (const t of T) sortie[t.delta].push(t.id + '\t' + fabrique(t));
fs.writeFileSync('work/W21-V/d1_temoins_p1.txt', sortie[1].join('\n') + '\n');
fs.writeFileSync('work/W21-V/d1_temoins_m1.txt', sortie['-1'].join('\n') + '\n');
fs.writeFileSync('work/W21-V/d1_temoins_secrets.json', JSON.stringify(T, null, 1));
console.log(T.length + ' temoins ecrits');
