#!/bin/bash
# run_rgg.sh (W25-B) : PARTIE 3, tranche de 3 textes pour le lot RGG (RK x GR x GR, c libre, jeu de base, delta 0). Usage : bash run_rgg.sh <nom tranche> <fichier textes>   Sortie : res/rgg_<nom>_{cnt,hits,k4_v4,avancement} ; run_rgg_<nom>.log
cd "C:/Users/utilisateur/Desktop/k4-campagne"
export W24_LISTALL=1
LOG=work/W25-B/run_rgg_$1.log; echo "$(date +%H:%M:%S) debut RGG tranche $1" > $LOG
work/W25-B/w25b.exe p2 RGG $2 work/W25-B/res/rgg_$1 3 >> $LOG 2>&1
echo "$(date +%H:%M:%S) fin tranche $1" >> $LOG
