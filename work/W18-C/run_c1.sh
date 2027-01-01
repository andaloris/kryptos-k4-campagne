#!/bin/sh
# W18-C run_c1.sh : passe C1 (K4 + 20 melanges, jeu de base) sur les 247 088 permutations, par tranches (points de reprise : une tranche finie a son _log.txt). Lancer depuis work/W18-C.
P=../W15-R/w5c.txt,../W15-R/route.txt,../W15-R/rail.txt,../W15-R/rot.txt
for a in 0 50000 100000 150000 200000; do
  b=$((a+50000)); if [ -f k4_c1_$a"_log.txt" ]; then continue; fi
  ./c1.exe run k4_c1_$a textes_nul.txt perm=$P from=$a to=$b hitv=6 > /dev/null 2> k4_c1_$a"_err.txt"
done
echo fini > k4_c1_fini.txt
