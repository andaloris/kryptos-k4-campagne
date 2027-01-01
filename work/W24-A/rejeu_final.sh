#!/bin/bash
# W24-A rejeu_final.sh : rejoue K4 + 20 melanges (parties 1 et 2) et tous les temoins avec l'executable FINAL ; compare les comptes aux premieres passes. Depuis la racine.
cd "C:/Users/utilisateur/Desktop/k4-campagne"
unset W24_LISTALL
T=work/W13-K/textes_nul.txt
md5sum work/W24-A/w24a.exe > work/W24-A/rejeu_final_log.txt; date "+debut %H:%M:%S" >> work/W24-A/rejeu_final_log.txt
work/W24-A/w24a.exe p1 R0,F1,F2,F3,F4,F5 $T work/W24-A/fin_p1 3
cmp -s work/W24-A/fin_p1_cnt.tsv work/W24-A/k4_p1_cnt.tsv && echo "P1 comptes identiques" >> work/W24-A/rejeu_final_log.txt || echo "P1 ECART" >> work/W24-A/rejeu_final_log.txt
for L in AA AR RR AG AAA AAR ARR RRR AAG ARG RRG AGG; do
  work/W24-A/w24a.exe p2 $L $T work/W24-A/fin_$L 3
  cmp -s work/W24-A/fin_${L}_cnt.tsv work/W24-A/k4_${L}_cnt.tsv && echo "$L comptes identiques ($(date +%H:%M:%S))" >> work/W24-A/rejeu_final_log.txt || echo "$L ECART" >> work/W24-A/rejeu_final_log.txt
done
export W24_LISTALL=1
work/W24-A/w24a.exe p1 F1,F2,F3,F4,F5,R0 work/W24-A/temoins_p1.txt work/W24-A/rejeu_p1 3
node work/W24-A/verif24.js p1 work/W24-A/rejeu_p1 work/W24-A/rejeu_p1_verif.txt > /dev/null
echo "temoins P1 : retrouves $(grep -c 'RETROUVE :' work/W24-A/rejeu_p1_verif.txt)/$(wc -l < work/W24-A/rejeu_p1_verif.txt), non testables $(grep -c 'non testable' work/W24-A/rejeu_p1_verif.txt), anomalies $(grep -c 'NON RETROUVE\|ECART\|ANOMALIE' work/W24-A/rejeu_p1_verif.txt)" >> work/W24-A/rejeu_final_log.txt
rm -f work/W24-A/tem_p2_durees.txt
bash work/W24-A/run_temoins_p2.sh AA AR RR AG AAA AAR ARR RRR AAG ARG RRG AGG
for l in AA AR RR AG AAA AAR ARR RRR AAG ARG RRG AGG; do echo "temoins $l : retrouves $(grep -c 'RETROUVE :' work/W24-A/tem_p2_${l}_verif.txt)/$(wc -l < work/W24-A/tem_p2_${l}_verif.txt), non testables $(grep -c 'non testable' work/W24-A/tem_p2_${l}_verif.txt), anomalies $(grep -c 'NON RETROUVE\|ECART\|ANOMALIE' work/W24-A/tem_p2_${l}_verif.txt)" >> work/W24-A/rejeu_final_log.txt; done
date "+fin %H:%M:%S" >> work/W24-A/rejeu_final_log.txt; echo FINI >> work/W24-A/rejeu_final_log.txt
