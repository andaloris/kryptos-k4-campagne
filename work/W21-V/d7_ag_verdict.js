// work/W21-V/d7_ag_verdict.js : session principale, vague 21. Compare, pour mes 5 temoins a deux cles libres + fenetre
// (D7T1 a D7T5), la LISTE des systemes coherents trouves par mon programme (work/W21-V/d7_tem_{a,b,c}_systemes.tsv :
// texte, fenetre, v, pa, pb, effB) a celle du programme de W21-C lance sur les memes textes
// (work/W21-V/ag/ag_t1_hits.tsv : texte, variante, pa, pb, effB, flux « fenetres#rang », ...). Mon indice de variante v
// est traduit dans son nom (« SKS flux@1 V ea+ eb+ »). Dit aussi si le systeme plante y figure.
// Usage : node work/W21-V/d7_ag_verdict.js      Sortie : work/W21-V/d7_ag_verdict.txt
'use strict';
const fs = require('fs');
const nomDe = v => { const ee = v & 3, forme = (v >> 2) % 3, pos = Math.floor(v / 12) % 3, t = Math.floor(v / 36); return 'SK'[(t >> 2) & 1] + 'SK'[(t >> 1) & 1] + 'SK'[t & 1] + ' flux@' + (pos + 1) + ' ' + 'VWB'[forme] + ' ea' + (ee & 2 ? '-' : '+') + ' eb' + (ee & 1 ? '-' : '+'); };
const moi = new Map(), ag = new Map(), aj = (m, t, k) => { if (!m.has(t)) m.set(t, new Set()); m.get(t).add(k); };
for (const s of ['a', 'b', 'c']) { const f = 'work/W21-V/d7_tem_' + s + '_systemes.tsv'; if (!fs.existsSync(f)) continue;
  for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const r = l.split('\t'); aj(moi, r[0], [nomDe(+r[2]), r[3], r[4], r[5], r[1]].join('|')); } }
for (const l of fs.readFileSync('work/W21-V/ag/ag_t1_hits.tsv', 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const r = l.split('\t'); aj(ag, r[0], [r[1], r[2], r[3], r[4], r[5].replace('fenetres#', '')].join('|')); }
const S = JSON.parse(fs.readFileSync('work/W21-V/d7_temoins_secrets.json', 'utf8')), verdict = fs.readFileSync('work/W21-V/d7_tem_verdict.txt', 'utf8');
let out = 'd7_ag_verdict.js -- ' + new Date().toLocaleString('fr-FR') + '\n', ok = 0;
for (const w of S) { const a = ag.get(w.id) || new Set(), m = moi.get(w.id) || new Set(), fen = (verdict.match(new RegExp(w.id + ' fenetre (\\d+)')) || [])[1];
  const plante = [...a].some(k => k.startsWith(nomDe(w.v) + '|' + w.pa + '|' + w.pb + '|') && k.endsWith('|' + fen));
  const seulA = [...a].filter(k => !m.has(k)), seulM = [...m].filter(k => !a.has(k)); if (plante && !seulA.length && !seulM.length) ok++;
  out += w.id + ' ' + nomDe(w.v) + ' (' + w.pa + ',' + w.pb + ') fenetre ' + fen + ' : plante ' + (plante ? 'RETROUVE' : 'ABSENT') + ' par son programme ; systemes coherents : son programme ' + a.size + ', le mien ' + m.size + ' ; chez lui seul ' + seulA.length + ', chez moi seul ' + seulM.length + '\n' + seulA.slice(0, 5).map(k => '   lui seul : ' + k).join('\n') + (seulA.length ? '\n' : '') + seulM.slice(0, 5).map(k => '   moi seul : ' + k).join('\n') + (seulM.length ? '\n' : ''); }
out += 'temoins retrouves avec listes identiques : ' + ok + ' sur ' + S.length + '\n';
fs.writeFileSync('work/W21-V/d7_ag_verdict.txt', out); process.stdout.write(out);
