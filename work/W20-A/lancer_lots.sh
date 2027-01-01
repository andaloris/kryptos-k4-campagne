#!/bin/bash
# lancer_lots.sh -- W20-A : enchaine les lots K4 + 20 melanges (textes_nul.txt = copie de work/W13-K/textes_nul.txt), 3 fils, delai 870 s par lot.
# Usage : bash lancer_lots.sh   Sorties : k4_<lot>_cnt.tsv, _liste.txt, _log.txt, horaire_lots.txt
cd "$(dirname "$0")"
H=horaire_lots.txt
run() { echo "$(date +%H:%M:%S) debut $*" >> $H; ./w20a.exe "$@" > /dev/null; echo "$(date +%H:%M:%S) fin $1 $2" >> $H; }
run p1 W5C textes_nul.txt k4_p1_W5C 3 870
run p1 RALL textes_nul.txt k4_p1_RALL 3 870
run p1 MC textes_nul.txt k4_p1_MC 3 870
run p2 MC textes_nul.txt k4_p2_MC 3 870
run p2 RALL textes_nul.txt k4_p2_RALL 3 870
run p2 W5C textes_nul.txt k4_p2_W5C 3 870
run p3 THEM textes_nul.txt k4_p3_THEM 3 870
for r in 4-5 6-6 7-7 8-8 9-9 10-10; do run p3 DICT:$r textes_nul.txt k4_p3_D$r 3 870; done
echo "$(date +%H:%M:%S) TOUT FINI" >> $H
