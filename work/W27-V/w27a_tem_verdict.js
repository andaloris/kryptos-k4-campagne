// w27a_tem_verdict.js : session principale, vague 27 (19/12). Verdict des temoins de work/W27-V/w27a_temoins.js passes
// dans work/W27-V/verif_w27a_naif.js : la cellule plantee (p, L, tableau, signe, cote, classe contenant la place g) doit
// etre COHERENTE au bon decalage ; au decalage 0, la meme cellule (p, L, tableau, signe, cote) doit etre INCOHERENTE
// (sinon le temoin ne prouve pas que le decalage est lu). Indique aussi combien de classes de g sont coherentes pour
// cette cellule (1 = la place est localisee a sa classe pres).
// Usage   : node work/W27-V/w27a_tem_verdict.js > work/W27-V/w27a_tem_verdict.txt
// Entrees : w27a_temoins_secrets.json, w27a_tem<delta>_d<delta>_coh.tsv, w27a_tem<delta>_d0_coh.tsv.
'use strict';
const fs = require('fs');
const S = JSON.parse(fs.readFileSync('work/W27-V/w27a_temoins_secrets.json', 'utf8'));
const lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l).map(l => l.split('\t'));
let ok = 0, ok0 = 0;
for (const s of S) {
  const bon = lis('work/W27-V/w27a_tem' + s.delta + '_d' + s.delta + '_coh.tsv').filter(f => f[0] === s.id && +f[1] === s.p && +f[2] === s.L && f[4] === s.tableau && f[5] === s.signe && f[6] === s.cote);
  const trouve = bon.some(f => f[7].split(',').map(Number).includes(s.g));
  const zero = lis('work/W27-V/w27a_tem' + s.delta + '_d0_coh.tsv').some(f => f[0] === s.id && +f[1] === s.p && +f[2] === s.L && f[4] === s.tableau && f[5] === s.signe && f[6] === s.cote);
  if (trouve) ok++; if (!zero) ok0++;
  console.log(s.id + ' delta ' + s.delta + ' g ' + s.g + ' L ' + s.L + ' p ' + s.p + ' ' + s.tableau + ' ' + s.signe + ' ' + s.cote + ' : ' + (trouve ? 'RETROUVE' : 'MANQUE') + ' (classes de g coherentes : ' + bon.length + ' : ' + bon.map(f => f[3] + '[' + f[7].split(',').length + ']').join(' ') + ') ; au decalage 0 : ' + (zero ? 'coherent (temoin sans pouvoir sur le decalage)' : 'incoherent'));
}
console.log('temoins retrouves au bon decalage : ' + ok + '/' + S.length + ' ; incoherents au decalage 0 : ' + ok0 + '/' + S.length);
