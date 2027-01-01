// W13-S tem_check.js : verifie que le chemin de campagne (run.js) retrouve les temoins : pour chaque temoin, au moins un systeme de
// force >= 4 coherent sur le jeu attendu (base, ou "une lettre retiree" pour les fautes), et 0 sur la base pour les fautes.
// Lit tem_partial_*.json, temoins.json. Ecrit tem_check_out.txt. Lancer : node tem_check.js (apres run.js ... temoins_ct.txt tem_)
'use strict';
const fs = require('fs'), L = require('./lib.js');
const T = JSON.parse(fs.readFileSync('temoins.json', 'utf8'));
const P = [0, 1, 2].map(p => JSON.parse(fs.readFileSync('tem_partial_' + p + '.json', 'utf8')));
const out = [];
let ok = 0, tst = 0;
T.forEach((t, i) => {
  const cntSet = s => P.reduce((a, p) => a + [4, 5, 6, 7].reduce((u, b) => u + p.cnt[s][b][i], 0), 0);
  const want = t.faute >= 0 ? 1 + L.J.pairs.findIndex(p => p.pos === t.faute) : 0;
  const n = cntSet(want), n0 = cntSet(0);
  const pr = L.prepare(t.periodes, L.cribs(L.J.sets[want]));
  const testable = pr.force >= 4;
  let bh = -99; for (const p of P) if (p.best[i].hors > bh) bh = p.best[i].hors;
  if (testable) { tst++; if (n >= 1) ok++; }
  out.push(t.id + ' periodes ' + t.periodes.join(',') + ' jeu attendu ' + want + ' : testable ' + testable + ' ; systemes force>=4 coherents sur ce jeu ' + n + (t.faute >= 0 ? ' ; sur la base ' + n0 : '') + ' ; meilleure lecture hors mots connus ' + (bh > -99 ? bh.toFixed(2) : 'aucune'));
});
out.push('chemin de campagne : ' + ok + ' temoins retrouves sur ' + tst + ' testables');
fs.writeFileSync('tem_check_out.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
