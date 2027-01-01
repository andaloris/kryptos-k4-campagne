#!/bin/bash
# work/W24-V/lance_agent_b1.sh : session principale, vague 24. Passe mes 4 temoins de la partie 1 de W24-B
# (w24b1_tem_U1..U4.txt : le temoin puis les 20 melanges) dans la COPIE du programme du sous-agent (work/W24-Vb/lot24.js,
# lot P1b = flux pg, jeu de base, p 1-12), puis cherche la cellule plantee dans res/TU*_k4cells.tsv.
# Usage : bash work/W24-V/lance_agent_b1.sh   Sortie : work/W24-V/w24b1_agent_verdict.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W24-Vb" || exit 1
for u in U1 U2 U3 U4; do node lot24.js run T$u pg 0 ../W24-V/w24b1_tem_$u.txt minutes=15 pmax=12 > run_T$u.log 2>&1; node lot24.js merge T$u pg 0 ../W24-V/w24b1_tem_$u.txt pmax=12 > merge_T$u.log 2>&1; done
{ echo "temoin : cellule plantee, lignes de res/T<temoin>_k4cells.tsv (flux type p tableau signe verifs melanges_coherents)"
  echo "U1 (a, std, s=+1, p=3, q=3, d=7) :";   awk -F'\t' '$1=="q3d7" && $3==3 && $4==0' res/TU1_k4cells.tsv
  echo "U2 (b, KRYPTOS, s=-1, p=5, q=5, d=25) :"; awk -F'\t' '$1=="q5d25" && $3==5 && $4==1' res/TU2_k4cells.tsv
  echo "U3 (c, KRYPTOS, s=+1, p=2, q=26, d=1) :"; awk -F'\t' '$1=="q26d1" && $3==2 && $4==1' res/TU3_k4cells.tsv
  echo "U4 (d, std, s=-1, p=7, q=1, d=12) :";  awk -F'\t' '$1=="q1d12" && $3==7 && $4==0' res/TU4_k4cells.tsv
  for u in U1 U2 U3 U4; do echo "$u : $(sed -n '3,4p' res/T${u}_resume.txt | cut -c1-170 | tr '\n' ' ')"; done; } > ../W24-V/w24b1_agent_verdict.txt
cat ../W24-V/w24b1_agent_verdict.txt
