// work/W22-C/top_x10.js : W22-C. Role : regle 6 du plan : extraire les 50 meilleures cellules fausses du regime delta +-1
// (fausses/res_GR_1, GR_-1, RK_1, RK_-1) pour les rejouer a budget x 10, une liste par groupe (famille, delta).
// Usage : node work/W22-C/top_x10.js     Sorties : work/W22-C/x10/top50_<groupe>.tsv (texte, flux, type, p, tableau, signe)
'use strict';
const fs = require('fs'); let all = [];
for (const g of ['GR_1', 'GR_-1', 'RK_1', 'RK_-1']) for (const l of fs.readFileSync('work/W22-C/fausses/res_' + g + '.tsv', 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const c = l.split('\t'); all.push({ g, c }); }
all.sort((a, b) => +b.c[10] - +a.c[10]); const top = all.slice(0, 50); const by = {};
for (const x of top) { by[x.g] = by[x.g] || 'texte\tflux\ttype\tp\ttableau\tsigne\n'; by[x.g] += x.c.slice(0, 6).join('\t') + '\n'; }
for (const g of Object.keys(by)) fs.writeFileSync('work/W22-C/x10/top50_' + g + '.tsv', by[g]);
console.log(Object.keys(by).map(g => g + ':' + (by[g].split('\n').length - 2)).join(' ') + ' ; 50e note ' + top[49].c[10]);
