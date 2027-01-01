#!/bin/sh
# lance_w25a.sh : session principale, verification de W25-A, deux chaines en parallele (3 fils chacune) :
#   chaine 1 : le programme du sous-agent (copie dans work/W25-Va) sur MES 8 temoins, lots L1 puis L2 entiers ;
#   chaine 2 : mon programme (verif_w25a.js) sur les lots L1 puis L2 entiers : K4, 5 melanges, mes 4 temoins du lot.
# Usage   : sh work/W25-V/lance_w25a.sh
# Sorties : work/W25-Va/verifp_L*_* ; work/W25-V/verif_w25a_k4_L1.txt, _L2.txt, verif_w25a_exe.txt ; journal lance_w25a.log
R="C:/Users/utilisateur/Desktop/k4-campagne"
cd "$R" || exit 1
D=work/W25-V
echo "DEBUT $(date +%H:%M:%S)" > $D/lance_w25a.log
( cd work/W25-Va && ./w25a.exe run verifp_L1 ../W25-V/verif_w25a_temoins_L1.txt L1 > verifp_L1_sortie.txt 2>&1 ; echo "exe L1 fini $(date +%H:%M:%S)" >> "$R/$D/lance_w25a.log" ; ./w25a.exe run verifp_L2 ../W25-V/verif_w25a_temoins_L2.txt L2 > verifp_L2_sortie.txt 2>&1 ; echo "exe L2 fini $(date +%H:%M:%S)" >> "$R/$D/lance_w25a.log" ; cd "$R" && node $D/verif_w25a.js exe > $D/verif_w25a_exe.txt 2>&1 ) &
( node $D/verif_w25a.js k4 L1 > $D/verif_w25a_k4_L1.txt 2>&1 ; echo "moi L1 fini $(date +%H:%M:%S)" >> $D/lance_w25a.log ; node $D/verif_w25a.js k4 L2 > $D/verif_w25a_k4_L2.txt 2>&1 ; echo "moi L2 fini $(date +%H:%M:%S)" >> $D/lance_w25a.log ) &
wait
echo "FINI $(date +%H:%M:%S)" >> $D/lance_w25a.log
