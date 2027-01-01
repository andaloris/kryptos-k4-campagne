'use strict';
// regcmp_e50_28.js (W28-A) : regression melanges seulement de E50 lot 2 : compare res/reg_rk_j0_types.tsv (lot21.js, fenetres, jeu 0, texte 0 = copie de M01) aux colonnes cellules, testables, min/moy/max des melanges de work/W14-M/res/lot2_resume.tsv (28 lignes type x p).
// Usage : node regcmp_e50_28.js > res/regcmp_e50_28.txt
const fs = require('fs');
const o = fs.readFileSync('../W14-M/res/lot2_resume.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map((l) => l.split('\t'));
const n = fs.readFileSync('res/reg_rk_j0_types.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map((l) => l.split('\t'));
let bad = 0;
for (let i = 0; i < o.length; i++) { const a = o[i], b = n[i]; const A2 = [a[1], a[2], a[3], a[11], Math.round(+a[12]), a[13]].join('|'), B2 = [b[1], b[2], b[3], b[9], Math.round(+b[10]), b[11]].join('|'); if (A2 !== B2) { bad++; console.log('ECART', i, A2, B2); } }
console.log('E50 lot 2 (melanges W6-F = textes_nul) : lignes (type,p) comparees ' + o.length + ' ; ecarts sur cellules, testables, min/moy/max des melanges : ' + bad);
