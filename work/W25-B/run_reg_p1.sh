#!/bin/bash
# run_reg_p1.sh (W25-B) : REGRESSION R0 partie 1 : relance P1a et P1b sur le jeu 0 avec les copies de W25-B et compare a work/W24-B/res/.
# Usage : bash run_reg_p1.sh   Sorties : res/P1a_j0_*, res/P1b_j0_*, regcmp_p1_out.txt, run_reg_p1.log
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W25-B"
: > run_reg_p1.log
for lot in pgp:P1a pg:P1b; do src=${lot%%:*}; nm=${lot##*:}; tag=${nm}_j0
  echo "$(date +%H:%M:%S) debut $tag" >> run_reg_p1.log
  node lot24.js run $tag $src 0 ../W13-K/textes_nul.txt minutes=15 pmax=12 >> run_reg_p1.log 2>&1
  node lot24.js merge $tag $src 0 ../W13-K/textes_nul.txt pmax=12 > res/${tag}_merge_stdout.txt 2>&1
  echo "$(date +%H:%M:%S) fin $tag" >> run_reg_p1.log
done
echo FINI >> run_reg_p1.log
