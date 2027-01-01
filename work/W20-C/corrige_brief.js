// W20-C, session principale (18/12) : trois retouches du brief signalees par la carte v2, verifiees sur pieces.
// Usage : node work/W20-C/corrige_brief.js   (depuis la racine ; sauvegarde : work/W20-C/K4_BRIEF_avant_notes_W20C.md)
// 1. E3 : « 26+ » precise. 2. Ligne « NOT covered anywhere » (revue de litterature du 14/12) : etat dans la campagne.
// 3. Note W13-C : renvoi a la carte v2. Chaque remplacement doit s'appliquer exactement une fois, sinon rien n'est ecrit.
'use strict';
const fs = require('fs'), f = 'K4_BRIEF.md';
let t = fs.readFileSync(f, 'utf8');
const remp = [
  ['Still open: 8, 11, 12, 13, 16, 18, 19, 20, 22-24, 26+.',
   'Still open: 8, 11, 12, 13, 16, 18, 19, 20, 22-24,\n   and every period from 26 up that is not in the list above (E47: none from 53 to 96 is dead).'],
  ['double columnar with free orders w 9-14; Gromark with Bean primers and two free alphabets; four-square with free squares.\n',
   'double columnar with free orders w 9-14; Gromark with Bean primers and two free alphabets; four-square with free squares.\n' +
   '    (That line is the state of the LITERATURE on 14/12. In this campaign since: columns w 17 exact (E18), inverse\n' +
   '    19-25 (E24), direct 18 annealed only (W4-G, stopped); double columnar 9-14 slice (a) annealed (E63); Gromark on\n' +
   '    Bean\'s primers with two free alphabets dead (E28); four-square with free squares underdetermined (E19);\n' +
   '    general transposition + Quagmire by annealing: never launched.)\n'],
  ['coverage map of the stackings BEYOND two aligned stages: work/W13-C/carte.md (READ IT before',
   'coverage map of the stackings BEYOND two aligned stages: work/W13-C/carte.md, UPDATED on 18/12 after E52-E66 by\n  work/W20-C/carte_v2.md (state of every cell, what is left in minutes, in hours, untestable) (READ IT before'],
];
for (const [a, b] of remp) { const n = t.split(a).length - 1; if (n !== 1) { console.log('ABANDON : ' + n + ' occurrence(s) de : ' + a.slice(0, 50)); process.exit(1); } t = t.replace(a, () => b); }
fs.writeFileSync(f, t); console.log('3 retouches ecrites ; ' + t.split('\n').length + ' lignes');
