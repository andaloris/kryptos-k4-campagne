#!/bin/bash
# work/W23-V/lance_b2.sh : session principale, vague 23. Recomptage des lots « fenetre » (places a, b, c) de verif_x1f.js
# sur K4 et les 3 premiers melanges, 3 processus en parallele ; a lancer apres le verdict des temoins.
# Usage : bash work/W23-V/lance_b2.sh     Sorties : work/W23-V/x1f_k4_B{a,b,c}_{cnt,cellules,log}, lance_b2.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 2
date +%H:%M:%S > work/W23-V/lance_b2.txt
for l in Ba Bb Bc; do node work/W23-V/verif_x1f.js $l work/W23-V/x1f_k4_$l 0 3 > /dev/null 2>&1 & done; wait
{ date +%H:%M:%S; cat work/W23-V/x1f_k4_Ba_log.txt work/W23-V/x1f_k4_Bb_log.txt work/W23-V/x1f_k4_Bc_log.txt; } >> work/W23-V/lance_b2.txt 2>&1
cat work/W23-V/lance_b2.txt
