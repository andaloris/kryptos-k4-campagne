// work/W23-V/w23c_etalon_flux.js : session principale, vague 23. Lit les comptes du lot C4 de W23-C (fenetre + pas
// progressif + deux cles libres) restreints a chacun des 4 flux, sur K4 et 400 permutations de ses lettres
// (work/W23-V/w23c_etalon_dv<k>_C4_cnt.tsv, produits par verif_w23c.js avec W23C_DV=k), et donne par flux et par
// niveau le compte de K4, la mediane et le maximum des permutations, et le nombre de permutations qui atteignent K4.
// Usage : node work/W23-V/w23c_etalon_flux.js > work/W23-V/w23c_etalon_flux.txt
'use strict';
const fs = require('fs'), NOM = ['std c-p', 'std c+p', 'KRYPTOS c-p', 'KRYPTOS c+p'];
for (let k = 0; k < 4; k++) { const L = fs.readFileSync('work/W23-V/w23c_etalon_dv' + k + '_C4_cnt.tsv', 'utf8').split(/\r?\n/).slice(1).filter(x => x).map(l => l.split('\t').map(Number));
  for (const v of [2, 3, 4]) { const m = new Map(); for (const [t, vv, n] of L) if (vv === v) m.set(t, n); const k4 = m.get(0) || 0, a = []; for (let t = 1; t <= 400; t++) a.push(m.get(t) || 0); a.sort((x, y) => x - y);
    console.log('flux ' + NOM[k] + ', niveau ' + v + ' : K4 ' + k4 + ' ; permutations mediane ' + a[200] + ', maximum ' + a[399] + ' ; atteignent K4 : ' + a.filter(x => x >= k4).length + ' sur 400'); } }
