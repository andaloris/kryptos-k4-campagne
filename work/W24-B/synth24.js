'use strict';
// synth24.js (W24-B) : synthese de la partie 1 (res/P1a_j*_*, res/P1b_j*_*) : par lot, sur les 25 jeux : cellules coherentes de K4 / melanges (min-moy-max), rang de K4, verifications maximales de K4 et des melanges,
//   alertes, meilleures lectures (K4, melanges), cellules coherentes de K4 a 4 verifications ou plus, cellules coherentes de K4 pour p <= 7 (portee E70) et p 8..12 (extension), cellules testables vivantes.
// Usage : node synth24.js > synth24_out.txt
const fs = require('fs');
for (const L of ['P1a', 'P1b']) {
  let k4tot = 0, alerts = 0, v4 = [], minRank = 99, maxK4v = 0, maxMv = 0, bestK = -99, bestM = -99, k4p7 = 0, k4p8 = 0, rkList = [];
  const line = [];
  for (let j = 0; j <= 24; j++) {
    const tx = fs.readFileSync('res/' + L + '_j' + j + '_textes.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split('\t'));
    const cnt = tx.map((r) => +r[1]); const sh = cnt.slice(1); const rank = 1 + sh.filter((v) => v > cnt[0]).length; rkList.push(rank); minRank = Math.min(minRank, rank);
    k4tot += cnt[0]; tx.forEach((r, i) => { for (let b = 0; b < 14; b++) if (+r[2 + b] > 0) { if (i === 0) maxK4v = Math.max(maxK4v, b); else maxMv = Math.max(maxMv, b); } });
    const rs = fs.readFileSync('res/' + L + '_j' + j + '_resume.txt', 'utf8'); const al = +rs.match(/ALERTES[^:]*: (\d+)/)[1]; alerts += al;
    const m = rs.match(/meilleure (-?[\d.]+) \((\d+) fenetres\) ; meilleur melange (-?[\d.]+|aucune)/); if (m) { bestK = Math.max(bestK, +m[1]); } const mm = rs.match(/meilleur melange (-?[\d.]+)/); if (mm) bestM = Math.max(bestM, +mm[1]);
    const cells = fs.readFileSync('res/' + L + '_j' + j + '_k4cells.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split('\t'));
    for (const c of cells) { if (+c[2] <= 7) k4p7++; else k4p8++; if (+c[5] >= 4) v4.push('jeu ' + j + ' ' + c.join(',')); }
    line.push('jeu ' + j + ' : K4 ' + cnt[0] + ' | melanges ' + Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(0) + '-' + Math.max(...sh) + ' | rang ' + rank + '/21');
  }
  console.log('== ' + L + ' (25 jeux, 21 textes) ==\n' + line.join('\n'));
  console.log('cellules coherentes de K4 (somme 25 jeux) ' + k4tot + ' dont p <= 7 : ' + k4p7 + ', p 8..12 : ' + k4p8 + ' ; rangs de K4 ' + rkList.join(',') + ' ; verifications maximales K4 ' + maxK4v + ' / melanges ' + maxMv + ' ; alertes ' + alerts + ' ; cellules de K4 a >= 4 verifs : ' + (v4.length ? v4.join(' ; ') : 'aucune') + ' ; meilleure lecture K4 ' + bestK + ' (>= 30 fenetres), meilleur melange ' + bestM);
}
