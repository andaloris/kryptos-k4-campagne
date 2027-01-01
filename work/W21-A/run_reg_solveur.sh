#!/bin/bash
# W21-A run_reg_solveur.sh : regression delta = 0 de solveur21.exe (jeu 0) : B6, G3, G4 sur K4 + 20 melanges, 1 fil ; puis comparaison aux comptes d'origine. Usage : bash work/W21-A/run_reg_solveur.sh (depuis la racine)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
S=work/W21-A/solveur21.exe; T=work/W13-K/textes_nul.txt; R=work/W21-A/res
: > $R/reg_solveur_log.txt
for L in B6 G3 G4; do s=$(date +%s); $S run $L 0 $R/reg_$L $T 20 1 >> $R/reg_solveur_log.txt 2>&1; echo "$L $(( $(date +%s)-s )) s" >> $R/reg_solveur_log.txt; done
node work/W21-A/comparer21.js S work/W17-B/k4_B6_cnt.tsv $R/reg_B6_cnt.tsv 0 B6 >> $R/reg_solveur_log.txt
node work/W21-A/comparer21.js S work/W18-B/k4_G3_cnt.tsv $R/reg_G3_cnt.tsv 0 G3 >> $R/reg_solveur_log.txt
node work/W21-A/comparer21.js S work/W18-B/k4_G4_cnt.tsv $R/reg_G4_cnt.tsv 0 G4 >> $R/reg_solveur_log.txt
echo FINI >> $R/reg_solveur_log.txt
