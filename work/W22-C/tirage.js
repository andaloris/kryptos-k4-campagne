// work/W22-C/tirage.js : W22-C. Role : tirer au hasard (graine fixe) les cellules fausses de l'etalonnage F1 parmi les
// cellules coherentes des melanges M01-M20 (listes de verif_mv.js dans fausses/), restreintes aux types et periodes de K4.
// Usage  : node work/W22-C/tirage.js <graine>     Entrees : work/W22-C/fausses/*_cells.tsv
// Sorties: work/W22-C/fausses/tirage_<groupe>.tsv (texte, flux, type, p, tableau, signe, verifs) et tirage_log.txt.
'use strict';
const fs = require('fs'); let a = parseInt(process.argv[2], 10) >>> 0;
const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const G = [['GR_0', ['GR_0_a', 'GR_0_b'], 'b', 160], ['RK_0', ['RK_0'], 'b', 60], ['GR_1', ['GR_1'], 'bd', 80], ['GR_-1', ['GR_-1'], 'd', 80], ['RK_1', ['RK_1'], 'b', 30], ['RK_-1', ['RK_-1'], 'bd', 30]];
let log = 'tirage.js graine ' + process.argv[2] + '\n';
for (const [g, fs_, ty, n] of G) { let L = []; for (const f of fs_) L = L.concat(fs.readFileSync('work/W22-C/fausses/' + f + '_cells.tsv', 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()));
  L = L.filter(l => { const c = l.split('\t'); return ty.includes(c[2]) && +c[3] >= 6; });
  for (let j = L.length - 1; j > 0; j--) { const k = Math.floor(rnd() * (j + 1)); [L[j], L[k]] = [L[k], L[j]]; }
  const S = L.slice(0, n); fs.writeFileSync('work/W22-C/fausses/tirage_' + g + '.tsv', 'texte\tflux\ttype\tp\ttableau\tsigne\tverifs\n' + S.join('\n') + '\n');
  log += g + ' : ' + L.length + ' disponibles (types ' + ty + ', p 6-7), ' + S.length + ' tirees\n'; }
fs.writeFileSync('work/W22-C/fausses/tirage_log.txt', log); process.stdout.write(log);
