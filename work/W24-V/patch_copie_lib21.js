// work/W24-V/patch_copie_lib21.js : session principale, vague 24. Retouche de MA COPIE work/W24-Vb/lib21.js (jamais
// l'original de work/W24-B/) : leve le garde-fou « premier texte != K4 » de loadTextsFile, pour que lot24.js accepte un
// temoin en texte 0. Rien d'autre ne change. Copie avant retouche : work/W24-Vb/lib21_original.js.
// Usage : node work/W24-V/patch_copie_lib21.js
'use strict';
const fs = require('fs'), f = 'work/W24-Vb/lib21.js', a = "if (txt[0] !== K4) throw new Error('premier texte != K4'); "; let s = fs.readFileSync(f, 'utf8');
if (s.split(a).length !== 2) { console.error('repere absent ou multiple'); process.exit(1); }
fs.writeFileSync('work/W24-Vb/lib21_original.js', s); fs.writeFileSync(f, s.replace(a, '')); console.log('copie retouchee');
