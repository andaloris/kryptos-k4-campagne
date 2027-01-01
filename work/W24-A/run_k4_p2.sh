#!/bin/bash
# W24-A run_k4_p2.sh : passes K4 + 20 melanges de la partie 2, lots T1..T7 puis T8 (AGG), 3 fils, priorite basse. Usage : bash work/W24-A/run_k4_p2.sh (depuis la racine)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
unset W24_LISTALL
T=work/W13-K/textes_nul.txt
date "+debut %H:%M:%S" > work/W24-A/run_k4_p2_log.txt
for L in AAA AAR ARR RRR AAG ARG RRG AGG; do
  s=$(date +%s)
  work/W24-A/w24a.exe p2 $L $T work/W24-A/k4_$L 3 >> work/W24-A/run_k4_p2_log.txt 2>&1
  e=$(date +%s)
  echo "$L fini : $((e-s)) s ($(date +%H:%M:%S))" >> work/W24-A/run_k4_p2_log.txt
done
echo FINI >> work/W24-A/run_k4_p2_log.txt
