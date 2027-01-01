// W6-F : definit les 27 jeux de lettres connues et les melanges de K4.
// Lit : rien.  Ecrit : jeux.json, melanges.txt (une ligne = un chiffre ; ligne 1 = K4, lignes 2.. = melanges).
// Lancer : node jeux.js
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const pairs = [];
for (const [p0, w] of [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']]) for (let j = 0; j < w.length; j++) pairs.push({ pos: p0 + j, p: w[j] });
if (pairs.length !== 24) throw new Error('24 couples attendus');
const sets = [];
sets.push({ id: 0, desc: 'base', remove: -1, delta: 0 });
for (let k = 0; k < 24; k++) sets.push({ id: 1 + k, desc: 'sans couple ' + k + ' (' + pairs[k].p + '@' + pairs[k].pos + ')', remove: k, delta: 0 });
sets.push({ id: 25, desc: 'bloc 2 indice -1 (lettre en trop dans la gravure)', remove: -1, delta: -1 });
sets.push({ id: 26, desc: 'bloc 2 indice +1 (lettre omise dans la gravure)', remove: -1, delta: 1 });
fs.writeFileSync(path.join(__dirname, 'jeux.json'), JSON.stringify({ K4, pairs, sets }, null, 1));
// melanges : xorshift32 a graine fixee
let s = 20261214;
function rnd(n) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; }
const lines = [K4];
for (let m = 0; m < 200; m++) {
  const a = K4.split('');
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  lines.push(a.join(''));
}
fs.writeFileSync(path.join(__dirname, 'melanges.txt'), lines.join('\n') + '\n');
console.log('jeux : ' + sets.length + ', melanges : ' + (lines.length - 1));
