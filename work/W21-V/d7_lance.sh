#!/bin/bash
# work/W21-V/d7_lance.sh : session principale, vague 21. Lance le recomptage du lot T1 de W21-C (verif_d7.js : deux cles
# libres + une fenetre, tableaux differents par etage) sur K4 et les 20 melanges, en 3 processus de 7 textes.
# Sorties : work/W21-V/d7_k4_{a,b,c}_comptes.tsv, _systemes.tsv, _log.txt ; fin signalee par work/W21-V/d7_fini.txt.
# Usage : bash work/W21-V/d7_lance.sh   (depuis la racine du dossier de campagne ; environ 15 minutes)
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
rm -f work/W21-V/d7_fini.txt
node work/W21-V/verif_d7.js run 0 6 work/W21-V/d7_k4_a > /dev/null &
node work/W21-V/verif_d7.js run 7 13 work/W21-V/d7_k4_b > /dev/null &
node work/W21-V/verif_d7.js run 14 20 work/W21-V/d7_k4_c > /dev/null &
wait
date '+%Y-%m-%d %H:%M:%S fini' > work/W21-V/d7_fini.txt
