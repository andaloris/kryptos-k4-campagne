// W18-C ana_c2.js : resume d'une passe C2 : <prefixe>_cells.tsv et <prefixe>_checks.tsv.
// Usage : node ana_c2.js <prefixe> [cote=clair|chiffre] [pmax=N]    Sorties (console) : par famille, par p ; K4 contre melanges par niveau de verifications.
'use strict';
const fs = require('fs'); const pre = process.argv[2]; let cote = null, pmax = 99; for (const a of process.argv.slice(3)) { if (a.startsWith('cote=')) cote = a.slice(5); if (a.startsWith('pmax=')) pmax = +a.slice(5); }
const rows = fs.readFileSync(pre + '_cells.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t'));
const fams = [...new Set(rows.map(r => r[0]))];
for (const f of fams) { console.log('== famille ' + f + (cote ? ' cote ' + cote : ''));
  const ps = [...new Set(rows.map(r => +r[1]))].sort((a, b) => a - b);
  for (const p of ps) { if (p > pmax) continue; const R = rows.filter(r => r[0] === f && +r[1] === p && (!cote || r[3] === cote)); const S = (i) => R.reduce((a, r) => a + +r[i], 0);
    const cells = S(5), tst = S(6), k4 = S(7), k4t = S(8); const moy = R.reduce((a, r) => a + +r[10], 0), mx = R.reduce((a, r) => a + +r[11], 0), mn = R.reduce((a, r) => a + +r[9], 0);
    console.log('p=' + p + '\tcellules ' + cells + '\ttestables ' + tst + '\tK4 coherent ' + k4 + '\tK4 coherent testable ' + k4t + '\tmelanges coherents (somme des cellules) moyenne/exemple ' + moy.toFixed(1) + ' (somme des min ' + mn + ', somme des max ' + mx + ')'); } }
// niveaux de verifications (tous p, toutes cellules de la famille ; le cote n est pas separe ici)
const H = fs.readFileSync(pre + '_checks.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t')); 
for (const f of fams) { console.log('-- verifications (cellules coherentes, tous p/tableaux/cotes/indexations) famille ' + f); const T = [...new Set(H.map(h => h[1]))]; const shuf = T.filter(t => t !== 'K4' && !/^C2/.test(t) || /^S\d|^M\d/.test(t));
  const g = (t, c) => (H.find(h => h[0] === f && h[1] === t && +h[2] === c) || [0, 0, 0, 0])[3] * 1;
  for (let c = 0; c < 26; c++) { const k4 = g(T.find(t => t === 'K4' || /^C2/.test(t)) || 'K4', c); const sh = shuf.map(t => g(t, c)); const sum = sh.reduce((a, b) => a + b, 0); if (!k4 && !sum) continue; console.log('v=' + c + '\tK4 ' + k4 + '\tmelanges min/moy/max ' + Math.min(...sh) + '/' + (sum / Math.max(1, sh.length)).toFixed(2) + '/' + Math.max(...sh)); } }
