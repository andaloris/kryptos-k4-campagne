#!/bin/bash
# work/W24-V/lance_w24c.sh : session principale, vague 24. Lance mon recomptage de W24-C (verif_w24c.js) sur K4 et les
# 20 melanges, deltas +1 et -1, en 3 processus au plus : (1) M_GRAC delta +1 ; (2) M_GRAC delta -1 ; (3) les 13 autres
# lots, deux deltas. Usage : bash work/W24-V/lance_w24c.sh   Sorties : work/W24-V/w24c_k4_<lot>_d<delta>_{cnt,k4v4}.tsv,
# _log.txt ; journal work/W24-V/lance_w24c.log (FINI en derniere ligne).
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
P=work/W24-V/w24c_k4; LOG=work/W24-V/lance_w24c.log; echo "debut $(date +%H:%M:%S)" > $LOG
( node work/W24-V/verif_w24c.js 1 M_GRAC $P > /dev/null 2>&1; echo "fin M_GRAC d1 $(date +%H:%M:%S)" >> $LOG ) &
( node work/W24-V/verif_w24c.js -1 M_GRAC $P > /dev/null 2>&1; echo "fin M_GRAC d-1 $(date +%H:%M:%S)" >> $LOG ) &
( for d in 1 -1; do for lot in P_AC P_ACAC P_ACPG M_PGAC P_PG P_RK P_GR C_PG C_RK C_GR P_ACRK M_RKAC P_ACGR; do node work/W24-V/verif_w24c.js $d $lot $P > /dev/null 2>&1; echo "fin $lot d$d $(date +%H:%M:%S)" >> $LOG; done; done ) &
wait; echo "FINI $(date +%H:%M:%S)" >> $LOG
