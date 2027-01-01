#!/bin/bash
# W9-Q run4.sh : bruit élargi à 20 mélanges FAISABLES (parmi les 200 de work/W6-F/melanges.txt) pour QI-KRY, QII-std,
# QII-KRY p20, même budget et mêmes plafonds que pour K4 (I1 1500, K 100, R2 3, I2 60000, graine 3 ; plafond 1e6 pour
# QI-KRY comme son passage K4, 3e5 pour QII). Tranches de 29 min, reprise par labels. 3 fils.
# Compteur : avancement_run4.txt (@p3_out.tsv total).
cd "$(dirname "$0")"
n0=$(wc -l < p3_out.tsv); tot=0
for t in 1 2 3; do tot=$((tot + $(cut -f1 bruit20_t$t.tsv | grep -v -x -F -f <(cut -f1 p3_out.tsv) | wc -l))); done
printf '@p3_out.tsv %d W9-Q bruit p20 x20 (deja %d lignes)\n' $((n0 + tot)) $n0 > avancement_run4.txt
for t in 1 2 3; do
  cap=300000; [ $t = 1 ] && cap=1000000
  for k in 1 2 3 4 5 6 7 8 9 10; do timeout 1750 ./recuit2.exe bruit20_t$t.tsv p3_out.tsv $cap 1500 100 3 60000 3 3 - 20 && break; done
done
echo FIN $(date)
