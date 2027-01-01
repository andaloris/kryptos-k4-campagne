// W23-B verif6.js : juge les temoins H6. Programme SEPARE du solveur. Usage : node verif6.js <h6a|h6b> <prefixe solveur>  (lit <prefixe>_cand.tsv, <prefixe>_cnt.tsv, temoins6_secrets.json)
// RETROUVE = une ligne candidate (systeme coherent, D inversible) avec exactement les pa, ac, phase, signe et decalage L plantes. Affiche aussi n et v de la cellule.
'use strict'; const fs = require('fs'), path = require('path'); const here = __dirname; const lot = process.argv[2], pref = process.argv[3];
const secs = JSON.parse(fs.readFileSync(path.join(here, 'temoins6_secrets.json'), 'utf8')).filter(s => s.lot === lot);
const cand = fs.readFileSync(path.join(here, pref + '_cand.tsv'), 'utf8').split(/\r?\n/).filter(x => x); let ok = 0;
for (const s of secs) { const want = 'pa=' + s.pa + ' ac=' + s.ac + ' ph=' + s.ph + ' sg=' + (s.sg < 0 ? '-' : '+') + ' L=' + s.L; let hit = null;
  for (const l of cand) { const f = l.split('\t'); if (f[0] === s.id && f[1] === '0' && f[3] === want) hit = f; }
  console.log(s.id + ' | ' + lot + ' | ' + want + ' | RETROUVE: ' + !!hit + (hit ? ' | ' + hit[4] + ' ' + hit[7] : '')); if (hit) ok++; }
console.log('BILAN ' + lot + ' : ' + ok + ' / ' + secs.length);
