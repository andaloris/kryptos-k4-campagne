// work/W22-V/compare_w22b.js : session principale, vague 22. Compare les comptes de W22-B (work/W22-B/k4/tsv22_<lot>_j<jeu>.tsv :
// texte, verifications, systemes coherents ; jeu 25 = delta -1, lettre en trop ; jeu 26 = delta +1, lettre omise) a mon
// recomptage fait d'avance (work/W22-V/d1ac_delta<d>_B1B3B4B2B5_cnt.tsv : lot, delta, texte, verifications, systemes),
// valeur par valeur (texte, verifications), pour les lots B1 a B5. Absent = 0.
// Usage : node work/W22-V/compare_w22b.js [prefixe de mes comptes] [lots colles]     Sortie : work/W22-V/compare_w22b.txt
'use strict';
const fs = require('fs'); let out = 'compare_w22b.js -- ' + new Date().toLocaleString('fr-FR') + '\n', tot = 0, ect = 0;
for (const [d, jeu] of [[1, 26], [-1, 25]]) { const M = new Map(), FM = (process.argv[2] || 'work/W22-V/d1ac') + '_delta' + d + '_' + (process.argv[3] || 'B1B3B4B2B5') + '_cnt.tsv';
  for (const l of fs.readFileSync(FM, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const [lot, , t, v, n] = l.split('\t'); if (!M.has(lot)) M.set(lot, new Map()); M.get(lot).set(t + '|' + v, +n); }
  for (const [lot, m] of M) { const f = 'work/W22-B/k4/tsv22_' + lot + '_j' + jeu + '.tsv'; if (!fs.existsSync(f)) { out += lot + ' delta ' + d + ' : fichier absent ' + f + '\n'; continue; }
    const A = new Map(); for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const [t, v, n] = l.split('\t'); A.set(t + '|' + v, +n); }
    const vmin = Math.min(...[...m.keys()].map(k => +k.split('|')[1])), vminA = Math.min(...[...A.keys()].map(k => +k.split('|')[1])), v0 = Math.max(vmin, vminA);
    const cles = new Set([...m.keys(), ...A.keys()].filter(k => +k.split('|')[1] >= v0)); let same = 0; const ec = [];
    for (const k of cles) { if ((A.get(k) || 0) === (m.get(k) || 0)) same++; else ec.push(k + ' lui ' + (A.get(k) || 0) + ' moi ' + (m.get(k) || 0)); }
    tot += cles.size; ect += ec.length; out += lot + ' delta ' + (d > 0 ? '+1' : '-1') + ' (verifications >= ' + v0 + ') : ' + cles.size + ' valeurs, identiques ' + same + ', ecarts ' + ec.length + (ec.length ? ' : ' + ec.slice(0, 5).join(' ; ') : '') + '\n'; } }
out += 'total : ' + tot + ' valeurs, ecarts ' + ect + '\n'; fs.writeFileSync('work/W22-V/compare_w22b.txt', out); process.stdout.write(out);
