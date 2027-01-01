#!/bin/bash
# W17-B rejouer_temoins.sh : rejoue tous les temoins plantes (temoins_<lot>.txt, jeu de base) avec le solveur FINAL, puis verif_temoins.js. Usage : bash work/W17-B/rejouer_temoins.sh
cd "C:/Users/utilisateur/Desktop/k4-campagne"
node work/W17-B/chiffreur.js > /dev/null
: > work/W17-B/rejeu_temoins.txt
for L in B1 B2 B3 B4 B5 B6 R0 R1 R2; do
  P=work/W17-B/rej_$L; rm -f ${P}_*
  case $L in R0) PM=52;; R1) PM=24;; R2) PM=1;; *) PM=20;; esac
  ./work/W17-B/solveur.exe run $L 0 $P work/W17-B/temoins_$L.txt $PM 3
  node work/W17-B/verif_temoins.js $L $P >> work/W17-B/rejeu_temoins.txt
done
