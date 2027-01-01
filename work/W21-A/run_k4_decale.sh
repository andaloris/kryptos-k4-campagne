#!/bin/bash
# W21-A run_k4_decale.sh : passes K4 + 20 melanges sur les jeux decales 25 et 26. A3 (secondes), puis B6, G3, G4 (solveur21, 1 fil) ; A4 est lance a part (deux processus, un par jeu). Usage : bash work/W21-A/run_k4_decale.sh (depuis la racine)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
R=work/W21-A/res; S=work/W21-A/solveur21.exe; T=work/W13-K/textes_nul.txt
date "+debut %H:%M:%S" > $R/run_k4_decale_log.txt
node work/W21-A/run21.js A3 25,26 0 20 $R/k4_A3 4 >> $R/run_k4_decale_log.txt 2>&1; date "+A3 fini %H:%M:%S" >> $R/run_k4_decale_log.txt
for L in B6 G3 G4; do $S run $L 25-26 $R/k4_$L $T 20 1 >> $R/run_k4_decale_log.txt 2>&1; date "+$L fini %H:%M:%S" >> $R/run_k4_decale_log.txt; done
echo FINI >> $R/run_k4_decale_log.txt
