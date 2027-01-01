// W25-A analyse_w25a.js : synthese des tranches k4_<lot>_j<job>_<from>_{cnt,hits,best}.tsv (K4 + 20 melanges), par lot (L1, L2).
// Usage   : node analyse_w25a.js > analyse_w25a.txt
// Entrees : fichiers de tranches du repertoire courant (prefixe k4). Sorties : stdout + L1_comptes.tsv, L2_comptes.tsv (texte, v, systemes coherents) + k4_<lot>_coherents.tsv (systemes coherents de K4 avec lecture).
const fs = require('fs');
const files = fs.readdirSync('.');
const rd = (f) => fs.readFileSync(f, 'latin1').split('\n').map(l => l.replace(/\r$/, '')).filter(x => x);
const ids = ['K4'].concat([...Array(20).keys()].map(i => 'M' + String(i + 1).padStart(2, '0')));
for (const lot of ['L1', 'L2']) {
  const sl = files.filter(f => f.startsWith('k4_' + lot + '_j') && f.endsWith('_log.txt') && fs.readFileSync(f, 'latin1').includes('duree')).map(f => f.replace('_log.txt', ''));
  console.log('== ' + lot + ' : tranches terminees ' + sl.length);
  const byV = {}, tot = {}; const bestSc = {}; const k4hits = [];
  for (const s of sl) {
    for (const l of rd(s + '_cnt.tsv').slice(1)) { const [id, , f, p, v, n] = l.split('\t'); byV[id] = byV[id] || {}; byV[id][v] = (byV[id][v] || 0) + +n; tot[id] = (tot[id] || 0) + +n; }
    for (const l of rd(s + '_best.tsv')) { const b = l.split('\t'); if (b.length >= 11 && b[9] !== 'NA' && !isNaN(+b[9])) { if (!(b[0] in bestSc) || +b[9] > bestSc[b[0]]) bestSc[b[0]] = +b[9]; } }
    for (const l of rd(s + '_hits.tsv').slice(1)) if (l.startsWith('K4\t')) k4hits.push(l);
  }
  let out = 'texte\tv\tsystemes_coherents\n';
  for (const id of ids) for (const v of Object.keys(byV[id] || {}).sort((a, b) => a - b)) out += id + '\t' + v + '\t' + byV[id][v] + '\n';
  fs.writeFileSync(lot + '_comptes.tsv', out);
  console.log(ids.map(i => i + '=' + (tot[i] || 0)).join(' '));
  const maxMel = Math.max(...ids.slice(1).map(i => tot[i] || 0)); console.log('K4 = ' + (tot['K4'] || 0) + ' ; max des melanges = ' + maxMel);
  const vs = new Set(); for (const i of ids) for (const v in (byV[i] || {})) vs.add(+v);
  for (const v of [...vs].sort((a, b) => a - b)) console.log('  v=' + v + ' : K4 ' + ((byV['K4'] || {})[v] || 0) + ' ; melanges ' + ids.slice(1).map(i => (byV[i] || {})[v] || 0).join(','));
  console.log('meilleure lecture (>= 30 fenetres) : K4 ' + (bestSc['K4'] !== undefined ? bestSc['K4'] : 'aucune') + ' ; melanges ' + ids.slice(1).map(i => bestSc[i] !== undefined ? bestSc[i] : '-').join(' '));
  fs.writeFileSync('k4_' + lot + '_coherents.tsv', 'texte\tjob\tT1\tT2\tflux\tp\tv\tfenetres\tscore\tlecture\n' + k4hits.join('\n') + (k4hits.length ? '\n' : ''));
  console.log('systemes coherents de K4 : ' + k4hits.length);
}
