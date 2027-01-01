#!/bin/bash
# W24-A run_naif.sh : controle naif pour chaque lot (portee reduite limR limG), solveur et naif sur K4 + 2 melanges + temoin de portee reduite. Usage : bash work/W24-A/run_naif.sh <lot> <limR> <limG>
cd "C:/Users/utilisateur/Desktop/k4-campagne"
export W24_LISTALL=1
L=$1; R=$2; G=$3
head -3 work/W13-K/textes_nul.txt > work/W24-A/naif_${L}_textes.txt
grep "^N_${L}	" work/W24-A/temoins_naif.txt >> work/W24-A/naif_${L}_textes.txt
node work/W24-A/naif24.js $L work/W24-A/naif_${L}_textes.txt $R $G work/W24-A/naif_${L}_sortie.txt
work/W24-A/w24a.exe p2 $L work/W24-A/naif_${L}_textes.txt work/W24-A/naif_${L}_solveur 3 $R $G
node work/W24-A/cmp24.js work/W24-A/naif_${L}_sortie.txt work/W24-A/naif_${L}_solveur work/W24-A/naif_${L}_cmp.txt
