#!/bin/bash
# passe_temoins_w20b.sh -- session principale, 19/12.
# But : faire lire MES 8 temoins bifide/trifide (temoins_Q1.txt, temoins_Q2.txt, plantes par mon chiffreur le 18/12
#       a 23:52) par le programme FINAL de W20-B (work/W20-B/w20b.exe), sans rien ecrire dans work/W20-B.
#       Chaque temoin ne passe que sur l'ensemble de sa permutation : mc (temoin 1), rall (2 et 3), w5c8 (4).
# Sorties : work/W20-V/vtb_Q<1|2>_<ensemble>.tsv, .hits.tsv, .log ; horaire dans vtb_horaire.txt.
# Usage : bash work/W20-V/passe_temoins_w20b.sh   (3 fils)
V="C:/Users/utilisateur/Desktop/k4-campagne/work/W20-V"
X="C:/Users/utilisateur/Desktop/k4-campagne/work/W20-B/w20b.exe"
H="$V/vtb_horaire.txt"
: > "$H"
for q in 1 2; do
  for lot in "mc 0" "rall 1,2" "w5c8 3"; do
    set -- $lot
    echo "$(date +%H:%M:%S) debut Q$q $1 textes $2" >> "$H"
    "$X" q12 Q=$q set=$1 out="$V/vtb_Q${q}_$1" textfile="$V/temoins_Q$q.txt" texts=$2 threads=3 > /dev/null 2>> "$V/vtb_err.txt"
    echo "$(date +%H:%M:%S) fin Q$q $1 (code $?)" >> "$H"
  done
done
echo "$(date +%H:%M:%S) FINI" >> "$H"
