// work/W22-V/d1ac_tem_verdict.js : session principale, vague 22. Dit, pour chaque temoin de d1ac_temoins.js, si le
// systeme plante figure parmi les systemes coherents listes par verif_d1_ac.js au bon decalage
// (work/W22-V/d1ac_tem_delta<d>_<lots>_sys.tsv : lot, texte, detail, p, v), et s'il est absent sans decalage
// (work/W22-V/d1ac_tem0{p,m}_delta0_<lots>_sys.tsv). La valeur de g listee est celle de la premiere configuration
// equivalente : elle n'est pas comparee.
// Usage : node work/W22-V/d1ac_tem_verdict.js      Sortie : work/W22-V/d1ac_tem_verdict.txt
'use strict';
const fs = require('fs'), LOTS = 'B1B3B4B2B5';
const lit = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t')) : [];
const S = JSON.parse(fs.readFileSync('work/W22-V/d1ac_tem_secrets.json', 'utf8'));
let out = 'd1ac_tem_verdict.js -- ' + new Date().toLocaleString('fr-FR') + '\n', ok = 0;
for (const w of S) { const d = w.delta, bon = lit('work/W22-V/d1ac_tem_delta' + d + '_' + LOTS + '_sys.tsv'), zero = lit('work/W22-V/d1ac_tem0' + (d === 1 ? 'p' : 'm') + '_delta0_' + LOTS + '_sys.tsv');
  const detail = w.fen ? 'L=' + w.f1.L + ' s1=' + w.s1 + ' s2=' + w.s2 + ' flux=' + w.flux + ' g=' : 'L1=' + w.f1.L + ' L2=' + w.f2.L + ' s1=' + w.s1 + ' s2=' + w.s2 + ' flux=' + w.flux + ' g=';
  const vrai = r => r[0] === w.lot && r[1] === w.id && r[2].startsWith(detail) && (!w.fen || r[2].endsWith(' fenetre=' + w.fenetre)) && +r[3] === w.p;
  const l = bon.filter(vrai), z = zero.filter(vrai), tous = bon.filter(r => r[1] === w.id).length, tous0 = zero.filter(r => r[1] === w.id).length; if (l.length && !z.length) ok++;
  out += w.id + ' ' + w.lot + ' delta ' + d + ' g=' + w.g + ' p=' + w.p + ' : ' + (l.length ? 'RETROUVE a ' + l[0][4] + ' verifications' : 'ABSENT') + ' ; systemes listes du temoin au bon decalage ' + tous + ' ; sans decalage : plante ' + (z.length ? 'PRESENT' : 'absent') + ', listes ' + tous0 + '\n'; }
out += 'retrouves au bon decalage et absents sans decalage : ' + ok + ' sur ' + S.length + '\n';
fs.writeFileSync('work/W22-V/d1ac_tem_verdict.txt', out); process.stdout.write(out);
