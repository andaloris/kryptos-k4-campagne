#!/bin/bash
# lancer_lots.sh -- W20-B : passes K4 puis lots complets (K4 + 20 melanges) Q1 et Q2 ; un processus a la fois, 3 fils, priorite basse.
# Usage : ./lancer_lots.sh k4      (passe K4 seule sur tous les lots)    ./lancer_lots.sh tout   (21 textes, lots rall, mc, w5clo, w5c8 en 2 tranches)
cd /c/Users/utilisateur/Desktop/k4-campagne/work/W20-B
mode=$1
run() { # nom, args...
  nom=$1; shift
  echo "$nom debut $(date)" >> horaire_lots_$mode.txt
  ./w20b.exe q12 "$@" out=${mode}_$nom > /dev/null 2> ${mode}_$nom.err
  echo "$nom fin $(date)" >> horaire_lots_$mode.txt
}
T=""; if [ "$mode" == "k4" ]; then T="texts=0"; fi
for Q in 1 2; do
  run Q${Q}_rall Q=$Q set=rall $T
  run Q${Q}_mc Q=$Q set=mc $T
done
for Q in 1 2; do
  run Q${Q}_w5clo Q=$Q set=w5clo $T
done
T8=$T; if [ "$mode" == "tout" ]; then T8="texts=0,1,2,3,4,5"; fi   # amendement 1 du plan : largeur 8 sur K4 + M01-M05 seulement
for Q in 1 2; do
  run Q${Q}_w5c8a Q=$Q set=w5c8 pfrom=0 pcount=80624 $T8
  run Q${Q}_w5c8b Q=$Q set=w5c8 pfrom=80624 pcount=80624 $T8
done
echo "FINI $(date)" >> horaire_lots_$mode.txt
