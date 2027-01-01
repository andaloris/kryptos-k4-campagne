// work/W22-V/compare_w22a.js : session principale, vague 22. Compare les comptes de W22-A (work/W22-A/res/<lot>_tsv.txt :
// texte, verifications, cellules coherentes) a mon recomptage (work/W22-V/w22a_k4_cnt.tsv : lot, texte, verifications,
// cellules coherentes), pour chaque lot que j'ai recompte, valeur par valeur (texte, verifications). Absent = 0.
// Usage : node work/W22-V/compare_w22a.js [fichier de mes comptes]     Sortie : work/W22-V/compare_w22a.txt
'use strict';
const fs = require('fs'), fm = process.argv[2] || 'work/W22-V/w22a_k4_cnt.tsv';
const M = new Map(); for (const l of fs.readFileSync(fm, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const [lot, t, v, n] = l.split('\t'); if (!M.has(lot)) M.set(lot, new Map()); M.get(lot).set(t + '|' + v, +n); }
let out = 'compare_w22a.js ' + fm + ' -- ' + new Date().toLocaleString('fr-FR') + '\n', tot = 0, ecl = 0;
for (const [lot, m] of M) { const f = 'work/W22-A/res/' + lot + '_tsv.txt'; if (!fs.existsSync(f)) { out += lot + ' : fichier du sous-agent absent\n'; continue; }
  const A = new Map(); for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const [t, v, n] = l.split('\t'); A.set(t + '|' + v, +n); }
  const textes = new Set([...m.keys()].map(k => k.split('|')[0])), cles = new Set([...m.keys(), ...[...A.keys()].filter(k => textes.has(k.split('|')[0]))]); let same = 0; const ec = [];
  for (const k of cles) { if ((A.get(k) || 0) === (m.get(k) || 0)) same++; else ec.push(k + ' lui ' + (A.get(k) || 0) + ' moi ' + (m.get(k) || 0)); }
  tot += cles.size; ecl += ec.length; out += lot + ' : ' + textes.size + ' textes, ' + cles.size + ' valeurs (texte, verifications), identiques ' + same + ', ecarts ' + ec.length + (ec.length ? ' : ' + ec.slice(0, 4).join(' ; ') : '') + '\n'; }
out += 'total : ' + tot + ' valeurs, ecarts ' + ecl + '\n'; fs.writeFileSync('work/W22-V/compare_w22a.txt', out); process.stdout.write(out);
