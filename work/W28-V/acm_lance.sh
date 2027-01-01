#!/bin/bash
# acm_lance.sh : session principale, vague 28 (26/12). Lance mon recomptage a part (work/W28-V/verif_acm.js) du lot
# « autocle en premier, masque, fenetre » (partie 2 de W28-A, 13 386 240 cellules par texte) sur K4 et les 20
# melanges, cellules a 4 verifications ou plus, en trois processus (textes 0-6, 7-13, 14-20).
# Usage   : bash work/W28-V/acm_lance.sh       (de l'ordre de 2 minutes)
# Sorties : work/W28-V/acm/RK_<a>_{textes,liste}.tsv et _log.txt ; acm_lance.log
cd "$(dirname "$0")/../.." || exit 1
L=work/W28-V/acm_lance.log; echo "$(date '+%F %T') debut" > $L
for a in 0 7 14; do ( W28_VMIN=4 node work/W28-V/verif_acm.js RK $a $((a+6)) work/W28-V/acm/RK_$a > /dev/null 2>> $L ) & done
wait; echo "$(date '+%F %T') fini" >> $L
