// W20-V : lot P2 (clair, transposition, Playfair), bilan par nombre de digrammes : K4 contre les 20 melanges.
// Usage : node p2_bilan.js > p2_bilan.txt   (lit k4_P2_<famille>_cnt.tsv ; aucun calcul)
'use strict';
const fs = require('fs'), T = {};
for (const fam of ['MC', 'RALL', 'W5C']) for (const l of fs.readFileSync('k4_P2_' + fam + '_cnt.tsv', 'utf8').split(/\r?\n/).slice(1)) { if (!l) continue; const [id, k, tests, coh, nr] = l.split('\t'); const m = +k.slice(1); ((T[fam] = T[fam] || {})[m] = T[fam][m] || { tests: +tests, v: {}, nr: 0 }).v[id] = +coh; T[fam][m].nr += +nr; }
for (const fam in T) { console.log('P2 ' + fam + ' (colonnes : digrammes, cellules, K4, melanges min / mediane / max, melanges >= K4, non resolus)');
  for (const m of Object.keys(T[fam]).map(Number).sort((a, b) => a - b)) { const o = T[fam][m], mel = Object.keys(o.v).filter(x => x !== 'K4').map(x => o.v[x]).sort((a, b) => a - b), k = o.v.K4;
    console.log('  m=' + m + '\t' + o.tests + '\t' + (k === undefined ? '-' : k) + '\t' + (mel.length ? mel[0] + ' / ' + mel[mel.length >> 1] + ' / ' + mel[mel.length - 1] : '-') + '\t' + mel.filter(x => x >= k).length + '/' + mel.length + '\t' + o.nr); } }
const tot = {}; for (const fam in T) for (const m in T[fam]) if (+m >= 8) for (const id in T[fam][m].v) tot[id] = (tot[id] || 0) + T[fam][m].v[id];
const ids = Object.keys(tot).filter(x => x !== 'K4'); console.log('Cellules a 8 digrammes ou plus, toutes familles : K4 ' + tot.K4 + ' ; melanges ' + ids.map(x => tot[x]).sort((a, b) => a - b).join(' ') + ' ; melanges >= K4 : ' + ids.filter(x => tot[x] >= tot.K4).length + '/' + ids.length);
