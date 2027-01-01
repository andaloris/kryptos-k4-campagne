#!/bin/bash
# passe_temoins_w20a.sh -- session principale, 19/12.
# But : faire lire MES 8 temoins Playfair (temoins_P1.txt, temoins_P2.txt, plantes par mon chiffreur le 18/12 a 23:52)
#       par le programme FINAL de W20-A (work/W20-A/w20a_b.exe), sans rien modifier dans work/W20-A.
# Sorties : work/W20-V/vta_<p1|p2>_<FAM>_cnt.tsv, _liste.txt, _log.txt ; horaire dans vta_horaire.txt.
# Usage : bash work/W20-V/passe_temoins_w20a.sh   (3 fils, sans delai)
cd "$(dirname "$0")/../W20-A" || exit 1
H=../W20-V/vta_horaire.txt
: > $H
for fam in MC RALL W5C; do
  for m in p1 p2; do
    M=${m^^}
    echo "$(date +%H:%M:%S) debut $m $fam" >> $H
    ./w20a_b.exe $m $fam ../W20-V/temoins_${M}.txt ../W20-V/vta_${m}_${fam} 3 0 > /dev/null 2>> ../W20-V/vta_err.txt
    echo "$(date +%H:%M:%S) fin $m $fam (code $?)" >> $H
  done
done
echo "$(date +%H:%M:%S) FINI" >> $H
