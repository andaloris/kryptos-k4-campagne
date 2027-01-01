#!/bin/bash
# W9-Q run5.sh : reprise de la partie 3 (étape 3 du coordinateur) avec recuit3.exe (note incrémentale).
# Pour chaque configuration type:période:mode : 5 témoins (mode complet = énumération complète ; mode vrai = solution
# partielle vraie seule), bruit sur 10 mélanges FAISABLES (parmi 200), puis K4. Plafond 1e6 solutions, I1 1500,
# K 100, R2 3, I2 60000, graine 3, 3 fils. Tranches de 29 min avec reprise par labels. Sortie : p3b_out.tsv.
# Lancer : bash run5.sh "1:16:complet 1:19:complet ..."
# Compteur : avancement_run5.txt (@p3b_out.tsv total ; une ligne de sortie par job, sauts compris).
cd "$(dirname "$0")"
CONFS=$1; tot=0
for c in $CONFS; do
  IFS=: read t p mode <<< "$c"
  node mkjobs.js $t $p 5 $((7100 + t)) > /dev/null
  cat jobs_tem_t$t.tsv > jobs5_tem_t${t}_p$p.tsv
  cat jobs_bruit_t$t.tsv jobs_k4_t$t.tsv > jobs5_nk_t${t}_p$p.tsv
  tot=$((tot + $(cat jobs5_tem_t${t}_p$p.tsv jobs5_nk_t${t}_p$p.tsv | wc -l)))
done
n0=$( [ -f p3b_out.tsv ] && wc -l < p3b_out.tsv || echo 0 )
printf '@p3b_out.tsv %d W9-Q partie 3 reprise (deja %d lignes)\n' $((tot + n0)) $n0 > avancement_run5.txt
for c in $CONFS; do
  IFS=: read t p mode <<< "$c"
  m=-; [ "$mode" = vrai ] && m=vrai
  for k in 1 2 3 4 5 6 7 8 9 10 11 12; do timeout 1750 ./recuit3.exe jobs5_tem_t${t}_p$p.tsv p3b_out.tsv 1000000 1500 100 3 60000 3 3 $m 10 && break; done
  for k in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do timeout 1750 ./recuit3.exe jobs5_nk_t${t}_p$p.tsv p3b_out.tsv 1000000 1500 100 3 60000 3 3 - 10 && break; done
done
echo FIN $(date)
