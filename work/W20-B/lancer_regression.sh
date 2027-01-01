#!/bin/bash
# lancer_regression.sh -- W20-B : regression avant K4 (identite pour Q1/Q2 ; Q3 avec toutes les cles de 1 a 3 lettres contre W19-A)
cd /c/Users/utilisateur/Desktop/k4-campagne/work/W20-B
date > horaire_regression.txt
for Q in 1 2; do ./w20b.exe q12 Q=$Q set=ident out=reg_ident_Q$Q > /dev/null; done
echo "ident fait $(date)" >> horaire_regression.txt
./w20b.exe q3 words=keys:1 aggr=1 out=reg_keys1 > /dev/null
./w20b.exe q3 words=keys:2 aggr=1 out=reg_keys2 > /dev/null
echo "keys1 keys2 faits $(date)" >> horaire_regression.txt
