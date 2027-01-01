'use strict';
// classes24.js (W24-B) : classes EQUIVALENTES de la partie 1. Pour une periode p de cle libre, deux flux t, t' donnent des cellules identiques (quel que soit le texte, tout type) si t - t' est p-periodique
//   (la difference est absorbee par la cle). Forme canonique : (t_{i+p} - t_i mod 26)_{i=0..96-p} sur les 97 termes. Flux : t = d*floor(i/q), d 1..25 (le signe s = -1 revient a d -> 26-d : 25 valeurs par q), q 1..26 : 650 flux.
// Sortie : par p, nombre de classes parmi les 650 flux de P1b, et parmi les 25 flux q = p (P1a) ; regle (q divise p) : (q, d) = (p, d*p/q).
// Usage : node classes24.js > classes24_out.txt
const m26 = (x) => ((x % 26) + 26) % 26;
console.log('p\tclasses P1b (sur 650 flux)\tclasses P1a (sur 25 flux)\tflux P1b dont la classe est celle de d*p... (q divise p ou q multiple de p : voir cles)');
let totB = 0;
for (let p = 1; p <= 12; p++) {
  const sB = new Set(), sA = new Set();
  for (let q = 1; q <= 26; q++) for (let d = 1; d <= 25; d++) { let key = ''; for (let i = 0; i + p <= 96; i++) key += String.fromCharCode(65 + m26(d * (Math.floor((i + p) / q) - Math.floor(i / q)))); sB.add(key); if (q === p) sA.add(key); }
  totB += sB.size; console.log([p, sB.size, sA.size].join('\t'));
}
console.log('total classes P1b (somme sur p 1..12) ' + totB + ' sur 650 x 12 = 7 800 couples (flux, p) ; P1a : 25 par p.');
