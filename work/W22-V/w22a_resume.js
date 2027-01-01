// work/W22-V/w22a_resume.js : session principale, vague 22. Resume par lot le recomptage verif_w22a.js
// (work/W22-V/w22a_k4_cnt.tsv : lot, texte, verifications, cellules coherentes) : K4 contre les 20 melanges, par niveau
// de verifications (cellules coherentes a v ou plus), et rang de K4. Usage : node work/W22-V/w22a_resume.js [fichier cnt]
// Sortie : work/W22-V/w22a_resume.txt
'use strict';
const fs = require('fs'), f = process.argv[2] || 'work/W22-V/w22a_k4_cnt.tsv';
const H = new Map(); for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const [lot, t, v, n] = l.split('\t'); if (!H.has(lot)) H.set(lot, new Map()); const m = H.get(lot); if (!m.has(t)) m.set(t, new Array(25).fill(0)); m.get(t)[+v] += +n; }
let out = 'w22a_resume.js ' + f + ' -- ' + new Date().toLocaleString('fr-FR') + '\nlot : cellules coherentes a v verifications OU PLUS : K4 | melanges min-max (nombre de melanges >= K4)\n';
for (const [lot, m] of H) { const cum = (t, v) => (m.get(t) || []).slice(v).reduce((x, y) => x + y, 0), mel = [...m.keys()].filter(t => t !== 'K4'); let s = lot + ' :';
  for (const v of [0, 1, 2, 3, 4, 5, 6]) { const k = cum('K4', v), a = mel.map(t => cum(t, v)); if (!k && !Math.max(0, ...a)) continue; s += ' v>=' + v + ' ' + k + ' | ' + Math.min(...a) + '-' + Math.max(...a) + ' (' + a.filter(x => x >= k).length + '/' + a.length + ')'; }
  const vmaxK = (m.get('K4') || []).reduce((b, x, v) => x ? v : b, -1), vmaxM = Math.max(...mel.map(t => m.get(t).reduce((b, x, v) => x ? v : b, -1))); out += s + ' ; plus haut niveau K4 ' + vmaxK + ', melanges ' + vmaxM + '\n'; }
fs.writeFileSync('work/W22-V/w22a_resume.txt', out); process.stdout.write(out);
