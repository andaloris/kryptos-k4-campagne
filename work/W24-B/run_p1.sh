#!/bin/bash
# run_p1.sh (W24-B) : passes de la partie 1 (lots P1a = flux pgp, P1b = flux pg) sur K4 + 20 melanges, jeux 0 a 24, p 1..12, puis fusion. Usage : bash run_p1.sh [jeuDe jeuA]  Sorties : res/<tag>_*.tsv/.txt, log run_p1.log
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W24-B"
A=${1:-0}; B=${2:-24}; : > run_p1.log
for j in $(seq $A $B); do
  for lot in pgp:P1a pg:P1b; do src=${lot%%:*}; nm=${lot##*:}; tag=${nm}_j$j
    echo "$(date +%H:%M:%S) debut $tag" >> run_p1.log
    node lot24.js run $tag $src $j ../W13-K/textes_nul.txt minutes=15 pmax=12 >> run_p1.log 2>&1
    node lot24.js merge $tag $src $j ../W13-K/textes_nul.txt pmax=12 > res/${tag}_merge_stdout.txt 2>&1
    echo "$(date +%H:%M:%S) fin $tag" >> run_p1.log
  done
done
echo FINI >> run_p1.log
