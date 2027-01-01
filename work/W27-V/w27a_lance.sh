#!/bin/bash
# w27a_lance.sh : session principale, vague 27 (19/12). Lance mon controle a part du lot A de W27-A
# (work/W27-V/verif_w27a_naif.js : enumeration naive des cles, periodes 1 a 3) sur K4 et les 20 melanges, aux
# decalages +1 et -1 (deux processus), puis la regression au decalage 0. Compare cellule par cellule au fichier
# binaire du sous-agent (work/W27-A/res/lotA_d<delta>.bin).
# Usage   : bash work/W27-V/w27a_lance.sh      (depuis la racine de la campagne ; environ 4 minutes, 2 fils)
# Sorties : work/W27-V/w27a_k4_d1_{coh.tsv,log.txt}, w27a_k4_d-1_*, w27a_k4_d0_*, w27a_lance.log, w27a_fini.txt
cd "$(dirname "$0")/../.." || exit 1
echo "debut $(date +%H:%M:%S)" > work/W27-V/w27a_lance.log
node work/W27-V/verif_w27a_naif.js 1 0 20 work/W27-V/w27a_k4_d1 > /dev/null 2>> work/W27-V/w27a_lance.log &
node work/W27-V/verif_w27a_naif.js -1 0 20 work/W27-V/w27a_k4_d-1 > /dev/null 2>> work/W27-V/w27a_lance.log &
wait
node work/W27-V/verif_w27a_naif.js 0 0 20 work/W27-V/w27a_k4_d0 > /dev/null 2>> work/W27-V/w27a_lance.log
echo "fin $(date +%H:%M:%S)" >> work/W27-V/w27a_lance.log
date +%H:%M:%S > work/W27-V/w27a_fini.txt
