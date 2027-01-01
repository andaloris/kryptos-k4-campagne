// W13-S forces.js : table des forces (jeu de base) de tous les jeux de periodes m=3 et m=4, classes equivalent / >=4 / <4.
// Ne touche pas K4 (ne depend que des positions). Ecrit forces_base.tsv et forces_resume.txt.
// Lancer : node forces.js
'use strict';
const L = require('./lib.js'), fs = require('fs');
const cr = L.cribs(L.J.sets[0]);
const rows = ['m\tperiodes\tclasse\trang2\trang13\tforce'];
const sum = {};
for (const [m, list] of [[3, L.triplets()], [4, L.quads()]]) {
  const c = { equivalent: 0, 'force>=4': 0, 'force<4': 0, 'force=0': 0 };
  for (const ps of list) {
    if (L.equivalent(ps)) { c.equivalent++; rows.push(m + '\t' + ps.join(',') + '\tEQUIV\t\t\t'); continue; }
    const P = L.prepare(ps, cr);
    const cl = P.force >= 4 ? 'force>=4' : (P.force > 0 ? 'force<4' : 'force=0');
    c[cl]++;
    rows.push(m + '\t' + ps.join(',') + '\t' + cl + '\t' + P.e2.rank + '\t' + P.e13.rank + '\t' + P.force.toFixed(3));
  }
  sum[m] = c; c.total = list.length;
}
fs.writeFileSync('forces_base.tsv', rows.join('\n') + '\n');
fs.writeFileSync('forces_resume.txt', JSON.stringify(sum, null, 1) + '\n');
console.log(JSON.stringify(sum));
