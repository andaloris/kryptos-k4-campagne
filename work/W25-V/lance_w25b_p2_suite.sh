#!/bin/sh
# lance_w25b_p2_suite.sh : session principale (19/12). Suite du recomptage a part de la partie 2 de W25-B
# (verif_w25b_p2.js) sur les melanges que la premiere passe (lance_w25b_p2.sh) n'a pas faits :
#   ARR : textes 3 a 20 (M03-M20) ; ARG : textes 3 a 20 ; AGG : textes 1 a 6 (M01-M06), en deux chaines de 3 ;
#   aux deux deltas (+1 lettre omise, -1 lettre en trop). 8 processus d'un coeur.
# Usage   : sh work/W25-V/lance_w25b_p2_suite.sh
# Sorties : work/W25-V/w25b_p2_<lot>_d<delta>_t<premier>_cnt.tsv, _log.txt ; journal lance_w25b_p2_suite.log
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
D=work/W25-V; P=$D/verif_w25b_p2.js; O=$D/w25b_p2; LOG=$D/lance_w25b_p2_suite.log
echo "DEBUT $(date +%H:%M:%S)" > $LOG
for d in 1 -1; do
  ( node $P $d ARR $O - 3 18 > /dev/null 2>> $LOG; echo "ARR delta $d fini $(date +%H:%M:%S)" >> $LOG ) &
  ( node $P $d ARG $O - 3 18 > /dev/null 2>> $LOG; echo "ARG delta $d fini $(date +%H:%M:%S)" >> $LOG ) &
  ( node $P $d AGG $O - 1 3 > /dev/null 2>> $LOG; echo "AGG delta $d textes 1-3 fini $(date +%H:%M:%S)" >> $LOG ) &
  ( node $P $d AGG $O - 4 3 > /dev/null 2>> $LOG; echo "AGG delta $d textes 4-6 fini $(date +%H:%M:%S)" >> $LOG ) &
done
wait
echo "FINI $(date +%H:%M:%S)" >> $LOG
