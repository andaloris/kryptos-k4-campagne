// W27-B analyse27a.js : synthese des passes E75 sous decalage (res/k4_<lot>_j<jeu>_*) : par lot et jeu, comptes K4 / melanges par niveau de verifications, niveau max, alerte, lecture.
// Usage : node analyse27a.js [prefixe=k4] [jeux=25,26]    Sortie : analyse27a_<prefixe>.txt
'use strict';
const fs = require('fs');
const pre = process.argv[2] || 'k4', jeux = (process.argv[3] || '25,26').split(',').map(Number), out = [];
for (const jeu of jeux) for (const lot of ['C1', 'C2', 'C3', 'C4', 'C5']) {
  const f = 'res/' + pre + '_' + lot + '_j' + jeu + '_comptes.tsv'; if (!fs.existsSync(f)) { out.push(lot + ' jeu ' + jeu + ' : fichier absent'); continue; }
  const cnt = []; for (let t = 0; t < 21; t++) cnt.push(new Array(30).fill(0));
  fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).forEach(l => { const r = l.split('\t'); cnt[+r[2]][+r[3]] = +r[4]; });
  const maxLevel = t => { let m = 0; for (let k = 1; k < 30; k++) if (cnt[t][k] > 0) m = k; return m; };
  let line = lot + ' jeu ' + jeu + ' : K4 niveau max ' + maxLevel(0) + ' ; melanges niveau max ' + Math.min(...cnt.slice(1).map((_, i) => maxLevel(i + 1))) + '-' + Math.max(...cnt.slice(1).map((_, i) => maxLevel(i + 1)));
  const alert = [], rows = [];
  for (let k = 1; k <= 29; k++) { const m = cnt.slice(1).map(c => c[k]); if (cnt[0][k] === 0 && Math.max(...m) === 0) continue;
    rows.push('   k=' + k + ' : K4 ' + cnt[0][k] + ' ; melanges min ' + Math.min(...m) + ' moy ' + (m.reduce((a, b) => a + b, 0) / 20).toFixed(1) + ' max ' + Math.max(...m) + ' ; rang K4 (1 = plus haut) ' + (1 + m.filter(x => x > cnt[0][k]).length));
    if (k >= 6 && cnt[0][k] > 0 && Math.max(...m) === 0) alert.push(k); }
  let rd = ''; const fm = 'res/' + pre + '_' + lot + '_j' + jeu + '_meilleurs.tsv';
  if (fs.existsSync(fm)) { const rows2 = fs.readFileSync(fm, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')); const sc = rows2.map(r => r[2] === '' ? null : +r[2]); const bm = Math.max(...sc.slice(1).filter(x => x !== null), -99);
    const k4 = sc[0]; rd = ' ; lecture K4 meilleure ' + (k4 === null ? 'aucune (>= 30 fenetres)' : k4.toFixed(2)) + ', meilleur melange ' + (bm === -99 ? 'aucun' : bm.toFixed(2)) + (k4 !== null && k4 > -5.2 && k4 > bm + 0.3 ? ' -> ALERTE LECTURE' : ''); }
  line += (alert.length ? ' ; ALERTE comptes aux niveaux ' + alert.join(',') : ' ; pas d\'alerte de comptes') + rd; out.push(line); rows.forEach(r => out.push(r));
}
fs.writeFileSync('analyse27a_' + pre + '.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
