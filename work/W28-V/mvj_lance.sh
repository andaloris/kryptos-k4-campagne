#!/bin/bash
# mvj_lance.sh : session principale, vague 28 (26/12). Lance mon recomptage a part (work/W28-V/verif_mv_j.js) des
# lots « masque + cle p 1-7 + fenetre » (RK, E50 lot 2) et « masque + cle p 1-7 + Gromark » (GR, E70 partie 1) sur
# K4 et les 20 melanges, pour les 25 jeux (0 = base, 1 a 24 = une lettre connue retiree). RK d'abord (rapide), puis
# GR en trois processus (jeux 0-8, 9-16, 17-24).
# Usage   : bash work/W28-V/mvj_lance.sh       (3 fils, de l'ordre de 15 minutes)
# Sorties : work/W28-V/mvj/<RK|GR>_j<jeu>_{textes,types,cells}.tsv et _log.txt ; mvj_lance.log ; mvj_fini.txt
cd "$(dirname "$0")/../.." || exit 1
L=work/W28-V/mvj_lance.log; echo "$(date '+%F %T') debut RK" > $L
for j in $(seq 0 24); do W28_JEU=$j node work/W28-V/verif_mv_j.js RK 0 0 20 work/W28-V/mvj/RK_j$j > /dev/null 2>> $L; done
echo "$(date '+%F %T') fin RK, debut GR" >> $L
( for j in $(seq 0 8); do W28_JEU=$j node work/W28-V/verif_mv_j.js GR 0 0 20 work/W28-V/mvj/GR_j$j > /dev/null 2>> $L; done ) &
( for j in $(seq 9 16); do W28_JEU=$j node work/W28-V/verif_mv_j.js GR 0 0 20 work/W28-V/mvj/GR_j$j > /dev/null 2>> $L; done ) &
( for j in $(seq 17 24); do W28_JEU=$j node work/W28-V/verif_mv_j.js GR 0 0 20 work/W28-V/mvj/GR_j$j > /dev/null 2>> $L; done ) &
wait
echo "$(date '+%F %T') fini" >> $L; date '+%F %T' > work/W28-V/mvj_fini.txt
