#!/bin/bash
# W18-B run18.sh : passes K4 + 20 melanges (work/W13-K/textes_nul.txt), jeu de base, regressions puis lots ; duree de chaque passe notee dans run18_log.txt. Usage : bash work/W18-B/run18.sh (depuis la racine)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
S=work/W18-B/solveur18.exe; T=work/W13-K/textes_nul.txt; P=work/W18-B
: > $P/run18_log.txt
t() { date +%s; }
run() { local lot=$1 pre=$2 pm=$3 s=$(t); $S run $lot 0 $P/$pre $T $pm 3 >> $P/run18_log.txt 2>&1; echo "$lot $pre pmax $pm : $(( $(t)-s )) s" >> $P/run18_log.txt; }
run B6 k4_regA_B6 20
run R3 k4_regB_R3 24
run G4 k4_regC_G4p1 1
run G3 k4_G3 20
run G4 k4_G4 20
run G2 k4_G2 20
run G1 k4_G1 20
echo FINI >> $P/run18_log.txt
