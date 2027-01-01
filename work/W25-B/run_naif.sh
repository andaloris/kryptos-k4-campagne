#!/bin/bash
# run_naif.sh (W25-B) : compare le solveur w25b.exe au denombrement naif (naif25p2.js + naivcmp25.js) sur portee reduite (limR/limG), textes K4 M01 M02, a un delta donne.
# Usage : bash run_naif.sh <delta 1|-1> <tag dp1|dm1> <limR> <limG> lots...    Sortie : res/naif_<tag>_<lot>.tsv ; res/naifcmp_<tag>.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne"
D=$1; TAG=$2; LR=$3; LG=$4; shift 4
export W24_LISTALL=1; TX=${NAIF_TEXTS:-work/W25-B/res/naif_textes.txt}; IDS=${NAIF_IDS:-K4,M01,M02}
for lot in "$@"; do
  work/W25-B/w25b.exe p2 $lot $TX work/W25-B/res/naifsol_${TAG}_$lot 3 $LR $LG delta=$D > /dev/null
  node work/W25-B/naif25p2.js $lot $D $TX $LR $LG work/W25-B/res/naif_${TAG}_$lot.tsv | tail -1
  echo -n "$lot $TAG : "; node work/W25-B/naivcmp25.js work/W25-B/res/naif_${TAG}_$lot.tsv work/W25-B/res/naifsol_${TAG}_$lot $LR $LG $IDS | tail -3
done
