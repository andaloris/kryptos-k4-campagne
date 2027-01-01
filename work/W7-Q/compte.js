// W7-Q : compte les amorces de H2 (Gromark generalisee) selon la portee de W1-B : b = 2..26, L >= 2, b^L <= cap.
// Lit : rien.  Ecrit : stdout seulement (nombre d'amorces par base et total).
// Lancer : node compte.js [cap=4e6]
'use strict';
const cap = Number(process.argv[2] || 4e6);
let tot = 0;
const rows = [];
for (let b = 2; b <= 26; b++) {
  let n = 0, Lmax = 0;
  for (let L = 2; Math.pow(b, L) <= cap; L++) { n += Math.pow(b, L); Lmax = L; }
  rows.push('b=' + b + ' Lmax=' + Lmax + ' amorces=' + n);
  tot += n;
}
console.log(rows.join('\n'));
console.log('total amorces (une regle) = ' + tot + ' ; x2 regles = ' + 2 * tot + ' ; x2 regles x4 alphabets = ' + 8 * tot);
