// W18-C ana_c2b.js : comptes par famille, cote et periode : K4 contre les 20 melanges (cellules coherentes), a partir de <prefixe>_parTexte.tsv.
// Usage : node ana_c2b.js <prefixe> [pmin]  Sortie : tableau texte.
'use strict';
const fs = require('fs'); const pre = process.argv[2], pmin = +(process.argv[3] || 1);
const R = fs.readFileSync(pre + '_parTexte.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t'));
const key = {}; for (const [f, c, p, t, n] of R) key[f + '|' + c + '|' + p + '|' + t] = +n;
const fams = [...new Set(R.map(r => r[0]))], ps = [...new Set(R.map(r => +r[2]))].sort((a, b) => a - b), ts = [...new Set(R.map(r => r[3]))];
const sh = ts.filter(t => t !== 'K4' && !/^C2/.test(t)), k4 = ts.find(t => t === 'K4' || /^C2/.test(t));
console.log('famille\tcote\tp\tK4\tmelanges min/moy/max\tmelanges >= K4');
for (const f of fams) for (const c of ['clair', 'chiffre']) for (const p of ps) { if (p < pmin) continue; const k = key[f + '|' + c + '|' + p + '|' + k4]; const v = sh.map(t => key[f + '|' + c + '|' + p + '|' + t]); const sum = v.reduce((a, b) => a + b, 0); if (!k && !sum) continue;
  console.log(f + '\t' + c + '\t' + p + '\t' + k + '\t' + Math.min(...v) + '/' + (sum / v.length).toFixed(1) + '/' + Math.max(...v) + '\t' + v.filter(x => x >= k).length + '/' + v.length); }
