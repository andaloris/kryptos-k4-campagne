#!/bin/bash
# W27-B run_p1a.sh : passes K4 + 20 melanges de E75 (C1-C5) aux jeux 25 et 26, au plus 3 processus a la fois. Usage : bash run_p1a.sh   Sorties : res/k4_<lot>_j<jeu>_*, run_p1a_log.txt
cd "$(dirname "$0")"; L=run_p1a_log.txt
job() { lot=$1; jeu=$2; echo "$(date +%H:%M:%S) debut $lot $jeu" >> $L; node run27.js $lot $jeu 0 20 res/k4_${lot}_j$jeu > res/k4_${lot}_j$jeu.log 2>&1; echo "$(date +%H:%M:%S) fin $lot $jeu" >> $L; }
for jeu in 25 26; do
  job C1 $jeu & job C2 $jeu & job C3 $jeu & wait
  job C4 $jeu & job C5 $jeu & wait
done
echo "$(date +%H:%M:%S) TOUT FINI" >> $L
