// decode_p1.js -- lance p1.exe decode sur chaque dossier p1_<ID> (avec ct= du temoin) et compare le meilleur clair au vrai.
// Lit temoins_E15/E18.json, work/W2-P4/quadgrams.txt. Ecrit decode_p1_out.txt. Lancer : node decode_p1.js
'use strict';
const fs = require('fs'), cp = require('child_process');
const all = JSON.parse(fs.readFileSync('temoins_E15.json')).concat(JSON.parse(fs.readFileSync('temoins_E18.json')));
let out = '';
for (const wt of all) {
  const r = cp.spawnSync('..\\W2-P1\\p1.exe', ['ct=' + wt.ct, 'decode', 'p1_' + wt.id, '..\\W2-P4\\quadgrams.txt', '3'], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 600000 });
  const txt = r.stdout || '';
  const top = txt.split('\n').filter(l => /clair=/.test(l))[0] || '';
  const clair = (top.match(/clair=([A-Z?]+)/) || [])[1] || '';
  const sc = top.split(' ')[0];
  out += wt.id + ' meilleure note ' + sc + ' ; clair exact=' + (clair === wt.plain) + ' ; cribs ok=' + (clair.substr(21, 13) === 'EASTNORTHEAST' && clair.substr(63, 11) === 'BERLINCLOCK') +
    ' ; cle=' + ((top.match(/cle=(\S+)/) || [])[1]) + ' (vraie ' + wt.key + ')\n  ' + txt.split('\n')[0] + '\n  ' + top.slice(0, 220) + '\n  vrai ' + wt.plain + '\n';
}
fs.writeFileSync('decode_p1_out.txt', out); console.log(out);
