#!/bin/sh
# W18-C run_c2_sets.sh : lot C2 sur les 24 jeux "une lettre retiree" (jeu_<id>.json ecrits a partir de ../W6-F/jeux.json). Lancer depuis work/W18-C.
for id in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24; do
  ./c2.exe run c2_set$id textes_nul.txt perm=../W15-R/route.txt,../W15-R/rail.txt,../W15-R/rot.txt pmin=1 pmax=10 jeux=jeu_$id.json > /dev/null 2>&1
done
echo fini > c2_sets_fini.txt
