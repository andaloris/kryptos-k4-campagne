'use strict';
// synth21c.js (W21-B) : depouille les resumes de w21.exe (D1c, D1d) -> synthese_d1c.tsv (une ligne par lot et par jeu) et textes_d1c_<jeu>.tsv (texte, cellules coherentes, v>=3, v>=4).
// Usage : node synth21c.js <dossier1> <dossier2> ...  (ex. res_reg62 res_d1c_j25 res_d1c_j26)   Sortie : synthese_d1c.tsv, textes_d1c.tsv
const fs = require('fs'), path = require('path');
let syn = 'dossier\tlot\tcellules\ttestables\tK4_coherentes\tK4_coh_testables\tK4_v>=6_testables\tmelanges_min\tmelanges_moy\tmelanges_max\trang_K4\tverifs_K4_coherent_testable\tALERTES\tlecture_K4\n', tx = 'dossier\tlot\ttexte\tcellules_coherentes\tLOO_testables_v>=3\tv>=4\n';
let nLots = 0, nK4coh = 0; const rows = [];
for (const d of process.argv.slice(2)) for (const f of fs.readdirSync(d).filter((x) => x.endsWith('_resume.txt')).sort()) {
  const L = fs.readFileSync(path.join(d, f), 'utf8').split(/\r?\n/); const lot = f.replace('_resume.txt', ''); nLots++;
  const m2 = L[1].match(/cellules (\d+) ; testables (\d+) ; mortes (\d+)/), m3 = L[2].match(/K4 coherent (\d+) \(dont testables (\d+), v>=6 testables (\d+)\) ; melanges coherents min-moy-max (\d+)-([\d.]+)-(\d+) ; rang K4 (\d+)\/21/);
  const hist = L[4].replace('histogramme v (K4 coherent TESTABLE) : ', '').trim(), al = L.find((l) => l.startsWith('ALERTES')).match(/: (\d+)/)[1], lec = L.find((l) => l.startsWith('lecture directe')).replace(/^lecture directe : /, '');
  syn += [d, lot, m2[1], m2[2], m3[1], m3[2], m3[3], m3[4], m3[5], m3[6], m3[7], hist || '-', al, lec].join('\t') + '\n'; if (+m3[1] > 0) nK4coh++;
  const g = (p) => L.find((l) => l.startsWith(p)).split(' : ')[1].trim().split(/\s+/).map(Number);
  const c = g('coherentes par texte'), v3 = g('par texte (K4 puis M01-M20)'), v4 = g('par texte, a v>=4');
  for (let t = 0; t < 21; t++) tx += [d, lot, t === 0 ? 'K4' : 'M' + String(t).padStart(2, '0'), c[t], v3[t], v4[t]].join('\t') + '\n'; }
fs.writeFileSync('synthese_d1c.tsv', syn); fs.writeFileSync('textes_d1c.tsv', tx); console.log('lots depouilles ' + nLots + ' ; lots ou K4 est coherent dans au moins une cellule : ' + nK4coh);
