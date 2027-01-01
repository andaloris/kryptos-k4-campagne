// finalise_E85.js : session principale, vague 27 (19/12). Ecrit work/W27-V/E85.txt a partir du projet
// work/W27-V/E85_projet.txt : remplace la fin du paragraphe « Main session » (marqueurs @@G2@@ et @@G2B@@) par le
// resultat des recomptages G2 (21 textes) et G1 (K4 seul), corrige « K4 is the lowest text » (K4 est l'avant-dernier),
// et verifie qu'aucune ligne ne depasse 118 caracteres.
// Usage : node work/W27-V/finalise_E85.js
'use strict';
const fs = require('fs');
let t = fs.readFileSync('work/W27-V/E85_projet.txt', 'utf8');
const i = t.indexOf('    K4 systems and readings identical; @@G2@@');
if (i < 0) throw new Error('marqueur');
t = t.slice(0, i) +
  '    K4 systems and readings identical; G2 on the 21 texts: 70 values identical, the 26 K4 systems and their\n' +
  '    readings identical; G1 on K4 alone (1.2e11 systems): 14,656, 609, 30 and 1 systems at 4, 5, 6 and 7 checks,\n' +
  '    identical, the 31 systems and their readings identical. Reading of the alert: lit_d7_d.js, written apart\n' +
  '    (gives the -8.17 of E71 back; 8 witnesses read without a wrong letter): same reading as the sub-agent.\n' +
  '    Not recounted: C1, C2 under the lost letter; G1 on the shuffles.\n';
const a = '(delta +1); shuffles 0-13 and 0-18. T3a: K4 1 system (delta -1), 38 (delta +1); shuffles 0-21 and 37-747 (K4\n    is the lowest text at delta +1). NOT DISCRIMINATING.';
if (!t.includes(a)) throw new Error('phrase T3a');
t = t.replace(a, '(delta +1); shuffles 0-13 and 0-18. T3a: K4 1 system (delta -1), 38 (delta +1); shuffles 0-21 and 37-747 (K4\n    is the second lowest text at delta +1). NOT DISCRIMINATING.');
if (t.includes('@@')) throw new Error('marqueur restant');
const longues = t.split('\n').filter(l => l.length > 118); if (longues.length) throw new Error('ligne trop longue : ' + longues[0]);
fs.writeFileSync('work/W27-V/E85.txt', t); console.log('E85.txt : ' + t.split('\n').length + ' lignes');
