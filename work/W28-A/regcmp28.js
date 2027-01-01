'use strict';
// regcmp28.js (W28-A) : compare deux fichiers *_textes.tsv de lot21.js (id, cellules coherentes, histogramme v0..v>=13) sur les ids M01-M20 (ou sur tous les ids communs avec option all) : regression.
// Usage : node regcmp28.js <mon_textes.tsv> <textes_origine.tsv> [all]     Sortie : stdout (nombre de lignes comparees, ecarts)
const fs = require('fs');
const rd = (f) => { const m = new Map(); for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const c = l.split('\t'); m.set(c[0], c.slice(1, 15).join('\t')); } return m; };
const a = rd(process.argv[2]), b = rd(process.argv[3]); let n = 0, bad = 0;
for (const [id, v] of a) { if (!b.has(id)) continue; if (!process.argv[4] && !/^M\d\d$/.test(id)) continue; n++; if (b.get(id) !== v) { bad++; console.log('ECART ' + id + '\n  moi    : ' + v + '\n  origine: ' + b.get(id)); } }
console.log('regcmp28 : ' + n + ' textes comparees, ecarts ' + bad);
