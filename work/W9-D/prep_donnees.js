// W9-D : ecrit data_cribs.txt (24 lettres connues + 27 jeux) et textes_k4.txt (K4 + 20 melanges) pour les solveurs C#.
// Lancer : node prep_donnees.js
'use strict';
const fs = require('fs'); const c = require('../W7-C/common.js');
let o = []; c.PAIRS.forEach(p => o.push('P ' + p.pos + ' ' + p.p));
c.SETS.forEach(s => o.push('S ' + s.id + ' ' + s.remove + ' ' + s.delta));
fs.writeFileSync('data_cribs.txt', o.join('\n') + '\n');
const t = c.loadCts(20); fs.writeFileSync('textes_k4.txt', t.map(x => x.name + '\t' + x.s).join('\n') + '\n');
console.log(c.PAIRS.length, c.SETS.length, t.length);
