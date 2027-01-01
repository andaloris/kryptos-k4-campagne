#!/bin/sh
# lance_w25b_p1.sh : session principale, recomptage a part de la partie 1 de W25-B (jeux 25 et 26) avec mes trois
# programmes de la vague 24 adaptes (verif_w25b_b1.js : masque + cle + pas progressif, lot P1b, injectivite complete ;
# verif_w25b_b2.js : deux cles + pas sur une troisieme periode, lot P2a ; verif_w25b_b2b.js : une cle + deux pas, P2b).
# Usage   : sh work/W25-V/lance_w25b_p1.sh
# Sorties : work/W25-V/w25b_b1_j<jeu>_*, w25b_b2_j<jeu>_*, w25b_b2b_j<jeu>_* ; journal lance_w25b_p1.log
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
D=work/W25-V
echo "DEBUT $(date +%H:%M:%S)" > $D/lance_w25b_p1.log
for jd in "25 -1" "26 1"; do set -- $jd
  W25_DELTA=$2 node $D/verif_w25b_b2b.js $D/w25b_b2b_j$1 > /dev/null 2>> $D/lance_w25b_p1.log; echo "b2b jeu $1 fini $(date +%H:%M:%S)" >> $D/lance_w25b_p1.log
  W25_DELTA=$2 node $D/verif_w25b_b2.js $D/w25b_b2_j$1 > /dev/null 2>> $D/lance_w25b_p1.log; echo "b2 jeu $1 fini $(date +%H:%M:%S)" >> $D/lance_w25b_p1.log
  W25_DELTA=$2 X1B_INJ=1 node $D/verif_w25b_b1.js $D/w25b_b1_j$1 > /dev/null 2>> $D/lance_w25b_p1.log; echo "b1 jeu $1 fini $(date +%H:%M:%S)" >> $D/lance_w25b_p1.log
done
echo "FINI $(date +%H:%M:%S)" >> $D/lance_w25b_p1.log
