// W8-A : 24 temoins AC>N stricte (L=6, std/Vig + KA/Var), un par position connue fausse ; mesure combien de fautes le test AC>N
// detecte (classe retrait) au lieu de les laisser passer au jeu de base (test faible attendu).  Date : 14/12/2026.
'use strict';
const fs = require('fs'), path = require('path'); const C = require('./common.js'), E = require('./enc.js');
let s = 777; const rnd = (n) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; };
const digs = (n) => Array.from({ length: n }, () => rnd(10));
const dir = path.join(__dirname, 'temoins');
for (const q of C.PAIRS) {
  const st = [{ type: 'AC', alpha: 'std', form: 'Vig', L: 6, primer: Array.from({ length: 6 }, () => rnd(26)) }, { type: 'GR', alpha: 'KA', form: 'Var', g: digs(100) }];
  const c = E.encrypt(st, E.CTRLA, 0); c[q.pos] = (c[q.pos] + 1 + rnd(25)) % 26;
  fs.writeFileSync(path.join(dir, 'A1h_' + q.pos + '.txt'), C.toStr(c) + '\n');
}
