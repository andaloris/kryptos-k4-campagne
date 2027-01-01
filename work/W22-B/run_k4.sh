#!/bin/bash
# W22-B run_k4.sh : passes K4 + 20 melanges (work/W13-K/textes_nul.txt), jeux 26 (delta +1) puis 25 (delta -1), lots B1-B5, G2 (w22.exe, une passe chacun), A1, A2 (a22.js), puis G1 en lots de 6 textes (textes/ch_00..03).
# Usage : bash work/W22-B/run_k4.sh   (depuis la racine du projet). Sorties : k4/<lot>_j<jeu>_cnt.tsv, _hits.tsv ; k4/durees.txt ; G1 : k4/G1_j<jeu>_<chunk>_*.
cd "C:/Users/utilisateur/Desktop/k4-campagne"
O=work/W22-B/k4; export W22_MINV=6
for J in 26 25; do
  for L in B1 B3 B4 B5 B2 G2; do s=$(date +%s); work/W22-B/w22.exe run $L $J $O/${L}_j$J work/W13-K/textes_nul.txt 20 3; echo "$L j$J $(( $(date +%s) - s )) s" >> $O/durees.txt; done
  for L in A1 A2; do s=$(date +%s); node work/W22-B/a22.js run $L $J $O/${L}_j$J 6 > /dev/null; echo "$L j$J $(( $(date +%s) - s )) s" >> $O/durees.txt; done
done
for J in 26 25; do for C in 00 01 02 03; do s=$(date +%s); work/W22-B/w22.exe run G1 $J $O/G1_j${J}_$C work/W22-B/textes/ch_$C 20 3; echo "G1 j$J chunk $C $(( $(date +%s) - s )) s" >> $O/durees.txt; done; done
echo FINI >> $O/durees.txt
