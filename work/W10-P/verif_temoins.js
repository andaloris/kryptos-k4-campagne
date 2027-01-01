// W10-P verif_temoins.js : verifie que chaque temoin plante ressort premier de sa case avec le bon clair.
// Lancer : node verif_temoins.js [tag=temoins]     Lit : temoins.txt, temoins_liste.js, cases_<tag>.tsv     Ecrit : temoins_resultats.txt
'use strict';
const fs = require('fs'); const tag = process.argv[2] || 'temoins';
const T = require('./temoins_liste.js');
const tem = fs.readFileSync(__dirname + '/temoins.txt', 'utf8').trim().split('\n').map(l => l.split('\t'));
const rows = fs.readFileSync(__dirname + '/cases_' + tag + '.tsv', 'utf8').trim().split('\n').map(l => l.split('\t'));
const out = []; let ok = 0;
for (const s of T) {
  const truth = tem.find(t => t[0] === s.id)[2];
  const fam = s.fam === 'A' ? '0' : '1', g = s.group === 'std' ? '0' : s.group === 'KRY' ? '1' : '2';
  const per = s.p || s.L; const mine = rows.filter(r => r[0] === s.id);
  if (!mine.length) { out.push(s.id + '\tPAS DE RESULTAT'); continue; }
  const cell = mine.find(r => r[1] === fam && r[2] === g && r[3] === s.constr && +r[4] === per);
  if (!cell) { out.push(s.id + '\tcase absente'); continue; }
  const best = +cell[8]; const pts = cell[14];
  const dj = cell[13] === 'j25' ? -1 : cell[13] === 'j26' ? 1 : 0, dc = s.delta || 0;   // axes : solveur (delta du jeu) et verite (delta plante), compares sur la position pos
  const ix = (pos, d) => (d === 0 || pos <= 33) ? pos : (pos >= 63 ? pos + d : -1);
  let det = 0, good = 0;
  for (let pos = 0; pos < 97; pos++) { const a1 = ix(pos, dj), b1 = ix(pos, dc); if (a1 < 0 || b1 < 0 || (dc !== 0 && pos > 33 && pos < 63)) continue; if (pts[a1] !== '.') { det++; if (pts[a1] === truth[b1]) good++; } }
  // rang de la case parmi toutes les cases du texte (note decroissante)
  const sorted = mine.filter(r => +r[8] > -90).sort((a, b) => +b[8] - +a[8]); const rank = sorted.findIndex(r => r === cell) + 1;
  const retrouve = det > 0 && good === det && best > -5.5 && +cell[9] >= 30;
  if (retrouve) ok++;
  out.push([s.id, JSON.stringify(s), 'note=' + best, 'nq=' + cell[9], 'fixes=' + det, 'justes=' + good, 'rang_parmi_cases=' + rank + '/' + sorted.length, 'systemes_notes=' + cell[7], 'jeu=' + cell[13], 'f=' + cell[11] + ' ' + cell[12], retrouve ? 'RETROUVE' : 'NON RETROUVE'].join('\t'));
}
out.push('retrouves : ' + ok + '/' + T.length);
fs.writeFileSync(__dirname + '/temoins_resultats.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
