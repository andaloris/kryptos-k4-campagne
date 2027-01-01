#!/bin/bash
# W9-Q run3.sh : partie 3, lance recuit2.exe sur une liste de configurations (type:periodes), par tranches de 29 min
# avec reprise (les labels déjà écrits dans p3_out.tsv sont sautés).
# Lancer : bash run3.sh <nfils> <I1> "0:16,19 1:16,19,20 ..." [vrai] [plafond=300000]   (vrai : témoins traités sur leur solution partielle vraie)
# Compteur : avancement_recuit2.txt (@p3_out.tsv total), total = nombre de lignes de jobs (une ligne de sortie par job).
cd "$(dirname "$0")"
NF=$1; I1=$2; CONFS=$3; MODE=$4; CAP=${5:-300000}
for c in $CONFS; do
  t=${c%%:*}; ps=${c#*:}
  node mkjobs.js $t $ps 5 $((7000 + t)) > /dev/null
  f=jobs_p3_t${t}_$(echo $ps | tr ',' '_').tsv
  cat jobs_tem_t$t.tsv jobs_k4_t$t.tsv jobs_bruit_t$t.tsv > $f
done
tot=0; for c in $CONFS; do t=${c%%:*}; ps=${c#*:}; f=jobs_p3_t${t}_$(echo $ps | tr ',' '_').tsv; tot=$((tot + $(wc -l < $f))); done
done0=$( [ -f p3_out.tsv ] && wc -l < p3_out.tsv || echo 0 )
printf '@p3_out.tsv %d W9-Q partie 3 recuit2 (deja %d lignes avant ce lancement)\n' $((tot + done0)) $done0 > avancement_recuit2.txt
for c in $CONFS; do
  t=${c%%:*}; ps=${c#*:}; f=jobs_p3_t${t}_$(echo $ps | tr ',' '_').tsv
  for k in 1 2 3 4 5 6 7 8; do
    timeout 1750 ./recuit2.exe $f p3_out.tsv $CAP $I1 100 3 60000 $NF 3 $MODE && break
  done
done
echo FIN $(date)
