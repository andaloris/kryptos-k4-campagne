// work/W21-V/corrige_E69.js : session principale, vague 21. Corrige la derniere phrase de E69 (dans K4_BRIEF.md et dans
// work/W21-V/E69.txt) : E53 couvre DEJA le decalage (jeux 25 et 26 parmi ses 27 jeux), il n'est donc pas « non couvert ».
// Usage : node work/W21-V/corrige_E69.js     (sauvegarde : work/W21-V/K4_BRIEF_avant_correction_E69.md)
'use strict';
const fs = require('fs');
const vieux = "DEAD in scope. Not covered: the autokey lots (they need the position of the letter: 29 cases); E53 (two free\n    keys + sculpture window) under the shift; two letters or more; the one-letter-removed sets combined with the\n    shift. The free-mask systems under the shift are E70.";
const neuf = "DEAD in scope. Not covered: the autokey lots (a ciphertext autokey needs the position of the letter: 29\n    cases; a plaintext autokey only has its cross-crib lag changed by delta); two letters or more; the\n    one-letter-removed sets combined with the shift. Two free keys + sculpture window under the shift is already\n    in E53 (sets 25 and 26); the free-mask systems under the shift are E70.";
for (const f of ['K4_BRIEF.md', 'work/W21-V/E69.txt']) { const t = fs.readFileSync(f, 'utf8').replace(/\r/g, ''); if (t.split(vieux).length !== 2) throw new Error('phrase introuvable ou multiple dans ' + f);
  if (f === 'K4_BRIEF.md') fs.writeFileSync('work/W21-V/K4_BRIEF_avant_correction_E69.md', t); fs.writeFileSync(f, t.replace(vieux, neuf)); console.log(f + ' corrige'); }
