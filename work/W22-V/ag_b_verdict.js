// work/W22-V/ag_b_verdict.js : session principale, vague 22. Verdict de MES 11 temoins « lettre perdue + autocle »
// (d1ac_tem_secrets.json) passes dans le programme de W22-B (work/W22-B/w22.exe, sorties dans work/W22-V/ag_b/) :
// la cellule plantee (tableau, forme, deux flux, periode) figure-t-elle dans ses « hits », et la position g plantee
// est-elle dans l'ensemble de g de la configuration (derniere colonne ; « sans effet » pour les lots sans autocle par le chiffre) ?
// Usage : node work/W22-V/ag_b_verdict.js      Sortie : work/W22-V/ag_b_verdict.txt
'use strict';
const fs = require('fs'), S = JSON.parse(fs.readFileSync('work/W22-V/d1ac_tem_secrets.json', 'utf8'));
const dansG = (txt, g) => txt === 'sans effet' || txt.split(/[ ,;]+/).some(r => { const m = r.match(/^(\d+)(?:-(\d+))?$/); return m && g >= +m[1] && g <= +(m[2] || m[1]); });
let out = 'ag_b_verdict.js -- ' + new Date().toLocaleString('fr-FR') + '\n', ok = 0;
for (const w of S) { const f = 'work/W22-V/ag_b/' + w.lot + '_' + (w.delta > 0 ? 'p1' : 'm1') + '_hits.tsv', L = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.startsWith(w.id + '\t')).map(l => l.split('\t')) : [];
  const nom = (fl, s) => fl.t === 'RK' ? 'RK' + (s > 0 ? '+' : '-') + w.fenetre : fl.t + (s > 0 ? '+' : '-') + fl.L, att = [w.flux >> 1 ? 'KA' : 'std', w.flux & 1 ? 'c+p' : 'c-p', nom(w.f1, w.s1), nom(w.f2, w.s2), String(w.p)];
  const hits = L.filter(c => att.every((x, k) => c[3 + k] === x)), avecG = hits.filter(c => dansG(c[c.length - 1], w.g));
  if (avecG.length) ok++; out += w.id + ' ' + w.lot + ' delta ' + w.delta + ' g=' + w.g + ' attendu ' + att.join(' ') + ' : ' + (avecG.length ? 'RETROUVE a ' + avecG[0][8] + ' verifications, g dans [' + avecG[0][avecG[0].length - 1] + ']' : hits.length ? 'cellule trouvee mais g absent : ' + hits.map(c => c[c.length - 1]).join(' | ') : 'ABSENT') + ' ; lignes du temoin : ' + L.length + '\n'; }
out += 'retrouves : ' + ok + ' sur ' + S.length + '\n'; fs.writeFileSync('work/W22-V/ag_b_verdict.txt', out); process.stdout.write(out);
