#!/bin/bash
# W17-B run_k4.sh : passes K4 + 20 melanges (work/W13-K/textes_nul.txt), jeux 0-24, tous les lots et les regressions. Usage : bash work/W17-B/run_k4.sh (depuis la racine)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
S=work/W17-B/solveur.exe; T=work/W13-K/textes_nul.txt
date "+debut %H:%M:%S" > work/W17-B/run_k4_log.txt
$S run R0 0 work/W17-B/k4_R0 $T 52 3 >> work/W17-B/run_k4_log.txt 2>&1
$S run R1 0 work/W17-B/k4_R1 $T 24 3 >> work/W17-B/run_k4_log.txt 2>&1
$S run R2 0 work/W17-B/k4_R2 $T 1 3 >> work/W17-B/run_k4_log.txt 2>&1
date "+regressions finies %H:%M:%S" >> work/W17-B/run_k4_log.txt
for L in B1 B3 B4 B2 B5 B6; do
  $S run $L 0-24 work/W17-B/k4_$L $T 20 3 >> work/W17-B/run_k4_log.txt 2>&1
  date "+$L fini %H:%M:%S" >> work/W17-B/run_k4_log.txt
done
echo FINI >> work/W17-B/run_k4_log.txt
