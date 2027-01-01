// work/W22-C/analyse_x10.js : W22-C. Role : regle 6, F1 : note de la cellule K4 rejouee a budget x 10 contre les 50
// meilleures fausses du regime delta +-1 rejouees au meme budget. Usage : node work/W22-C/analyse_x10.js > x10/bilan_x10.txt
'use strict';
const fs = require('fs'); const lit = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t'));
const k = lit('work/W22-C/x10/res_k4_RK_1.tsv')[0]; let F = [];
for (const g of ['GR_1', 'GR_-1', 'RK_1', 'RK_-1']) F = F.concat(lit('work/W22-C/x10/res_top50_' + g + '.tsv'));
const n = F.map(c => +c[10]).sort((a, b) => b - a);
console.log('K4 ' + k.slice(1, 6).join(' ') + ' budget 2 000 000 : note ' + k[10] + ' : ' + k[12]);
console.log('50 meilleures fausses delta +-1 a budget 2 000 000 : n=' + n.length + ' max ' + n[0] + ' mediane ' + n[Math.floor(n.length / 2)] + ' min ' + n[n.length - 1] + ' ; au niveau de K4 ou au-dessus : ' + n.filter(x => x >= +k[10]).length);
const top = F.sort((a, b) => +b[10] - +a[10])[0]; console.log('meilleure fausse x10 : ' + top.slice(0, 6).join(' ') + ' ' + top[10] + ' : ' + top[12]);
