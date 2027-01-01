#!/bin/bash
# lance_p3.sh -- session principale, 19/12. Recomptage partiel du lot cle-mot de W20-A avec verif_p3.js :
#   (a) mots de 8 lettres, K4 et les 20 melanges (le lot ou W20-A trouve ses deux cellules pour K4) ;
#   (b) tout le dictionnaire de 4 a 24 lettres, K4 seul.
# Sorties : work/W20-V/p3_D8_*, p3_K4_* ; horaire dans p3_horaire.txt. 3 fils.
cd "$(dirname "$0")/../.." || exit 1
H=work/W20-V/p3_horaire.txt
echo "$(date +%H:%M:%S) debut (a) 8-8, 21 textes" > $H
node work/W20-V/verif_p3.js 8-8 K4,M01,M02,M03,M04,M05,M06,M07,M08,M09,M10,M11,M12,M13,M14,M15,M16,M17,M18,M19,M20 work/W20-V/p3_D8 >> $H 2>&1
echo "$(date +%H:%M:%S) debut (b) 4-24, K4 seul" >> $H
node work/W20-V/verif_p3.js 4-24 K4 work/W20-V/p3_K4 >> $H 2>&1
echo "$(date +%H:%M:%S) FINI" >> $H
