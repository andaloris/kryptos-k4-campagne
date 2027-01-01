#!/bin/bash
# work/W23-V/lance_d.sh : session principale, vague 23. Enchaine (1) les 4 temoins Gromark de verif_x1f.js, chacun a son
# decalage seul, en parallele ; (2) le verdict ; (3) SEULEMENT si tous les temoins sont retrouves, le recomptage de K4
# pour le lot Dc (Gromark avant le masque), decalages 1 a 12, en trois processus (1-4, 5-8, 9-12).
# Sorties : work/W23-V/x1f_temD_<id>_*, x1f_tem_d_verdict.txt, x1f_k4_Dc_L<plage>_*, lance_d.txt (journal).
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 2
J=work/W23-V/lance_d.txt; echo "$(date +%T) debut temoins" > $J
node work/W23-V/x1f_temoins_d.js >> $J 2>&1 || exit 3
X1F_SEUIL=1 node work/W23-V/verif_x1f.js Dc work/W23-V/x1f_temD_XD1 0 0 work/W23-V/x1f_tem_XD1.txt 9 > /dev/null 2>&1 &
X1F_SEUIL=1 node work/W23-V/verif_x1f.js Dc work/W23-V/x1f_temD_XD2 0 0 work/W23-V/x1f_tem_XD2.txt 4 > /dev/null 2>&1 &
X1F_SEUIL=1 node work/W23-V/verif_x1f.js Da work/W23-V/x1f_temD_XD3 0 0 work/W23-V/x1f_tem_XD3.txt 6 > /dev/null 2>&1 &
X1F_SEUIL=1 node work/W23-V/verif_x1f.js Db work/W23-V/x1f_temD_XD4 0 0 work/W23-V/x1f_tem_XD4.txt 3 > /dev/null 2>&1 &
wait; echo "$(date +%T) fin temoins" >> $J
node work/W23-V/x1f_tem_d_verdict.js >> $J 2>&1 || { echo "$(date +%T) ARRET : temoin manquant, K4 non lance" >> $J; exit 1; }
echo "$(date +%T) debut K4 Dc" >> $J
for p in 1-4 5-8 9-12; do node work/W23-V/verif_x1f.js Dc work/W23-V/x1f_k4_Dc_L$p 0 0 - $p > /dev/null 2>&1 & done
wait; echo "$(date +%T) fin K4 Dc" >> $J
