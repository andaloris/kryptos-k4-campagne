// W8-A : repartition des systemes A1 coherents par nombre d'equations (neff) pour K4 et les melanges (res/A1all_ct*_hits.tsv).
// Sortie : a1_bandes.txt.  Date : 14/12/2026.
'use strict';
const fs = require('fs'); const out = [];
const bands = [[0, 0], [1, 5], [6, 9], [10, 13], [14, 24]];
for (const sub of ['A1 N>AC stricte', 'A1 N>AC arc10', 'A1 AC>N stricte', 'A1 AC>N arc10']) {
  out.push('== ' + sub + ' (coherents distincts par bande de neff ; K4 | melanges moy [min-max])');
  for (const [a, b] of bands) {
    const v = []; for (let i = 0; i <= 20; i++) { let n = 0; for (const l of fs.readFileSync('res/A1all_ct' + i + '_hits.tsv', 'utf8').split('\n').filter(Boolean)) { const f = l.split('\t'); if (f[1] !== sub) continue; const ne = +f[5].slice(5); if (ne >= a && ne <= b) n++; } v.push(n); }
    const m = v.slice(1); out.push('  neff ' + a + '-' + b + ' : ' + v[0] + ' | ' + (m.reduce((x, y) => x + y, 0) / 20).toFixed(1) + ' [' + Math.min(...m) + '-' + Math.max(...m) + ']');
  }
}
fs.writeFileSync('a1_bandes.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
