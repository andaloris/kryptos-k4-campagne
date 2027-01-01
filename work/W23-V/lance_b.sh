#!/bin/bash
# work/W23-V/lance_b.sh : session principale, vague 23. Attend la fin des 3 passages de temoins « fenetre » (places a, b,
# c) de verif_x1f.js, rend leur verdict, et SEULEMENT si les 6 temoins sont retrouves lance le recomptage des trois lots
# sur K4 et les 3 premiers melanges (3 processus en parallele). Sinon s'arrete sans toucher a K4.
# Usage : bash work/W23-V/lance_b.sh      Sorties : work/W23-V/x1f_tem_verdict.txt, work/W23-V/x1f_k4_B{a,b,c}_*, lance_b.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 2
for n in $(seq 1 240); do ok=1; for l in Ba Bb Bc; do grep -q "^non resolues" work/W23-V/x1f_tem${l}_log.txt 2>/dev/null || ok=0; done; [ $ok = 1 ] && break; sleep 5; done
{ date +%H:%M:%S; cat work/W23-V/x1f_temBa_log.txt work/W23-V/x1f_temBb_log.txt work/W23-V/x1f_temBc_log.txt; } > work/W23-V/lance_b.txt 2>&1
node work/W23-V/x1f_tem_verdict.js Ba,Bb,Bc >> work/W23-V/lance_b.txt 2>&1 || { echo "ARRET : temoin manquant, K4 non lance" >> work/W23-V/lance_b.txt; cat work/W23-V/lance_b.txt; exit 1; }
echo "temoins retrouves : lancement sur K4 et M01-M03 a $(date +%H:%M:%S)" >> work/W23-V/lance_b.txt
for l in Ba Bb Bc; do node work/W23-V/verif_x1f.js $l work/W23-V/x1f_k4_$l 0 3 > /dev/null 2>&1 & done; wait
{ date +%H:%M:%S; cat work/W23-V/x1f_k4_Ba_log.txt work/W23-V/x1f_k4_Bb_log.txt work/W23-V/x1f_k4_Bc_log.txt; } >> work/W23-V/lance_b.txt 2>&1
cat work/W23-V/lance_b.txt
