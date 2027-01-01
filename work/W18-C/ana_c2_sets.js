// W18-C ana_c2_sets.js : synthese du lot C2 sur les 24 jeux une lettre retiree (c2_set<id>_parTexte.tsv, _k4cells.tsv). Sortie console.
'use strict';
const fs = require('fs'); let maxChk = 0, totK4 = 0, exceed = [];
for (let id = 1; id <= 24; id++) {
  const R = fs.readFileSync('c2_set' + id + '_parTexte.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t')); const key = {};
  for (const [f, c, p, t, n] of R) key[f + '|' + c + '|' + p + '|' + t] = +n;
  const ts = [...new Set(R.map(r => r[3]))], sh = ts.filter(t => t !== 'K4'); const fams = [...new Set(R.map(r => r[0]))], ps = [...new Set(R.map(r => +r[2]))];
  let k4tot = 0, line = [];
  for (const f of fams) for (const c of ['clair', 'chiffre']) for (const p of ps) { const k = key[f + '|' + c + '|' + p + '|K4'], v = sh.map(t => key[f + '|' + c + '|' + p + '|' + t]); k4tot += k; if (k > Math.max(...v) && k >= 3) exceed.push('jeu ' + id + ' ' + f + ' ' + c + ' p=' + p + ' K4 ' + k + ' > max melanges ' + Math.max(...v)); }
  const L = fs.readFileSync('c2_set' + id + '_k4cells.tsv', 'utf8').split('\n').filter(x => x).map(l => l.split('\t')); let mc = 0, tst = 0; for (const c of L) { const v = +c.find(x => x.startsWith('verifications=')).slice(14); mc = Math.max(mc, v); if (c.includes('TESTABLE')) tst++; }
  maxChk = Math.max(maxChk, mc); totK4 += k4tot; console.log('jeu ' + id + ' : cellules K4 coherentes ' + L.length + ' (testables ' + tst + '), max verifications K4 ' + mc);
}
console.log('total cellules K4 coherentes sur les 24 jeux : ' + totK4 + ' ; max verifications ' + maxChk); console.log('cas ou K4 depasse tous les melanges (>= 3 cellules) : ' + (exceed.length ? '\n' + exceed.join('\n') : 'aucun'));
