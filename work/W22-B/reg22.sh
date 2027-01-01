#!/bin/bash
# W22-B reg22.sh : regression delta = 0 (jeu 0) de w22.exe sur K4 + 20 melanges, lots B1-B5, G1, G2. Sorties : reg/reg_<lot>_cnt.tsv (comparees ensuite par comparer22.js).
# Usage : bash work/W22-B/reg22.sh   (lance depuis la racine du projet)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
for L in B1 B3 B4 B2 B5 G2 G1; do
  rm -f work/W22-B/reg/reg_${L}_cnt.tsv work/W22-B/reg/reg_${L}_hits.tsv
  s=$(date +%s)
  work/W22-B/w22.exe run $L 0 work/W22-B/reg/reg_$L work/W13-K/textes_nul.txt 20 3
  echo "$L $(( $(date +%s) - s )) s" >> work/W22-B/reg/reg_durees.txt
done
echo FINI >> work/W22-B/reg/reg_durees.txt
