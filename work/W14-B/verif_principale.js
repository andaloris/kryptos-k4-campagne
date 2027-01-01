// W14-B : recomptage par la session principale (18/12). Usage : node verif_principale.js > verif_principale.txt
// Relit les sorties brutes du jeu de base (base.jsonl : une ligne par texte, texte 0 = K4, 1-30 = melanges) et recalcule,
// sans passer par resume.js du sous-agent, pour chaque lot (B4, B5, B6, B7) et chaque classe (0 = dispositions de E33,
// 1 = panneau retourne) : l'histogramme de K4 par nombre de verifications, le nombre de systemes coherents a v >= 4, 6, 8
// pour K4, l'etendue des 30 melanges et le rang de K4. Rappelle aussi la regression E33 (meilleur nombre de lettres justes).
// Lecture seule, un fil, instantane.
'use strict';
const fs = require('fs'), path = require('path');
const L = fs.readFileSync(path.join(__dirname, 'base.jsonl'), 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => JSON.parse(x)).filter(o => o.set === 0);
L.sort((a, b) => a.text - b.text);
console.log('Recomptage W14-B, jeu de base : ' + L.length + ' textes lus (attendu 31) -- ' + new Date().toLocaleString('fr-FR'));
const ge = (h, v) => h.slice(v).reduce((a, b) => a + b, 0);
for (const lot of ['B4', 'B5', 'B6', 'B7']) for (const cl of [0, 1]) {
  const H = L.map(o => o.res[lot][cl].hist), k = H[0];
  const hk = k.map((n, v) => (n && v >= 3 ? v + ':' + n : '')).filter(x => x).join(' ');
  const s = [4, 6, 8].map(v => { const m = H.slice(1).map(h => ge(h, v)), mine = ge(k, v); return 'v>=' + v + ' K4 ' + mine + ', melanges ' + Math.min(...m) + '-' + Math.max(...m) + ', rang ' + (1 + m.filter(x => x > mine).length) + '/31'; });
  console.log(lot + ' classe ' + cl + ' | K4 par v (v>=3) [' + hk + '] | ' + s.join(' | '));
}
for (const cl of [0, 1]) {
  const b = L.map(o => o.res.E33[cl].best.h), n10 = L.map(o => o.res.E33[cl].n10);
  console.log('E33 classe ' + cl + ' : K4 meilleur ' + L[0].res.E33[cl].best.h + '/' + L[0].res.E33[cl].best.cov + ' a ' + L[0].res.E33[cl].best.desc + ' ; melanges meilleur ' + Math.min(...b.slice(1)) + '-' + Math.max(...b.slice(1)) + ' ; dispositions a 10 justes ou plus, tous textes : ' + Math.max(...n10));
}
console.log('essais par texte : ' + JSON.stringify(L[0].res.trials));
