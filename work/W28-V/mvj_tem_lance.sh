#!/bin/bash
# mvj_tem_lance.sh : session principale, vague 28 (26/12). Passe les temoins a une lettre fausse
# (work/W28-V/mvj_temoins_RK.txt et _GR.txt) dans work/W28-V/verif_mv_j.js, a chaque jeu utile : les jeux vrais des
# temoins de la famille et le jeu 0 (ou le vrai systeme ne doit PAS etre coherent). Puis ecrit le verdict.
# Usage   : bash work/W28-V/mvj_tem_lance.sh      (depuis n'importe ou ; 2 fils, de l'ordre de 3 minutes)
# Sorties : work/W28-V/mvj_tem_<RK|GR>_j<jeu>_{cells,textes,types}.tsv et _log.txt, mvj_tem_verdict.txt
cd "$(dirname "$0")/../.." || exit 1
( for j in 0 1 13 14 24; do W28_JEU=$j node work/W28-V/verif_mv_j.js RK 0 0 3 work/W28-V/mvj_tem_RK_j$j work/W28-V/mvj_temoins_RK.txt > /dev/null; done ) &
( for j in 0 6 19; do W28_JEU=$j node work/W28-V/verif_mv_j.js GR 0 0 3 work/W28-V/mvj_tem_GR_j$j work/W28-V/mvj_temoins_GR.txt > /dev/null; done ) &
( for j in 14 1; do W28_JEU=$j node work/W28-V/verif_mv_j.js GR 0 0 3 work/W28-V/mvj_tem_GR_j$j work/W28-V/mvj_temoins_GR.txt > /dev/null; done ) &
wait
node work/W28-V/mvj_tem_verdict.js > work/W28-V/mvj_tem_verdict.txt
