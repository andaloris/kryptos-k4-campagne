#!/bin/bash
# W24-A run_temoins_p2.sh : rejoue les temoins de la partie 2, lot par lot (W24_LISTALL=1), puis verifie avec verif24.js.
# Usage : bash work/W24-A/run_temoins_p2.sh <lot> [<lot> ...]   (depuis la racine du projet)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
export W24_LISTALL=1
for L in "$@"; do
  awk -F"\t" -v L="$L" '$1 ~ "^" L "_[0-9]+$"' work/W24-A/temoins_p2.txt > work/W24-A/tem_p2_${L}_textes.txt
  s=$(date +%s)
  work/W24-A/w24a.exe p2 $L work/W24-A/tem_p2_${L}_textes.txt work/W24-A/tem_p2_${L} 3
  e=$(date +%s)
  echo "$L : $((e-s)) s pour $(wc -l < work/W24-A/tem_p2_${L}_textes.txt) temoins" >> work/W24-A/tem_p2_durees.txt
  node work/W24-A/verif24.js p2 $L work/W24-A/tem_p2_${L} work/W24-A/tem_p2_${L}_verif.txt > /dev/null
done
