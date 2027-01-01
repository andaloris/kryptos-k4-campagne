#!/bin/bash
# W22-B temoins22.sh : passe les temoins plantes (temoins/tem_<lot>_d<p|m>.txt) dans w22.exe (lots B, G ; W22_MINV=1) et a22.js (lots A), puis verifie avec verif_temoins22.js.
# Usage : bash work/W22-B/temoins22.sh <suffixe_sortie>   (depuis la racine du projet ; sorties temoins/<suffixe>_<lot>_d<p|m>_*.tsv et temoins/<suffixe>_verif.txt)
cd "C:/Users/utilisateur/Desktop/k4-campagne"
S=$1; O=work/W22-B/temoins; : > $O/${S}_verif.txt; : > $O/${S}_durees.txt
mv() { case $1 in B2|B5|G1|G2) echo 6;; *) echo 1;; esac; }
for D in p m; do
  if [ $D = p ]; then J=26; DL=1; else J=25; DL=-1; fi
  for L in B1 B2 B3 B4 B5 G1 G2; do
    export W22_MINV=$(mv $L); P=$O/${S}_${L}_d$D; rm -f ${P}_cnt.tsv ${P}_hits.tsv; s=$(date +%s)
    work/W22-B/w22.exe run $L $J $P $O/tem_${L}_d$D.txt 20 3
    echo "$L d$D $(( $(date +%s) - s )) s" >> $O/${S}_durees.txt
    node work/W22-B/verif_temoins22.js $L $DL ${P}_hits.tsv >> $O/${S}_verif.txt
  done
  for L in A1 A2; do
    P=$O/${S}_${L}_d$D; s=$(date +%s)
    node work/W22-B/a22.js run $L $J $P 1 $O/tem_${L}_d$D.txt > /dev/null
    echo "$L d$D $(( $(date +%s) - s )) s" >> $O/${S}_durees.txt
    node work/W22-B/verif_temoins22.js $L $DL ${P}_lectures.tsv >> $O/${S}_verif.txt
  done
done
echo FINI >> $O/${S}_durees.txt
