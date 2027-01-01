#!/bin/sh
# W6-G : temoins du test B (w 9-12 tous L ; w 14 restreint a la config plantee). Sortie : res_B_temoins*.tsv / _hits.txt
cd "$(dirname "$0")"
./testB.exe res_B_temoinsA 9 12 4 base0 1 26 tmp/tb23.txt
./testB.exe res_B_temoinsB1 14 14 4 base0 11 11 tmp/tb1.txt
./testB.exe res_B_temoinsB4 14 14 4 base0 13 13 tmp/tb4.txt
echo TOUT_FINI
