#!/bin/bash
# d7d_tem_lance.sh : session principale, vague 27. Passe les 8 temoins de d7d_temoins.js dans verif_d7_d.js, au bon
# decalage ET au decalage 0 (controle : sans le decalage, le temoin ne doit pas etre retrouve), sur une plage de 400
# fenetres autour de la vraie. Sorties : work/W27-V/d7d_tem_<id>_d<delta>_* ; verdict dans d7d_tem_verdict.txt.
# Usage : bash work/W27-V/d7d_tem_lance.sh
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
node -e "
const s = require('./work/W27-V/d7d_temoins_secrets.json'); let i = { '1': 0, '-1': 0 };
for (const w of s) { const a = Math.max(0, w.fenetre - 200), b = Math.min(17430, w.fenetre + 200), n = i[w.delta]++;
  for (const d of [w.delta, 0]) console.log(['W27_DELTA=' + d, 'node work/W27-V/verif_d7_d.js run', n, n, 'work/W27-V/d7d_tem_' + w.id + '_d' + d, 'work/W27-V/d7d_temoins_d' + w.delta + '.txt', 'RK', a, b, '> /dev/null'].join(' ')); }" > work/W27-V/d7d_tem_commandes.sh
bash work/W27-V/d7d_tem_commandes.sh
node -e "
const fs = require('fs'), s = require('./work/W27-V/d7d_temoins_secrets.json'); let out = 'temoins lettre perdue, verif_d7_d.js -- ' + new Date().toLocaleString('fr-FR') + '\n', bons = 0;
for (const w of s) { const lit = d => fs.readFileSync('work/W27-V/d7d_tem_' + w.id + '_d' + d + '_systemes.tsv', 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
  const a = lit(w.delta), b = lit(0), vrai = l => +l[1] === w.fenetre && +l[2] === w.v && +l[3] === w.pa && +l[4] === w.pb, ok = a.some(vrai);
  if (ok) bons++; out += [w.id, 'delta ' + w.delta, 'g ' + w.g, 'fenetre ' + w.fenetre, 'v ' + w.v, '(' + w.pa + ',' + w.pb + ')', 'effB ' + w.effB, ok ? 'RETROUVE' : 'MANQUE', 'coherents au bon decalage ' + a.length, 'au decalage 0 ' + b.length + (b.some(vrai) ? ' (dont le vrai)' : '')].join(' ; ') + '\n'; }
out += 'retrouves : ' + bons + ' sur ' + s.length + '\n'; fs.writeFileSync('work/W27-V/d7d_tem_verdict.txt', out); process.stdout.write(out);"
