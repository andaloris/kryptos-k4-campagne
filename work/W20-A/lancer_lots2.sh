#!/bin/bash
# lancer_lots2.sh -- W20-A : suite des lots (reprise de P2-W5C a l'indice 114428, puis dictionnaire de 11 lettres et plus), w20a_b.exe, 3 fils, delai 870 s.
cd "$(dirname "$0")"
H=horaire_lots.txt
run() { echo "$(date +%H:%M:%S) debut $*" >> $H; ./w20a_b.exe "$@" > /dev/null; echo "$(date +%H:%M:%S) fin $1 $2" >> $H; }
run p2 W5C textes_nul.txt k4_p2_W5C_b 3 870 6 114428
run p3 DICT:11-12 textes_nul.txt k4_p3_D11-12 3 870
run p3 DICT:13-15 textes_nul.txt k4_p3_D13-15 3 870
run p3 DICT:16-40 textes_nul.txt k4_p3_D16-40 3 870
echo "$(date +%H:%M:%S) TOUT FINI 2" >> $H
