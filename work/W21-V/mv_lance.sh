#!/bin/bash
# work/W21-V/mv_lance.sh : session principale, vague 21. Lance le recomptage de W21-B (verif_mv.js) sur K4 + 20 melanges :
#   GR delta 0 (partie 1), GR delta +1 et -1 (D1a), puis RK delta 0 (regression E50 lot 2), RK +1 et -1 (D1b).
# Trois processus au plus a la fois, priorite normale de node. Sorties : work/W21-V/mv_k4_<GR|RK>_<delta>_*.tsv / _log.txt,
# fin signalee par work/W21-V/mv_fini.txt.
# Usage : bash work/W21-V/mv_lance.sh   (depuis la racine du dossier de campagne)
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
rm -f work/W21-V/mv_fini.txt
for d in 0 1 -1; do node work/W21-V/verif_mv.js GR $d 0 20 work/W21-V/mv_k4_GR_$d > /dev/null & done
wait
for d in 0 1 -1; do node work/W21-V/verif_mv.js RK $d 0 20 work/W21-V/mv_k4_RK_$d > /dev/null & done
wait
date '+%Y-%m-%d %H:%M:%S fini' > work/W21-V/mv_fini.txt
