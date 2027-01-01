// W19-A : lecture par la session principale (18/12) de l'« alerte a la lettre » du lot A1 (autocle par le chiffre).
// Usage : node verif_principale_alerte.js > verif_principale_alerte.txt   (quelques secondes, lit res_A1.tsv du sous-agent)
// Question : les 976 cellules ou K4 est coherent et aucun des 20 melanges ne l'est sortent-elles du hasard ?
// Methode : meme definition pour les 21 textes. Chaque texte est pris a son tour comme texte « focal » et compare aux
//   20 AUTRES (K4 compris quand le focal est un melange ; le sous-agent comparait les melanges a 19 autres seulement).
//   On compte, pour chaque focal, les cellules ou il est coherent et (a) aucun autre ne l'est, (b) au plus un autre.
//   Decoupage : par famille, par part des egalites presentes (E / E maximal : 48 en bifide, 72 en trifide), et pour
//   les cellules COMPLETES (toutes les egalites presentes), ou le test est le plus dur.
'use strict';
const fs = require('fs'), path = require('path');
const L = fs.readFileSync(path.join(__dirname, 'res_A1.tsv'), 'utf8').split(/\r?\n/).filter(x => x.startsWith('A1|'));
const NT = 21, tranches = ['E<25%', '25-50%', '50-75%', '75-99%', 'complet'], fams = ['bif5', 'bif6', 'bif7', 'trif'];
const z = () => Array.from({ length: NT }, () => 0), A0 = z(), A1 = z(), parFam = {}, parTr = {}, cohTr = {}, nTr = {};
for (const f of fams) parFam[f] = z(); for (const t of tranches) { parTr[t] = z(); cohTr[t] = z(); nTr[t] = 0; }
let inconnus = 0;
for (const l of L) { const c = l.split('\t'), fam = c[0].split('|')[1], E = +c[2], emax = fam === 'trif' ? 72 : 48, r = E / emax, tr = r >= 1 ? 'complet' : r >= 0.75 ? '75-99%' : r >= 0.5 ? '50-75%' : r >= 0.25 ? '25-50%' : 'E<25%';
  const v = []; let n = 0; for (let t = 0; t < NT; t++) { v.push(+c[3 + t] > 0 ? 1 : 0); n += v[t]; } inconnus += +c[24]; nTr[tr]++;
  for (let t = 0; t < NT; t++) if (v[t]) { cohTr[tr][t]++; if (E < 8) continue; const autres = n - 1; if (autres === 0) { A0[t]++; parFam[fam][t]++; parTr[tr][t]++; } if (autres <= 1) A1[t]++; } }
const resume = (a) => { const m = a.slice(1), s = m.slice().sort((x, y) => x - y); return 'K4 ' + a[0] + ' ; melanges min ' + s[0] + ', mediane ' + s[10] + ', max ' + s[19] + ' ; melanges >= K4 : ' + m.filter(x => x >= a[0]).length + '/20'; };
console.log('Lecture de l\'alerte A1 -- lignes lues (cellules ou au moins un texte est coherent) : ' + L.length + ' ; statuts inconnus du sous-agent : ' + inconnus);
console.log('Cellules a 8 egalites ou plus ou le texte focal est coherent et AUCUN des 20 autres : ' + resume(A0));
console.log('  detail par texte (K4 puis M01-M20) : ' + A0.join(' '));
console.log('Idem avec AU PLUS UN des 20 autres : ' + resume(A1));
for (const f of fams) console.log('  famille ' + f + ' (aucun autre) : ' + resume(parFam[f]));
for (const t of tranches) console.log('  part des egalites ' + t + ' (aucun autre) : ' + resume(parTr[t]) + ' | cellules listees ' + nTr[t] + ' ; cellules coherentes : ' + resume(cohTr[t]));
