// work/W22-V/w22a_tem_verdict.js : session principale, vague 22. Dit, pour chaque temoin de w22a_temoins.js, si la
// cellule plantee figure parmi les cellules coherentes listees par verif_w22a.js (work/W22-V/w22a_tem_cellules.tsv :
// lot, texte, tableau, L1, s1, y, s2, v ; seules les cellules a 3 verifications ou plus y sont).
// Usage : node work/W22-V/w22a_tem_verdict.js      Sortie : work/W22-V/w22a_tem_verdict.txt
'use strict';
const fs = require('fs');
const C = fs.readFileSync('work/W22-V/w22a_tem_cellules.tsv', 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t'));
const S = JSON.parse(fs.readFileSync('work/W22-V/w22a_temoins_secrets.json', 'utf8'));
let out = 'w22a_tem_verdict.js -- ' + new Date().toLocaleString('fr-FR') + '\n', ok = 0;
for (const w of S) { const moi = C.filter(r => r[1] === w.id), l = moi.filter(r => r[0] === w.lot && +r[2] === w.tab && +r[3] === w.L1 && +r[4] === w.s1 && r[5] === w.detail && +r[6] === w.s2);
  if (l.length) ok++; out += w.id + ' ' + w.modele + ' lot ' + w.lot + ' tableau ' + w.tab + ' L1=' + w.L1 + ' s1=' + w.s1 + ' y=' + w.detail + ' s2=' + w.s2 + ' : ' + (l.length ? 'RETROUVE a ' + l[0][7] + ' verifications' : 'ABSENT de la liste (moins de 3 verifications ?)') + ' ; cellules listees du temoin : ' + moi.length + ' dont ' + moi.filter(r => r[0] === w.lot).length + ' dans son lot\n'; }
out += 'retrouves : ' + ok + ' sur ' + S.length + '\n'; fs.writeFileSync('work/W22-V/w22a_tem_verdict.txt', out); process.stdout.write(out);
