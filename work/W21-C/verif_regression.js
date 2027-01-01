// W21-C verif_regression.js : regression (a) : tableaux EGAUX, 8 variantes representatives : compare les comptes de w21c.exe (set eq) a ceux de E53 (work/W15-V/k4_comptes.tsv, jeu 0).
// Usage : node verif_regression.js <prefixe>   Entrees : <prefixe>_pairs.tsv (texte, pa, pb, nb), ../W15-V/k4_comptes.tsv   Sortie : resume (lignes comparees, ecarts)
'use strict';
const fs = require('fs'), path = require('path'); const pre = process.argv[2];
const mine = new Map(); for (const l of fs.readFileSync(path.join(__dirname, pre + '_pairs.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean)) { const f = l.split('\t'); mine.set(f[0] + '|' + f[1] + '|' + f[2], +f[3]); }
const rows = fs.readFileSync(path.join(__dirname, '..', 'W15-V', 'k4_comptes.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')).filter(f => f[0] === '0');
const ids = ['K4'].concat(Array.from({ length: 20 }, (_, i) => 'M' + String(i + 1).padStart(2, '0')));
let cmp = 0, bad = 0, nonzero = 0, sumE = 0, sumM = 0; const ex = [];
for (const f of rows) { const p1 = +f[1], p2 = +f[2]; for (let t = 0; t < 21; t++) { const e = +f[4 + t]; const m = mine.get(ids[t] + '|' + p1 + '|' + p2) || 0; cmp++; sumE += e; sumM += m; if (e > 0) nonzero++; if (e !== m) { bad++; if (ex.length < 10) ex.push(ids[t] + ' (' + p1 + ',' + p2 + ') E53=' + e + ' moi=' + m); } } }
console.log('lignes E53 (jeu 0) : ' + rows.length + ' ; comparaisons (couple x texte) : ' + cmp + ' dont E53 non nul : ' + nonzero + ' ; somme E53 ' + sumE + ' ; somme moi ' + sumM + ' ; ECARTS : ' + bad + (ex.length ? ' ; exemples : ' + ex.join(' | ') : ''));
