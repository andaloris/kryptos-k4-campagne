// work/W23-V/compare_w23a_d.js : session principale, vague 23. Compare, pour K4, le lot D place c de W23-A (flux
// Gromark avant le masque, decalages 1 a 12 : work/W23-A/res/D1_tsv.txt) a mon recomptage (verif_x1f.js lot Dc, trois
// tranches de decalages : work/W23-V/x1f_k4_Dc_L1-4, L5-8, L9-12). Niveaux 1 et plus (au niveau 0 le sous-agent compte
// aussi les cellules sans equation). Donne aussi la repartition de mes cellules a 4 verifications ou plus.
// Usage : node work/W23-V/compare_w23a_d.js > work/W23-V/compare_w23a_d.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t'));
const M = new Map(); let cel = [];
for (const p of ['1-4', '5-8', '9-12']) { for (const f of lis('work/W23-V/x1f_k4_Dc_L' + p + '_cnt.tsv')) if (f[1] === 'K4') M.set(+f[2], (M.get(+f[2]) || 0) + (+f[3])); cel = cel.concat(lis('work/W23-V/x1f_k4_Dc_L' + p + '_cellules.tsv')); }
const A = new Map(); for (const f of lis('work/W23-A/res/D1_tsv.txt')) if (f[1] === 'c' && f[2] === 'K4') A.set(+f[3], +f[4]);
let same = 0, diff = 0; for (const v of new Set([...M.keys(), ...A.keys()])) { if (v === 0) continue; if (M.get(v) === A.get(v)) same++; else diff++; console.log('niveau ' + v + ' : ici ' + (M.get(v) || 0) + ', sous-agent ' + (A.get(v) || 0) + (M.get(v) === A.get(v) ? '' : '   ECART')); }
console.log('K4, lot D place c, decalages 1-12 : niveaux identiques ' + same + ', ecarts ' + diff + ' ; niveau 0 : ici ' + (M.get(0) || 0) + ' (cellules avec equation), sous-agent ' + A.get(0) + ' (toutes)');
const r = new Map(); for (const f of cel) if (+f[6] >= 4) { const k = 'tableau ' + f[1] + ' L=' + f[2] + ' s=' + f[3] + ' v=' + f[6]; r.set(k, (r.get(k) || 0) + 1); }
console.log('mes cellules de K4 a 4 verifications ou plus :'); for (const [k, n] of [...r.entries()].sort()) console.log('  ' + k + ' : ' + n);
