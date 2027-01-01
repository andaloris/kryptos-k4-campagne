#!/bin/bash
# work/W24-V/lance_w24a2.sh : session principale, vague 24. Lance mon recomptage de la partie 2 de W24-A
# (verif_w24a2.js) sur K4 et les 20 melanges, en 3 processus au plus : (1) AAA, AAR, AAG, ARR, ARG (21 textes) puis AGG
# textes 0-6 ; (2) AGG textes 7-13 ; (3) AGG textes 14-20. Usage : bash work/W24-V/lance_w24a2.sh
# Sorties : work/W24-V/w24a2_k4_<lot>[_t<premier>]_{cnt,liste}.tsv, _log.txt ; journal work/W24-V/lance_w24a2.log.
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
P=work/W24-V/w24a2_k4; LOG=work/W24-V/lance_w24a2.log; echo "debut $(date +%H:%M:%S)" > $LOG
( for lot in AAA AAR AAG ARR ARG; do node work/W24-V/verif_w24a2.js $lot $P > /dev/null 2>&1; echo "fin $lot $(date +%H:%M:%S)" >> $LOG; done; node work/W24-V/verif_w24a2.js AGG $P - 0 7 > /dev/null 2>&1; echo "fin AGG 0-6 $(date +%H:%M:%S)" >> $LOG ) &
( node work/W24-V/verif_w24a2.js AGG $P - 7 7 > /dev/null 2>&1; echo "fin AGG 7-13 $(date +%H:%M:%S)" >> $LOG ) &
( node work/W24-V/verif_w24a2.js AGG $P - 14 7 > /dev/null 2>&1; echo "fin AGG 14-20 $(date +%H:%M:%S)" >> $LOG ) &
wait; echo "FINI $(date +%H:%M:%S)" >> $LOG
