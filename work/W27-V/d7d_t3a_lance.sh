#!/bin/bash
# d7d_t3a_lance.sh : session principale, vague 27. Lot T3a de E71 sous lettre perdue, avec verif_d7_t3a_d.js :
# (1) temoins de d7d_t3a_temoins.js au bon decalage et au decalage 0 (controle) ; (2) regression au decalage 0 sur les
# 21 textes (doit redonner work/W21-V/d7t3_k4_comptes.tsv) ; (3) decalages +1 et -1 sur les 21 textes.
# Un processus, environ 4 minutes. Sorties : work/W27-V/d7d_t3a_* ; verdict des temoins dans d7d_t3a_tem_verdict.txt.
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
for d in 1 -1; do for dd in $d 0; do W27_DELTA=$dd node work/W27-V/verif_d7_t3a_d.js work/W27-V/d7d_t3a_tem${d}_d${dd} work/W27-V/d7d_t3a_temoins_d${d}.txt > /dev/null; done; done
node -e "
const fs = require('fs'), s = require('./work/W27-V/d7d_t3a_temoins_secrets.json'); let out = 'temoins T3a lettre perdue -- ' + new Date().toLocaleString('fr-FR') + '\n', bons = 0;
for (const w of s) { const lit = d => fs.readFileSync('work/W27-V/d7d_t3a_tem' + w.delta + '_d' + d + '_systemes.tsv', 'utf8').trim().split('\n').slice(1).map(l => l.split('\t')).filter(f => f[0] === w.id);
  const vrai = f => f[1] === w.nom && +f[2] === w.p && +f[4] === w.wa && +f[5] === w.wb, a = lit(w.delta), b = lit(0), ok = a.some(vrai); if (ok) bons++;
  out += [w.id, 'delta ' + w.delta, 'g ' + w.g, w.nom, 'p ' + w.p, 'fenetres ' + w.wa + '/' + w.wb, ok ? 'RETROUVE (v ' + a.find(vrai)[3] + ')' : 'MANQUE', 'coherents au bon decalage ' + a.length, 'au decalage 0 ' + b.length + (b.some(vrai) ? ' (dont le vrai)' : '')].join(' ; ') + '\n'; }
out += 'retrouves : ' + bons + ' sur ' + s.length + '\n'; fs.writeFileSync('work/W27-V/d7d_t3a_tem_verdict.txt', out); process.stdout.write(out);"
for d in 0 1 -1; do W27_DELTA=$d node work/W27-V/verif_d7_t3a_d.js work/W27-V/d7d_t3a_k4_d${d} > /dev/null; tail -1 work/W27-V/d7d_t3a_k4_d${d}_log.txt; done
cmp work/W27-V/d7d_t3a_k4_d0_comptes.tsv work/W21-V/d7t3_k4_comptes.tsv && echo "regression decalage 0 : comptes IDENTIQUES a ceux de la vague 21"
