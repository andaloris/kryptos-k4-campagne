// W13-S merge.js : fusionne partial_0..2.json et ecrit resultats.txt (tous les chiffres de la fiche) + resultats.json.
// Lancer : node merge.js
'use strict';
const L = require('./lib.js'), fs = require('fs');
const parts = [0, 1, 2].map(p => JSON.parse(fs.readFileSync('partial_' + p + '.json', 'utf8')));
const NS = 27, NT = 201, EDGES = parts[0].EDGES, nb = EDGES.length;
const names = ['[0,1)', '[1,2)', '[2,3)', '[3,4)', '[4,6)', '[6,8)', '[8,12)', '>=12'];
const cnt = []; for (let s = 0; s < NS; s++) { const a = []; for (let b = 0; b < nb; b++) { const x = new Array(NT).fill(0); for (const p of parts) for (let t = 0; t < NT; t++) x[t] += p.cnt[s][b][t]; a.push(x); } cnt.push(a); }
const nTest = new Array(NS * 8).fill(0); for (const p of parts) p.nTest.forEach((v, i) => nTest[i] += v);
const out = []; const log = s => { out.push(s); console.log(s); };
const sum = k => parts.reduce((a, p) => a + p[k], 0);
log('ESSAIS (jeu de periodes testable x jeu de lettres x texte x flux) : ' + sum('nTrials') + ' ; systemes coherents (tous textes) : ' + sum('nSystemsConsistent') + ' ; lectures scorees : ' + sum('nScored'));
log('jeux de periodes non equivalents : ' + parts.reduce((a, p) => a + p.njeux, 0) + ' ; (jeu de periodes, jeu de lettres) de force 0 (non testables, non calcules) : ' + sum('nZero'));
// faux positifs attendus (somme des 10^-force x 4 flux), par jeu de lettres, sur force >= 4
const ALL = L.triplets().concat(L.quads()).filter(p => !L.equivalent(p));
const fp = new Array(NS).fill(0), nge4 = new Array(NS).fill(0), nlt4 = new Array(NS).fill(0);
for (let s = 0; s < NS; s++) { const cr = L.cribs(L.J.sets[s]); for (const ps of ALL) { const P = L.prepare(ps, cr); if (P.force >= 4) { fp[s] += 4 * Math.pow(10, -P.force); nge4[s]++; } else if (P.force > 0) nlt4[s]++; } }
log('');
log('JEU DE BASE (0) : jeux de periodes de force >= 4 : ' + nge4[0] + ' ; testables de force < 4 : ' + nlt4[0] + ' ; faux positifs attendus (somme 4 x 10^-force, force >= 4) = ' + fp[0].toExponential(3));
const rank = (arr, t0) => 1 + arr.slice(1).filter(v => v >= arr[t0]).length;
function tot(s, bins) { const x = new Array(NT).fill(0); for (const b of bins) for (let t = 0; t < NT; t++) x[t] += cnt[s][b][t]; return x; }
const mean = a => a.slice(1).reduce((x, y) => x + y, 0) / 200, mx = a => Math.max(...a.slice(1));
log('');
log('JEU DE BASE, systemes coherents par tranche de force : K4 | melanges moyenne, max | rang de K4 (1 = le plus haut ou ex aequo, sur 201) | nb de (jeu,flux) testables');
for (let b = 0; b < nb; b++) {
  const x = cnt[0][b]; log('  force ' + names[b] + ' : K4 ' + x[0] + ' | ' + mean(x).toFixed(2) + ', ' + mx(x) + ' | rang ' + rank(x, 0) + ' | jeux testables ' + nTest[b]);
}
{ const x = tot(0, [0, 1, 2, 3]); log('  force < 4 (total) : K4 ' + x[0] + ' | ' + mean(x).toFixed(2) + ', ' + mx(x) + ' | rang ' + rank(x, 0)); }
{ const x = tot(0, [4, 5, 6, 7]); log('  force >= 4 (total) : K4 ' + x[0] + ' | ' + mean(x).toFixed(4) + ', ' + mx(x) + ' | rang ' + rank(x, 0)); }
log('');
log('TOUS LES JEUX DE LETTRES : force >= 4, systemes coherents pour K4 | melanges moy, max | rang ; force <4 K4 | moy | rang ; faux positifs attendus (force>=4)');
let k4ge4 = 0;
for (let s = 0; s < NS; s++) {
  const a = tot(s, [4, 5, 6, 7]), c = tot(s, [0, 1, 2, 3]); k4ge4 += a[0];
  log('  jeu ' + s + ' (' + L.J.sets[s].desc + ') : ge4 K4 ' + a[0] + ' | ' + mean(a).toFixed(3) + ', ' + mx(a) + ' | rang ' + rank(a, 0) + ' ; lt4 K4 ' + c[0] + ' | ' + mean(c).toFixed(1) + ' | rang ' + rank(c, 0) + ' ; jeux ge4 ' + nge4[s] + ' ; FP ' + fp[s].toExponential(2));
}
log('K4 : systemes coherents de force >= 4, tous jeux de lettres : ' + k4ge4 + ' ; FP attendus sur les 27 jeux : ' + fp.reduce((a, b) => a + b, 0).toExponential(3));
// lecture directe
log('');
const hors = []; for (let t = 0; t < NT; t++) { let bh = -99, bi = null, ba = -99; for (const p of parts) { if (p.best[t].hors > bh) { bh = p.best[t].hors; bi = p.best[t].horsInfo; } if (p.best[t].all > ba) ba = p.best[t].all; } hors.push({ bh, bi, ba }); }
const nHorsT = hors.filter(h => h.bh > -99).length;
const sh = hors.slice(1).filter(h => h.bh > -99).map(h => h.bh).sort((a, b) => b - a);
log('LECTURE DIRECTE (fenetres >= 30 fixees, >= 10 hors mots connus ; jeux 0-24, force > 0) : textes ayant au moins une lecture : ' + nHorsT + ' sur ' + NT + ' ; melanges avec lecture : ' + sh.length);
log('  K4 meilleure moyenne hors mots connus : ' + (hors[0].bh > -99 ? hors[0].bh.toFixed(3) : 'aucune lecture'));
log('  melanges : meilleure ' + (sh.length ? sh[0].toFixed(3) : '-') + ', mediane ' + (sh.length ? sh[sh.length >> 1].toFixed(3) : '-') + ', 5 meilleures ' + sh.slice(0, 5).map(x => x.toFixed(2)).join(' '));
if (hors[0].bi) { const i = hors[0].bi; log('  K4 meilleure lecture : jeu ' + i.set + ' periodes ' + i.ps.join(',') + ' flux ' + L.FLUX[i.flux][2] + ' force ' + i.force.toFixed(2) + ' fenetres ' + i.nAll + ' (hors ' + i.nHors + ') moyenne toutes ' + i.moyAll.toFixed(3)); log('  texte : ' + i.txt); }
const k4r = parts.reduce((a, p) => a.concat(p.k4reads), []).sort((a, b) => b.moyHors - a.moyHors);
log('  K4 : lectures scorees ' + k4r.length + ' ; au-dessus de -5,2 : ' + k4r.filter(r => r.moyHors > -5.2).length);
log('  K4 5 meilleures (jeu, periodes, flux, force, fenetres, hors, moy hors, moy toutes) :');
for (const r of k4r.slice(0, 5)) log('    ' + r.set + ' ' + r.ps.join(',') + ' ' + L.FLUX[r.flux][2] + ' ' + r.force + ' ' + r.nAll + ' ' + r.nHors + ' ' + r.moyHors + ' ' + r.moyAll);
const rk = hors[0].bh > -99 ? 1 + sh.filter(v => v >= hors[0].bh).length : null;
log('  rang de K4 parmi les textes lus : ' + rk + ' ; ecart K4 - meilleur melange : ' + (hors[0].bh > -99 && sh.length ? (hors[0].bh - sh[0]).toFixed(3) : '-'));
log('ALERTE (a) force>=4 coherent pour K4 (base) : ' + (cnt[0].slice(4).reduce((a, x) => a + x[0], 0) > 0 ? 'OUI' : 'non') + ' ; (b) lecture hors > -5,2 et >= +0,3 sur tous les melanges : ' + ((hors[0].bh > -5.2 && (!sh.length || hors[0].bh >= sh[0] + 0.3)) ? 'OUI' : 'non') + ' ; (c) K4 plus de coherents ge4 que le max des melanges sur un jeu 1-26 : ' + (() => { let r = []; for (let s = 1; s < NS; s++) { const a = tot(s, [4, 5, 6, 7]); if (a[0] > mx(a)) r.push(s); } return r.length ? r.join(',') : 'non'; })());
fs.writeFileSync('resultats.txt', out.join('\n') + '\n');
