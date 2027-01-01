#!/bin/bash
# p2_tem_lance.sh : session principale, vague 27. Passe les 8 temoins de p2_temoins.js dans verif_p2.js (decalages
# restreints a ceux du temoin, liste des v >= 4) et dit si le vrai systeme est retrouve et si sa lecture est juste.
# Sorties : work/W27-V/p2_tem_<id>_* ; verdict dans work/W27-V/p2_tem_verdict.txt. Usage : bash work/W27-V/p2_tem_lance.sh
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
node -e "const s = require('./work/W27-V/p2_temoins_secrets.json'); for (const w of s) console.log('W27_VLISTE=4 W27_LAGS=' + w.lags.join(',') + ' node work/W27-V/verif_p2.js ' + w.lot + ' ' + w.n + ' ' + w.n + ' work/W27-V/p2_tem_' + w.id + ' work/W27-V/p2_temoins.txt > /dev/null');" > work/W27-V/p2_tem_commandes.sh
bash work/W27-V/p2_tem_commandes.sh
node -e "
const fs = require('fs'), s = require('./work/W27-V/p2_temoins_secrets.json'); let out = 'temoins partie 2, verif_p2.js -- ' + new Date().toLocaleString('fr-FR') + '\n', bons = 0;
for (const w of s) { const L = fs.readFileSync('work/W27-V/p2_tem_' + w.id + '_sys.tsv', 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
  const v = L.find(f => f[1] === w.nom && f[2] === w.arr && f[3] === w.fluxA && f[4] === w.fluxB && +f[5] === w.p); let lect = '';
  if (v) { let bon = 0, faux = 0; for (let i = 0; i < 97; i++) if (v[10][i] !== '.') { if (v[10][i] === w.clair[i]) bon++; else faux++; } lect = 'v ' + v[6] + ' ; lecture ' + bon + ' justes, ' + faux + ' fausses ; note ' + v[9]; if (!faux) bons++; }
  out += [w.id, w.lot, w.nom, w.arr, w.fluxA, w.fluxB, 'p ' + w.p, v ? 'RETROUVE ; ' + lect : 'MANQUE', 'coherents listes ' + L.length].join(' ; ') + '\n'; }
out += 'retrouves avec lecture juste : ' + bons + ' sur ' + s.length + '\n'; fs.writeFileSync('work/W27-V/p2_tem_verdict.txt', out); process.stdout.write(out);"
