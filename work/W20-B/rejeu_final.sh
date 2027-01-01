#!/bin/bash
# rejeu_final.sh -- W20-B : rejeu avec le programme FINAL (temoins, regression, controle brute, passe K4 des lots T) ; ecrit horaire_final.txt
cd /c/Users/utilisateur/Desktop/k4-campagne/work/W20-B
date > horaire_final.txt; md5sum w20b.exe >> horaire_final.txt
./w20b.exe brute brute_res_final.txt 20000 > /dev/null
node rejeu_temoins.js final > /dev/null 2> rejeu_final.err
echo "temoins fini $(date)" >> horaire_final.txt
./w20b.exe q3 words=keys:2 aggr=1 out=reg_keys2_final > /dev/null
./w20b.exe q12 Q=1 set=ident out=reg_ident_Q1_final > /dev/null
./w20b.exe q12 Q=2 set=ident out=reg_ident_Q2_final > /dev/null
echo "regression fini $(date)" >> horaire_final.txt
sed 's/horaire_lots_\$mode/horaire_lots_final_\$mode/g; s/\${mode}_\$nom/final_\${nom}/g' lancer_lots.sh > /dev/null
for Q in 1 2; do
 ./w20b.exe q12 Q=$Q set=rall texts=0 out=final_k4_Q${Q}_rall > /dev/null
 ./w20b.exe q12 Q=$Q set=mc texts=0 out=final_k4_Q${Q}_mc > /dev/null
 ./w20b.exe q12 Q=$Q set=w5clo texts=0 out=final_k4_Q${Q}_w5clo > /dev/null
 ./w20b.exe q12 Q=$Q set=w5c8 texts=0 out=final_k4_Q${Q}_w5c8 > /dev/null
done
echo "passe K4 fini $(date)" >> horaire_final.txt
echo FINI >> horaire_final.txt
