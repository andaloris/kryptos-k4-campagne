// W19-C analyse_w19c.js : resume des comptes k4_<lot>_cnt.tsv, des lectures k4_<lot>_best.tsv et des systemes coherents k4_<lot>_hits.tsv (K4 contre les 20 melanges).
// Usage : node analyse_w19c.js > analyse_w19c.txt
const fs = require('fs'); const lots = ['K1', 'K2', 'K3', 'K4a', 'K4b'];
const rd = (f) => fs.readFileSync(f, 'latin1').split('\n').map(l => l.replace(/\r$/, '')).filter(x => x);
for (const lot of lots) {
  const pre = 'k4_' + lot; if (!fs.existsSync(pre + '_cnt.tsv')) { console.log(lot + ' : pas de fichier'); continue; }
  const rows = rd(pre + '_cnt.tsv').slice(1).map(l => l.split('\t')); const tot = {}; const byV = {};
  for (const [id, , f, p, v, n] of rows) { tot[id] = (tot[id] || 0) + +n; byV[id] = byV[id] || {}; byV[id][v] = (byV[id][v] || 0) + +n; }
  const ids = ['K4'].concat([...Array(20).keys()].map(i => 'M' + String(i + 1).padStart(2, '0')));
  console.log('== ' + lot + ' : systemes coherents (tous v >= 8) par texte');
  console.log(ids.map(i => i + '=' + (tot[i] || 0)).join(' '));
  const maxMel = Math.max(...ids.slice(1).map(i => tot[i] || 0));
  console.log('K4 = ' + (tot['K4'] || 0) + ' ; max des melanges = ' + maxMel);
  const vs = new Set(); for (const i of ids) for (const v in (byV[i] || {})) vs.add(+v);
  for (const v of [...vs].sort((a, b) => a - b)) console.log('  v=' + v + ' : K4 ' + ((byV['K4'] || {})[v] || 0) + ' ; melanges ' + ids.slice(1).map(i => (byV[i] || {})[v] || 0).join(','));
  const best = rd(pre + '_best.tsv').map(l => l.split('\t')); const sc = {};
  for (const b of best) sc[b[0]] = b.length > 9 && b[9] !== 'NA' ? +b[9] : null;
  // colonne du score : texte, job, T1, T2, flux, p, v, fenetres, score, lecture
  const k4s = best.find(b => b[0] === 'K4'); const mels = best.filter(b => b[0] !== 'K4');
  const sc2 = (b) => (b.length >= 11 && b[9] !== 'NA' && !isNaN(+b[9])) ? +b[9] : null;
  console.log('  meilleure lecture >= 30 fenetres : K4 ' + (k4s && sc2(k4s) !== null ? sc2(k4s) : 'aucune') + ' ; melanges ' + mels.map(b => sc2(b) !== null ? sc2(b) : '-').join(' '));
}
