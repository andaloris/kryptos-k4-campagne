#!/bin/bash
# run_p1_shift.sh (W25-B) : PARTIE 1 : passes P1a, P1b (lot24.js) et P2a, P2b (run25b.js) sur les jeux decales 25 et 26, K4 + 20 melanges. Usage : bash run_p1_shift.sh
# Sorties : res/<lot>_j<jeu>_*.tsv/.txt ; res/P2a_j25_26_*, res/P2b_j25_26_* ; run_p1_shift.log
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W25-B"
: > run_p1_shift.log
for j in 25 26; do
  for lot in pgp:P1a pg:P1b; do src=${lot%%:*}; nm=${lot##*:}; tag=${nm}_j$j
    echo "$(date +%H:%M:%S) debut $tag" >> run_p1_shift.log
    node lot24.js run $tag $src $j ../W13-K/textes_nul.txt minutes=15 pmax=12 >> run_p1_shift.log 2>&1
    node lot24.js merge $tag $src $j ../W13-K/textes_nul.txt pmax=12 > res/${tag}_merge_stdout.txt 2>&1
    echo "$(date +%H:%M:%S) fin $tag" >> run_p1_shift.log
  done
done
for lot in P2a P2b; do echo "$(date +%H:%M:%S) debut $lot" >> run_p1_shift.log; node run25b.js $lot 25 26 0 20 res/${lot}_j25_26 4 >> run_p1_shift.log 2>&1; echo "$(date +%H:%M:%S) fin $lot" >> run_p1_shift.log; done
echo FINI >> run_p1_shift.log
