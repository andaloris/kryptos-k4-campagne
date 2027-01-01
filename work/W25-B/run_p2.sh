#!/bin/bash
# run_p2.sh (W25-B) : passes de la PARTIE 2 avec w25b.exe sur K4 + 20 melanges (work/W13-K/textes_nul.txt).
# Usage : bash run_p2.sh <delta 0|1|-1> <prefixe de repertoire res/...> [lots...]   (lots par defaut : AAA AAR AAG ARR ARG AGG RRR RRG puis p1 = formes F1..F5,R0)
# Sorties : res/<tag>_<lot>_{cnt,hits,k4_v4,avancement}.tsv/.txt ; run_p2_<tag>.log   (tag = reg0 | dp1 | dm1)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
D=$1; TAG=$2; shift; shift
LOTS="$@"; [ -z "$LOTS" ] && LOTS="AAA AAR AAG ARR ARG AGG RRR RRG p1"
LOG=work/W25-B/run_p2_$TAG.log; : > $LOG
for lot in $LOTS; do
  echo "$(date +%H:%M:%S) debut $lot delta $D" >> $LOG
  if [ "$lot" = "p1" ]; then work/W25-B/w25b.exe p1 F1,F2,F3,F4,F5,R0 work/W13-K/textes_nul.txt work/W25-B/res/${TAG}_p1 3 delta=$D >> $LOG 2>&1
  else work/W25-B/w25b.exe p2 $lot work/W13-K/textes_nul.txt work/W25-B/res/${TAG}_$lot 3 delta=$D >> $LOG 2>&1; fi
  echo "$(date +%H:%M:%S) fin $lot" >> $LOG
done
echo FINI >> $LOG
