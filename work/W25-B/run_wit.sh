#!/bin/bash
# run_wit.sh (W25-B) : rejoue les temoins PLANTES (enc25a.js) avec w25b.exe + verif25a.js. Usage : bash run_wit.sh <delta 1|-1|0> <tag dp1|dm1|d0> [lots...] ; lots par defaut AAA AAR AAG ARR ARG AGG RRR RRG puis p1
# Sorties : res/tem_<tag>_<lot>_* (sorties du solveur, W24_LISTALL=1), res/verif_<tag>_<lot>.txt, run_wit_<tag>.log
cd "C:/Users/utilisateur/Desktop/k4-campagne"
D=$1; TAG=$2; shift; shift; LOTS="$@"; [ -z "$LOTS" ] && LOTS="AAA AAR AAG ARR ARG AGG RRR RRG p1"
LOG=work/W25-B/run_wit_$TAG.log; : > $LOG
export W24_LISTALL=1
for lot in $LOTS; do
  if [ "$lot" = "p1" ]; then grep -E "^(F|R0)" work/W25-B/temoins25a_$TAG.txt > work/W25-B/res/tem_${TAG}_p1_textes.txt
    echo "$(date +%H:%M:%S) debut p1 $TAG" >> $LOG
    work/W25-B/w25b.exe p1 F1,F2,F3,F4,F5,R0 work/W25-B/res/tem_${TAG}_p1_textes.txt work/W25-B/res/tem_${TAG}_p1 3 delta=$D >> $LOG 2>&1
    node work/W25-B/verif25a.js p1 $TAG work/W25-B/res/tem_${TAG}_p1 work/W25-B/res/verif_${TAG}_p1.txt > /dev/null
    echo "$(date +%H:%M:%S) fin p1 : $(tail -1 work/W25-B/res/verif_${TAG}_p1.txt)" >> $LOG
  else grep -E "^${lot}_" work/W25-B/temoins25a_$TAG.txt > work/W25-B/res/tem_${TAG}_${lot}_textes.txt
    echo "$(date +%H:%M:%S) debut $lot $TAG" >> $LOG
    work/W25-B/w25b.exe p2 $lot work/W25-B/res/tem_${TAG}_${lot}_textes.txt work/W25-B/res/tem_${TAG}_$lot 3 delta=$D >> $LOG 2>&1
    node work/W25-B/verif25a.js p2 $TAG $lot work/W25-B/res/tem_${TAG}_$lot work/W25-B/res/verif_${TAG}_$lot.txt > /dev/null
    echo "$(date +%H:%M:%S) fin $lot : $(tail -1 work/W25-B/res/verif_${TAG}_$lot.txt)" >> $LOG
  fi
done
echo FINI >> $LOG
