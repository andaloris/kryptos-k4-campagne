// W17-A regression17.js : REGRESSION s = 0 (lot A0 de lib17.js). Le solveur de W17-A, avec un flux nul, doit redonner W15-V a R nul / E39 :
//   K4, jeu de base, couples ppcm > 24 : coherent seulement en (9,19) et (12,15), KRYPTOS c+p (f = 3), 1 verification ; melanges coherents 10 et 6 sur 200
//   (work/W6-F/melanges.txt, lignes 2-201, comme W15-V/regression_out.txt) ; (7,19) (7,20) (7,21) incoherents pour K4.
// Usage : node regression17.js    Entrees : W6-F/melanges.txt, lib17.js.   Sortie : regression17_out.txt
'use strict';
const fs = require('fs'), path = require('path');
const X = require('./lib17.js');
const tx = fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'melanges.txt'), 'utf8').split(/\r?\n/).filter(Boolean).slice(0, 201);
if (tx[0] !== X.J.K4) throw new Error('ligne 1 != K4');
const set0 = X.J.sets[0];
const cnt = new Map(); // "p1,p2,f" -> [k4, melanges]
const res = X.scanLot('A0', set0, tx, { minRecord: 1 }, (t, rec) => { const k = rec.p1 + ',' + rec.p2 + ',f' + rec.f; if (!cnt.has(k)) cnt.set(k, [0, 0]); cnt.get(k)[t === 0 ? 0 : 1]++; });
const out = ['W17-A regression s = 0 : K4 + 200 melanges (W6-F), jeu de base, 250 couples ppcm > 24, 4 flux'];
const k4cells = [...cnt].filter(([k, v]) => v[0] > 0);
out.push('K4 coherent dans ' + k4cells.length + ' cellule(s) (couple, flux) : ' + k4cells.map(([k, v]) => k).join(' ; ') + ' ; tally K4 par verifications : ' + [...res.tally[0]].map((v, i) => v ? i + ':' + v : '').filter(Boolean).join(' '));
for (const k of ['9,19,f3', '12,15,f3']) out.push('  ' + k + ' : melanges coherents ' + (cnt.get(k) || [0, 0])[1] + '/200 (W15-V/E39 : ' + (k === '9,19,f3' ? 10 : 6) + '/200)');
const bon = k4cells.length === 2 && k4cells.every(([k]) => k === '9,19,f3' || k === '12,15,f3') && cnt.get('9,19,f3')[1] === 10 && cnt.get('12,15,f3')[1] === 6;
let incoh = true; for (const [a, b] of [[7, 19], [7, 20], [7, 21]]) for (let f = 0; f < 4; f++) if ((cnt.get(a + ',' + b + ',f' + f) || [0, 0])[0]) incoh = false;
out.push('(7,19) (7,20) (7,21) incoherents pour K4 : ' + (incoh ? 'oui' : 'NON'));
out.push(bon && incoh ? 'REGRESSION : IDENTIQUE a W15-V (R nul) / E39.' : 'REGRESSION : ECART, voir plus haut.');
fs.writeFileSync(path.join(__dirname, 'regression17_out.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
