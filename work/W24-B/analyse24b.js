'use strict';
// analyse24b.js (W24-B) : depouille res/P2a_comptes.tsv et res/P2b_comptes.tsv (+ regression res/reg_P2a_comptes.tsv) : par lot et par jeu, comptes de systemes coherents par niveau de verifications, K4 contre melanges.
// Usage : node analyse24b.js > analyse24b_out.txt
const fs = require('fs');
for (const lot of ['P2a', 'P2b']) {
  const rows = fs.readFileSync('res/' + lot + '_comptes.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split('\t'));
  const sys = +fs.readFileSync('res/' + lot + '_systemes.tsv', 'utf8').split(/\r?\n/)[1].split('\t')[3];
  console.log('== lot ' + lot + ' : systemes par texte et par jeu ' + sys);
  // jeu 0 : par niveau, K4 et min/moy/max des melanges
  const lv = new Map(); for (const [, j, t, k, c] of rows) { if (+j !== 0) continue; const key = +k; if (!lv.has(key)) lv.set(key, new Array(21).fill(0)); lv.get(key)[+t] += +c; }
  console.log('jeu 0 : verifs | K4 | melanges min-moy-max');
  for (const k of [...lv.keys()].sort((a, b) => a - b)) { const a = lv.get(k), m = a.slice(1); console.log('  v' + k + ' | ' + a[0] + ' | ' + Math.min(...m) + '-' + (m.reduce((x, y) => x + y, 0) / 20).toFixed(1) + '-' + Math.max(...m)); }
  // tous jeux : maximum de verifs de K4 ; niveaux >= 6
  let mx = 0, mxm = 0, a6 = 0; const k6 = [];
  for (const [, j, t, k, c] of rows) { if (+t === 0) { mx = Math.max(mx, +k); if (+k >= 6) k6.push('jeu ' + j + ' v' + k + ' : ' + c); } else mxm = Math.max(mxm, +k); }
  console.log('K4 : niveau maximum atteint (25 jeux) ' + mx + ' ; melanges : ' + mxm + ' ; K4 a >= 6 : ' + (k6.length ? k6.join(' ; ') : 'aucun'));
  const nTot = new Array(21).fill(0), n4 = new Array(21).fill(0); for (const [, j, t, k, c] of rows) { if (+j !== 0) continue; nTot[+t] += +c; if (+k >= 4) n4[+t] += +c; }
  console.log('jeu 0, systemes coherents toutes verifs : K4 ' + nTot[0] + ', melanges ' + Math.min(...nTot.slice(1)) + '-' + (nTot.slice(1).reduce((x, y) => x + y, 0) / 20).toFixed(1) + '-' + Math.max(...nTot.slice(1)) + ' ; a >= 4 verifs : K4 ' + n4[0] + ', melanges ' + Math.min(...n4.slice(1)) + '-' + Math.max(...n4.slice(1)));
}
