// W27-B regr27a.js : REGRESSION E75 au jeu 0 : compare les comptes de run27.js (res/reg_<lot>_comptes.tsv) a work/W23-C/res/k4_<lot>_comptes.tsv (jeu 0, 21 textes, tous niveaux) et les nombres de systemes.
// Usage : node regr27a.js C1 C2 ...   Sortie : regression27a_out.txt (ajout)
'use strict';
const fs = require('fs');
let out = [];
for (const lot of process.argv.slice(2)) {
  const rd = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
  const mine = new Map(), ref = new Map();
  for (const r of rd('res/reg_' + lot + '_comptes.tsv')) mine.set(r[2] + '|' + r[3], +r[4]);
  for (const r of rd('../W23-C/res/k4_' + lot + '_comptes.tsv')) if (r[1] === '0') ref.set(r[2] + '|' + r[3], +r[4]);
  let diff = 0, tot = 0; const keys = new Set([...mine.keys(), ...ref.keys()]);
  for (const k of keys) { const a = mine.get(k) || 0, b = ref.get(k) || 0; tot += b; if (a !== b) { diff++; if (diff <= 5) out.push('  ECART ' + lot + ' ' + k + ' : W27 ' + a + ' vs W23 ' + b); } }
  const ms = rd('res/reg_' + lot + '_systemes.tsv').map(r => r[2] + ':' + r[3]).join(','), rs = rd('../W23-C/res/k4_' + lot + '_systemes.tsv').filter(r => r[1] === '0').map(r => r[2] + ':' + r[3]).join(',');
  out.push(lot + ' jeu 0 : ' + keys.size + ' (texte,niveau) compares, ' + tot + ' coherents (reference), ecarts ' + diff + ', nombres de systemes ' + (ms === rs ? 'IDENTIQUES' : 'DIFFERENTS') + ' -> ' + (diff === 0 && ms === rs ? 'IDENTIQUE' : 'ECART'));
}
fs.appendFileSync('regression27a_out.txt', new Date().toISOString() + '\n' + out.join('\n') + '\n'); console.log(out.join('\n'));
