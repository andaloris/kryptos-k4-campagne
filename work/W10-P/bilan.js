// W10-P bilan.js : totaux et cases testables / non testables de K4 contre les 20 melanges.
// Lancer : node bilan.js [tag=k4]     Lit : cases_<tag>.tsv     Ecrit : bilan_<tag>.txt
'use strict';
const fs = require('fs'); const tag = process.argv[2] || 'k4';
const rows = fs.readFileSync(__dirname + '/cases_' + tag + '.tsv', 'utf8').trim().split('\n').map(l => l.split('\t'));
const out = []; const gn = ['std', 'KRY', 'BIG'], fn = ['A', 'B'];
const tot = {}; // texte -> {tested, cons, scored}
for (const r of rows) { const t = tot[r[0]] = tot[r[0]] || { tested: 0, cons: 0, scored: 0 }; t.tested += +r[5]; t.cons += +r[6]; t.scored += +r[7]; }
out.push('Totaux par texte (systemes testes, coherents, notes >= 30 quadgrammes) :');
const sh = Object.keys(tot).filter(x => x !== 'K4');
out.push('K4 : ' + JSON.stringify(tot['K4']));
out.push('melanges (moyenne de ' + sh.length + ') : tested ' + (sh.reduce((a, x) => a + tot[x].tested, 0) / sh.length).toExponential(3) + ', cons ' + (sh.reduce((a, x) => a + tot[x].cons, 0) / sh.length).toFixed(0) + ', scored ' + (sh.reduce((a, x) => a + tot[x].scored, 0) / sh.length).toFixed(0));
// par (fam, p) : K4 teste/coherent/note ; meilleur K4 ; meilleur melange
const byP = {};
for (const r of rows) { const k = r[1] + '|' + r[4]; const o = byP[k] = byP[k] || { k4: { t: 0, c: 0, s: 0, best: -99, g: '' }, sh: { t: 0, c: 0, s: 0, best: -99 } };
  const d = r[0] === 'K4' ? o.k4 : o.sh; d.t += +r[5]; d.c += +r[6]; d.s += +r[7]; if (+r[8] > d.best) { d.best = +r[8]; d.g = gn[r[2]] + ' ' + r[3]; } }
out.push('', 'Par (famille, p ou L) : K4 teste/coherents/notes, meilleur K4 | melanges (somme sur 20) coherents/notes, meilleur melange');
const nt = [];
for (const k of Object.keys(byP).sort((a, b) => { const x = a.split('|'), y = b.split('|'); return x[0] - y[0] || x[1] - y[1]; })) {
  const o = byP[k]; const [f, p] = k.split('|');
  out.push(fn[f] + ' ' + p + ' : K4 ' + o.k4.t + '/' + o.k4.c + '/' + o.k4.s + ' best ' + o.k4.best + ' (' + o.k4.g + ') | melanges ' + o.sh.c + '/' + o.sh.s + ' best ' + o.sh.best);
  if (o.k4.s === 0) nt.push(fn[f] + ' ' + p);
}
out.push('', 'NON TESTABLES (aucun systeme note pour K4, toutes cases du p ou L) : ' + nt.join(', '));
fs.writeFileSync(__dirname + '/bilan_' + tag + '.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
