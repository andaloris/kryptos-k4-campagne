// W24-A cmp24.js : compare la liste des coherents du solveur (W24_LISTALL=1, <prefixe>_k4_v4.tsv) au denombrement naif (naif24.js) : egalite exacte des ensembles.
// Usage : node work/W24-A/cmp24.js <sortie naif> <prefixe solveur> <fichier resultat>
'use strict';
const fs = require('fs');
const [naif, pre, outf] = process.argv.slice(2);
const A = fs.readFileSync(naif, 'utf8').split(/\r?\n/).filter(Boolean);
const B = fs.readFileSync(pre + '_k4_v4.tsv', 'utf8').split(/\r?\n/).filter(l => l && l[0] !== '#').map(l => { const f = l.split('\t'); return [f[0], f[1], f[2].slice(2), f[3].slice(2), f[5].split('|').sort().join('|')].join('\t'); }).sort();
const sa = new Set(A), sb = new Set(B);
const onlyA = A.filter(x => !sb.has(x)), onlyB = B.filter(x => !sa.has(x));
const txt = 'naif ' + A.length + ' systemes ; solveur ' + B.length + ' ; seulement naif ' + onlyA.length + ' ; seulement solveur ' + onlyB.length + (onlyA.length + onlyB.length === 0 ? ' : IDENTIQUES' : ' : ECART ' + onlyA.slice(0, 3).join(' // ') + ' ## ' + onlyB.slice(0, 3).join(' // '));
fs.writeFileSync(outf, txt + '\n'); console.log(txt);
