// gen_calib.js -- W20-A : fabrique des textes de CALIBRATION (ni K4 ni les melanges de W13-K) : 8 melanges du multiensemble de lettres de K4 (graine fixe),
// pour mesurer la vitesse du solveur et le taux de faux positifs par nombre de digrammes AVANT de toucher K4 et M01-M20.
// Usage : node gen_calib.js  -> ecrit calib_textes.txt (lignes "S01<TAB>texte97"). Entree : aucune (K4 code en dur). Sortie : calib_textes.txt
const fs = require('fs');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
let st = 20251218; function rnd() { st = (st * 1103515245 + 12345) & 0x7fffffff; return st / 0x80000000; }
const out = [];
for (let n = 1; n <= 8; n++) {
  const a = K4.split(''); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  out.push('S' + String(n).padStart(2, '0') + '\t' + a.join(''));
}
fs.writeFileSync('calib_textes.txt', out.join('\n') + '\n');
