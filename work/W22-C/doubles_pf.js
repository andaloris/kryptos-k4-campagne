// work/W22-C/doubles_pf.js : W22-C. Role : controle exact, independant de resout_pf.js : pour les 2 cellules Playfair de K4
// (E67, work/W20-V/p3_K4_liste.tsv), calcule D = C - k ou k - C (tableau std, mot de 8 lettres) et liste les digrammes de
// D (phase ph) formes de deux lettres identiques : une sortie Playfair n'en contient jamais (regles droite/bas/rectangle).
// Usage : node work/W22-C/doubles_pf.js > work/W22-C/pf/doubles_pf.txt
'use strict';
const C = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR', A = c => c.charCodeAt(0) - 65, L = x => String.fromCharCode(65 + ((x % 26) + 26) % 26);
for (const [mot, form, ph] of [['MULTIPEL', 'C-k', 1], ['SPHERIER', 'k-C', 0]]) {
  const D = [...C].map((c, i) => form === 'C-k' ? L(A(c) - A(mot[i % 8])) : L(A(mot[i % 8]) - A(c))).join(''); const dbl = [];
  for (let s = ph; s + 1 < 97; s += 2) if (D[s] === D[s + 1]) dbl.push(s + '-' + (s + 1) + ':' + D[s] + D[s + 1]);
  console.log(mot + ' ' + form + ' ph=' + ph + ' D=' + D + ' ; digrammes doubles (0-indexes) : ' + (dbl.join(' ') || 'aucun')); }
