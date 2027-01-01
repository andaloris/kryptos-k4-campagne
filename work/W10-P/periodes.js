// W10-P periodes.js : liste, par jeu de lettres connues (jeux.txt de W9-Q, 27 jeux), les periodes p (1-52) a MOINS DE 4 verifications
//   (verifications = lettres du jeu - rangs distincts, rang = idx mod p) ; idem pour les retards d autocle L (chaines mod L, 1-52).
// Lancer : node periodes.js     Lit : ../W9-Q/jeux.txt     Ecrit : periodes.txt
'use strict';
const fs = require('fs');
const js = fs.readFileSync(__dirname + '/../W9-Q/jeux.txt', 'utf8').trim().split(/\r?\n/);
const out = []; 
for (const l of js) {
  const f = l.split('\t'); const t = f[2].split(' ').map(x => x.split(':'));
  const idx = t.map(u => +u[0]);
  const ps = [];
  for (let p = 1; p <= 52; p++) { const s = new Set(idx.map(i => i % p)); const chk = idx.length - s.size; if (chk < 4) ps.push(p + ':' + chk); }
  out.push(f[0] + '\t' + f[1] + '\tn=' + idx.length + '\t' + ps.join(' '));
}
fs.writeFileSync(__dirname + '/periodes.txt', out.join('\n') + '\n');
console.log(out.slice(0, 3).join('\n')); console.log(out[25]); console.log(out[26]);
