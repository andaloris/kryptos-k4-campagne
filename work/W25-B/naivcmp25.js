// W25-B naivcmp25.js : compare la sortie du denombrement naif (naif25p2.js) a la sortie du solveur w25b.exe (W24_LISTALL=1 : <prefixe>_k4_v4.tsv), apres filtrage du solveur aux textes de la comparaison
//   et aux lags du sous-ensemble LAGS de naif25p2.js, et aux fenetres RK < limR, flux GR < limG ; suffixe @g retire.
// Usage : node work/W25-B/naivcmp25.js <naif.tsv> <prefixe solveur> <limR> <limG> <textes (ids separes par des virgules)>
'use strict';
const fs = require('fs'); const [naifF, pre, limR, limG, ids] = process.argv.slice(2); const LAGS = new Set([1, 2, 3, 5, 8, 10, 11, 15, 20, 30, 33, 34, 35, 40, 41, 45, 60, 64, 65, 66, 67, 69, 70, 75]);
const gr = fs.readFileSync('work/W24-A/gr_flux.txt', 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')[0]).slice(0, +limG); const grOk = new Set(gr); const idset = new Set(ids.split(','));
const naif = fs.readFileSync(naifF, 'utf8').split(/\r?\n/).filter(Boolean);
const sol = fs.readFileSync(pre + '_k4_v4.tsv', 'utf8').split(/\r?\n/).filter(l => l && l[0] !== '#').map(l => l.split('\t')).filter(f => idset.has(f[0])).filter(f => {
  const names = f[5].replace(/@g\d+$/, '').split('|'); return names.every(n => { let m; if ((m = /^AC(\d+)[+-]$/.exec(n))) return LAGS.has(+m[1]); if ((m = /^RK(\d+)[+-]$/.exec(n))) return +m[1] < +limR; return grOk.has(n.slice(0, -1)); }); })
  .map(f => f[0] + '\t' + f[1] + '\t' + f[2].slice(2) + '\t' + (+f[3].slice(2)) + '\t' + f[5].replace(/@g\d+$/, '').split('|').sort().join('|')).sort();
const A = naif.slice().sort(), B = sol; let i = 0, j = 0, onlyN = 0, onlyS = 0; while (i < A.length || j < B.length) { if (j >= B.length || (i < A.length && A[i] < B[j])) { onlyN++; if (onlyN < 4) console.log('naif seul : ' + A[i]); i++; } else if (i >= A.length || B[j] < A[i]) { onlyS++; if (onlyS < 4) console.log('solveur seul : ' + B[j]); j++; } else { i++; j++; } }
console.log('naif ' + A.length + ' systemes, solveur (filtre) ' + B.length + ' ; seulement naif ' + onlyN + ', seulement solveur ' + onlyS + ' -> ' + (onlyN === 0 && onlyS === 0 ? 'IDENTIQUE' : 'ECART'));
