#!/bin/bash
# W7-C : lance les solveurs sur les 14 temoins (4 a la fois), puis verifie (verif_temoins.js -> tem/verif.txt).
# Lancer : bash temoins_run.sh  (depuis work/W7-C).  Date : 14/12/2026.
cd "$(dirname "$0")"
rm -rf tem; mkdir -p tem
run() { w=$1; t=${w:0:2}; if [ "$t" = T1 ] || [ "$t" = T3 ] || [ "$t" = T5 ]; then node streams.js $t 0 0 tem/$w temoins/$w.txt; else node linear.js $t 0 0 tem/$w temoins/$w.txt; fi; echo "$w fini" >> tem/fait.txt; }
export -f run
printf "%s\n" T5a T5b T2a T2b T1a T1b T1c T3a T3b T4a T4b T6a T6b T6c | xargs -P 4 -I{} bash -c 'run {}'
node verif_temoins.js
