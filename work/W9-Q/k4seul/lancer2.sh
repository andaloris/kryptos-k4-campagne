#!/bin/bash
# W9-Q k4seul/lancer2.sh : faisabilité de K4 (jeu de base seul) en QIII-S, p 16, 19, 24, 25, limite 1e9 noeuds,
# 10 minutes au plus par période (timeout 600 s ; sans ligne de sortie = indéterminé). 1 fil.
# Sortie : k4seul/faisab2.tsv (type p jeu chiffre res noeuds) ; compteur k4seul/fait2.txt (1 ligne par période tentée).
cd "$(dirname "$0")"
for p in 16 19 24 25; do
  mkdir -p p$p; timeout 600 ../faisab.exe k4 k4.txt jeu0.txt p$p/faisab.tsv 1 5 $p $p 1000000000
  if [ -f p$p/faisab.tsv ]; then cat p$p/faisab.tsv >> faisab2.tsv; else echo "5 $p 0 0 indetermine(600s)" >> faisab2.tsv; fi
  echo "$p $(date +%H:%M)" >> fait2.txt
done
