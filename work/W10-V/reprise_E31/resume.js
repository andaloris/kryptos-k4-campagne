// W10-V reprise_E31/resume.js -- résume k4_comptes.tsv et k4_detail.txt (ligne1 = K4, ligne2-21 = mélanges 1-20).
// Lancer : node resume.js > resume.txt
'use strict';
const fs = require('fs');
const rows = fs.readFileSync(__dirname + '/k4_comptes.tsv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t'));
const det = fs.readFileSync(__dirname + '/k4_detail.txt', 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
const names = [...new Set(rows.map(r => r[0]))];
for (const seg of ['E2B1', 'E1B1', 'E2B2', 'E1B2']) {
  const line = [];
  for (const nm of names) {
    const r = rows.filter(x => x[0] === nm && x[2] === seg);
    const base = +r.find(x => x[1] === 'jeu0')[3];
    const loo = r.filter(x => { const j = +x[1].slice(3); return j >= 1 && j <= 24; }).reduce((a, x) => a + +x[3], 0);
    // systèmes distincts sur les jeux 1-24 (un même système cohérent sur plusieurs jeux compte une fois)
    const dist = new Set(det.filter(d => d[0] === nm && d[2] === seg && +d[1].slice(3) >= 1 && +d[1].slice(3) <= 24).map(d => d.slice(3, 6).join(' ')));
    line.push({ nm, base, loo, dist: dist.size });
  }
  const k4 = line[0], sh = line.slice(1);
  const rank = 1 + sh.filter(x => x.dist > k4.dist).length;
  console.log(`${seg} : K4 base=${k4.base} distincts_jeux1-24=${k4.dist} (somme ${k4.loo}) | melanges base moy=${(sh.reduce((a, x) => a + x.base, 0) / 20).toFixed(2)} max=${Math.max(...sh.map(x => x.base))} ; distincts moy=${(sh.reduce((a, x) => a + x.dist, 0) / 20).toFixed(2)} min=${Math.min(...sh.map(x => x.dist))} max=${Math.max(...sh.map(x => x.dist))} ; rang K4 (distincts) ${rank}/21`);
}
const k4det = det.filter(d => d[0] === 'ligne1');
console.log('K4 systemes coherents (tous jeux, tous decoupages) : ' + k4det.length);
for (const d of k4det.filter(d => d[2].endsWith('B1')).sort((a, b) => parseFloat(b[8].slice(5)) - parseFloat(a[8].slice(5))).slice(0, 15)) console.log(d.join(' '));
const alerts = det.filter(d => d[1] === 'jeu0' && +d[7].slice(3) >= 8 && parseFloat(d[8].slice(5)) > -5.2);
console.log('Alertes (jeu de base, nq>=8, note>-5.2), tous textes : ' + alerts.length + (alerts.length ? ' ; ' + alerts.map(a => a.slice(0, 9).join(' ')).join(' | ') : ''));
