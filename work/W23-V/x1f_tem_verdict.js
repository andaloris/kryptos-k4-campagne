// work/W23-V/x1f_tem_verdict.js : session principale, vague 23. Verdict des temoins plantes de verif_x1f.js : pour
// chaque temoin de x1f_tem_secrets.json, la cellule plantee figure-t-elle dans <prefixe du lot>_cellules.tsv (cellules
// coherentes a 3 verifications ou plus) ? Code de sortie 1 si un temoin manque.
// Usage : node work/W23-V/x1f_tem_verdict.js [lots, defaut A,Ba,Bb,Bc]     Sortie : work/W23-V/x1f_tem_verdict.txt
'use strict';
const fs = require('fs'), S = JSON.parse(fs.readFileSync('work/W23-V/x1f_tem_secrets.json', 'utf8')), lots = (process.argv[2] || 'A,Ba,Bb,Bc').split(',');
let out = 'x1f_tem_verdict.js lots ' + lots.join(',') + ' -- ' + new Date().toLocaleString('fr-FR') + '\n', manque = 0;
for (const w of S) { if (!lots.includes(w.lot)) continue; const f = 'work/W23-V/x1f_tem' + w.lot + '_cellules.tsv', flux = w.lot === 'A' ? 'AC' + w.L2 : w.ligne + '@' + w.o;
  const L = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t')) : [], mine = L.filter(c => c[0] === w.id);
  const hit = mine.find(c => +c[1] === w.tab && +c[2] === w.L && +c[3] === w.s && c[4] === flux && +c[5] === w.e);
  if (!hit) manque++; out += w.id + ' lot ' + w.lot + ' tableau ' + w.tab + ' L=' + w.L + ' s=' + w.s + ' flux ' + flux + ' e=' + w.e + ' : ' + (hit ? 'RETROUVE a ' + hit[6] + ' verifications' : 'ABSENT de la liste a 3 verifications ou plus') + ' ; cellules listees pour ce temoin : ' + mine.length + '\n'; }
out += manque ? 'MANQUE ' + manque + ' temoin(s)\n' : 'tous retrouves\n'; fs.writeFileSync('work/W23-V/x1f_tem_verdict.txt', out); process.stdout.write(out); process.exit(manque ? 1 : 0);
