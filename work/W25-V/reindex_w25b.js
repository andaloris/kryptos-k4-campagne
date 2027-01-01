// reindex_w25b.js : session principale (19/12). Les systemes coherents de K4 sous une lettre perdue ou ajoutee
// (partie 2 de W25-B, lots a une autocle ARR, ARG, AGG) sont-ils ceux de E80 (sans decalage) RE-INDEXES ?
// Raison attendue : si le lag L de l'autocle est assez grand pour que toutes les sources lues soient avant la zone 34-63
// (x - L < 34 pour toute lettre utilisable, soit L >= 40 + delta), la lettre perdue ne change rien d'autre que les
// indices : meme systeme que sans decalage avec le lag L - delta et des flux RK / Gromark decales d'un cran (un flux
// Gromark decale est encore un flux Gromark ; une fenetre decalee est encore une fenetre, sauf en bord de texte).
// Compare, pour K4 a 6 verifications ou plus, le multi-ensemble (flux, c, v, lag - delta, signe de l'autocle) de mes
// listes w25b_p2_<lot>_d<delta>_liste.tsv (lags >= 40 + delta) a celui de la liste sans decalage (vague 24 :
// work/W24-V/w24a2_k4_<lot>_liste.tsv ; a defaut w25b_p2_<lot>_d0_liste.tsv).
// Usage : node work/W25-V/reindex_w25b.js > work/W25-V/reindex_w25b.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t')).filter(x => x[0] === 'K4' && +x[4] >= 6);
const cle = (x, d) => { const m = /^AC(\d+)([+-])/.exec(x[6]); return [x[2], x[3], x[4], +m[1] - d, m[2]].join('|'); }, lag = x => +/^AC(\d+)/.exec(x[6])[1];
for (const lot of ['ARR', 'ARG', 'AGG']) { const f0 = fs.existsSync('work/W24-V/w24a2_k4_' + lot + '_liste.tsv') ? 'work/W24-V/w24a2_k4_' + lot + '_liste.tsv' : 'work/W25-V/w25b_p2_' + lot + '_d0_liste.tsv', L0 = lis(f0), M0 = new Map(); for (const x of L0) { const k = cle(x, 0); M0.set(k, (M0.get(k) || 0) + 1); }
  console.log('## ' + lot + ' : sans decalage, K4 a 6 verifications ou plus : ' + L0.length + ' systemes (' + f0 + ') ; lags ' + Math.min(...L0.map(lag)) + ' a ' + Math.max(...L0.map(lag)));
  for (const d of [1, -1]) { const f = 'work/W25-V/w25b_p2_' + lot + '_d' + d + '_liste.tsv'; if (!fs.existsSync(f)) { console.log('  delta ' + d + ' : non recompte'); continue; }
    const L = lis(f), grands = L.filter(x => lag(x) >= 40 + d), petits = L.filter(x => lag(x) < 40 + d), M = new Map(); for (const x of grands) { const k = cle(x, d); M.set(k, (M.get(k) || 0) + 1); }
    let communs = 0, seulsIci = 0, seulsRef = 0; for (const k of new Set([...M.keys(), ...M0.keys()])) { const a = M.get(k) || 0, b = M0.get(k) || 0; communs += Math.min(a, b); seulsIci += Math.max(0, a - b); seulsRef += Math.max(0, b - a); }
    console.log('  delta ' + d + ' : ' + L.length + ' systemes ; lag >= ' + (40 + d) + ' (re-indexables) : ' + grands.length + ', dont retrouves sans decalage : ' + communs + ' ; propres au decalage : ' + seulsIci + ' ; de E80 non retrouves : ' + seulsRef + ' ; lag < ' + (40 + d) + ' (vraiment nouveaux) : ' + petits.length + (petits.length ? ' [' + petits.map(x => 'v' + x[4] + ' ' + x[6]).slice(0, 6).join(' ; ') + ']' : '')); } }
