// work/W23-V/analyse_d1c.js : session principale, vague 23. Lecture des fichiers du sous-agent W23-A pour arbitrer sa
// curiosite « lot D (Gromark), place c » : (1) repartition des cellules de K4 a 4 verifications ou plus par decalage,
// signe et tableau (work/W23-A/res/D1_k4.tsv) ; (2) place de K4 dans ses deux calibrages (CAL_D1c_comptes.txt : 100
// permutations de K4 ; CAL2_D1c_comptes.txt : 100 textes qui gardent les lettres chiffrees aux positions des cribs) :
// colonnes = texte, cellules a 4 ou plus, cellules a 3, cellules a 5.
// Usage : node work/W23-V/analyse_d1c.js > work/W23-V/analyse_d1c.txt
'use strict';
const fs = require('fs'), L = fs.readFileSync('work/W23-A/res/D1_k4.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
console.log('en-tete de D1_k4.tsv : ' + L[0].join(' | '));
const m = new Map(); for (const f of L.slice(1)) { if (f[0] !== 'c' && f[6] !== 'c') continue; const v = +f[7]; if (!(v >= 4)) continue; const k = 'tableau ' + f[2] + ' L=' + f[3] + ' s=' + f[4] + ' e=' + f[5] + ' v=' + v; m.set(k, (m.get(k) || 0) + 1); }
console.log('K4, place c, cellules a 4 verifications ou plus, par (tableau, L, s, e, v) :'); for (const [k, n] of [...m.entries()].sort()) console.log('  ' + k + ' : ' + n);
for (const [nom, f] of [['calibrage 1 (permutations de K4)', 'CAL_D1c_comptes.txt'], ['calibrage 2 (lettres chiffrees des cribs gardees)', 'CAL2_D1c_comptes.txt']]) {
  const R = fs.readFileSync('work/W23-A/res/' + f, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim().split(/\s+/)), k4 = R.find(r => r[0] === 'K4'), nul = R.filter(r => r[0] !== 'K4');
  for (const [col, lab] of [[1, '4 ou plus'], [2, 'exactement 3'], [3, 'exactement 5']]) { const a = nul.map(r => +r[col]).sort((x, y) => x - y);
    console.log(nom + ', cellules a ' + lab + ' : K4 ' + k4[col] + ' ; ' + a.length + ' textes nuls : minimum ' + a[0] + ', mediane ' + a[Math.floor(a.length / 2)] + ', maximum ' + a[a.length - 1] + ' ; atteignent K4 : ' + a.filter(x => x >= +k4[col]).length); } }
