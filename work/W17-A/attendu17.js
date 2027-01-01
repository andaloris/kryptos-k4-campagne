// W17-A attendu17.js : nombre ATTENDU par hasard de systemes coherents a >= 6 verifications par texte (jeu de base) = somme sur les systemes testables de 26^-verifs.
// Usage : node attendu17.js   Sortie : attendu17.txt  (ne lit aucun texte)
'use strict';
const fs = require('fs'), path = require('path');
const X = require('./lib17.js'), cr = X.cribs(X.J.sets[0]), out = [];
const GRn = X.loadGR().n;
let e = { A1: 0, A2: 0, A3: 0, A4: 0 };
for (const lot of ['A1', 'A2']) for (let Lg = 1; Lg <= 96; Lg++) { const js = X.subsetFor(lot, cr, Lg); for (const [p1, p2] of X.COUPLES) { const c = X.getPrep(0, cr, js, p1, p2).checks; if (c >= 6) e[lot] += 8 * Math.pow(26, -c); } }
const js24 = X.subsetFor('A3', cr, 0);
for (const [p1, p2] of X.COUPLES) { const c = X.getPrep(0, cr, js24, p1, p2).checks; if (c >= 6) { e.A3 += (p1 === p2 ? 1 : 2) * 25 * 4 * Math.pow(26, -c); e.A4 += GRn * 8 * Math.pow(26, -c); } }
for (const k of Object.keys(e)) out.push(k + ' : attendu par hasard, systemes coherents a >= 6 verifications, par texte et jeu de base : ' + e[k].toExponential(2));
fs.writeFileSync(path.join(__dirname, 'attendu17.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
