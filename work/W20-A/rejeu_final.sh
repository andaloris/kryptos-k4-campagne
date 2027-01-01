#!/bin/bash
# rejeu_final.sh -- W20-A : rejoue temoins et regressions avec le programme FINAL (w20a_b.exe). Sorties rej_*.
cd "$(dirname "$0")"
for fam in W5C RALL MC; do for m in p1 p2; do M=${m^^}; ./w20a_b.exe $m $fam temoins_${M}_$fam.txt rej_${m}_$fam 3 0 > /dev/null; done; done
./w20a_b.exe p3 THEM temoins_P3_THEM.txt rej_p3_THEM 3 0 > /dev/null
./w20a_b.exe p3 FILE:mots_temoins_dict.txt temoins_P3_DICT.txt rej_p3_DICT 3 0 > /dev/null
./w20a_b.exe p1 ID textes_nul.txt rej_reg_p1_ID 3 0 > /dev/null
./w20a_b.exe p2 ID textes_nul.txt rej_reg_p2_ID 3 0 > /dev/null
./w20a_b.exe p3 ALL3 textes_nul.txt rej_reg_p3_ALL3 3 0 > /dev/null
echo fini > rejeu_final_fait.txt
