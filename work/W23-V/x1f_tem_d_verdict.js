// work/W23-V/x1f_tem_d_verdict.js : session principale, vague 23. Verdict des temoins Gromark de verif_x1f.js : pour
// chaque temoin de x1f_tem_d_secrets.json, cherche dans work/W23-V/x1f_temD_<id>_cellules.tsv une cellule coherente
// de meme tableau, decalage, signe s, signe e, et dont le flux (regenere depuis son nom GR<regle>_<amorce>) est le flux
// plante. Sort avec le code 1 si un temoin manque.   Usage : node work/W23-V/x1f_tem_d_verdict.js
'use strict';
const fs = require('fs'), W = JSON.parse(fs.readFileSync('work/W23-V/x1f_tem_d_secrets.json', 'utf8')); let manque = 0, txt = 'x1f_tem_d_verdict.js -- ' + new Date().toLocaleString('fr-FR') + '\n';
const flux = (regle, am) => { const m = am.length, t = Array.from(am, Number); for (let n = m; n < 97; n++) t[n] = (regle === 1 ? t[n - m] + t[n - m + 1] : t[n - 1] + t[n - m]) % 10; return t.join(''); };
for (const w of W) { const L = fs.readFileSync('work/W23-V/x1f_temD_' + w.id + '_cellules.tsv', 'utf8').split(/\r?\n/).slice(1).filter(l => l).map(l => l.split('\t')); let v = -1;
  for (const f of L) { if (f[0] !== w.id || +f[1] !== w.tab || +f[2] !== w.L || +f[3] !== w.s || +f[5] !== w.e) continue; const q = f[4].match(/^GR(\d)_(\d+)$/); if (q && flux(+q[1], q[2]) === w.flux) v = Math.max(v, +f[6]); }
  if (v < 0) manque++; txt += w.id + ' lot ' + w.lot + ' tableau ' + w.tab + ' L=' + w.L + ' s=' + w.s + ' e=' + w.e + ' flux regle ' + w.regle + ' amorce ' + w.amorce + ' : ' + (v < 0 ? 'ABSENT' : 'RETROUVE a ' + v + ' verifications') + ' ; cellules listees ' + L.length + '\n'; }
txt += manque ? 'MANQUE ' + manque + ' temoin(s)\n' : 'TOUS RETROUVES\n'; fs.writeFileSync('work/W23-V/x1f_tem_d_verdict.txt', txt); process.stdout.write(txt); process.exit(manque ? 1 : 0);
