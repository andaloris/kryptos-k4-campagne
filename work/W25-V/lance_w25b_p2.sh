#!/bin/sh
# lance_w25b_p2.sh : session principale (19/12). Recomptage a part de la partie 2 de W25-B (trois flux connus avec une
# lettre perdue ou ajoutee) par work/W25-V/verif_w25b_p2.js, en 7 chaines paralleles (un coeur chacune) :
#   R  : regression sans decalage (delta 0) contre mes comptes de la vague 24 : AAA, AAR, AAG (21 textes), ARR, ARG (2 textes)
#   A+ / A- : delta +1 / -1, lots AAA, AAR, AAG sur les 21 textes, puis ARR sur K4, M01, M02
#   G+ / G- : delta +1 / -1, lot ARG sur K4, M01, M02
#   H+ / H- : delta +1 / -1, lot AGG sur K4 seul
# Usage   : sh work/W25-V/lance_w25b_p2.sh
# Sorties : work/W25-V/w25b_p2_<lot>_d<delta>_cnt.tsv, _liste.tsv, _log.txt ; journal lance_w25b_p2.log
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
D=work/W25-V; P=$D/verif_w25b_p2.js; O=$D/w25b_p2; LOG=$D/lance_w25b_p2.log
echo "DEBUT $(date +%H:%M:%S)" > $LOG
( for l in AAA AAR AAG; do node $P 0 $l $O > /dev/null 2>> $LOG; done; node $P 0 ARR $O - 0 2 > /dev/null 2>> $LOG; node $P 0 ARG $O - 0 2 > /dev/null 2>> $LOG; echo "R fini $(date +%H:%M:%S)" >> $LOG ) &
for d in 1 -1; do
  ( for l in AAA AAR AAG; do node $P $d $l $O > /dev/null 2>> $LOG; done; echo "A delta $d petits lots finis $(date +%H:%M:%S)" >> $LOG; node $P $d ARR $O - 0 3 > /dev/null 2>> $LOG; echo "A delta $d fini $(date +%H:%M:%S)" >> $LOG ) &
  ( node $P $d ARG $O - 0 3 > /dev/null 2>> $LOG; echo "G delta $d fini $(date +%H:%M:%S)" >> $LOG ) &
  ( node $P $d AGG $O - 0 1 > /dev/null 2>> $LOG; echo "H delta $d fini $(date +%H:%M:%S)" >> $LOG ) &
done
wait
echo "FINI $(date +%H:%M:%S)" >> $LOG
