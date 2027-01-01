#!/bin/sh
# W6-G : test B sur K4 et melanges, w 9-12, tous L 1-26. Sortie : res_B.tsv, res_B_hits.txt ; journal : log_B.txt
# Ordre : K4 (base tolerance 1, p1, m1) ; 30 melanges (base0 = tolerance 0) ; 4 melanges (base, p1, m1).
cd "$(dirname "$0")"
export HITC=12 HITCAP=1500
./testB.exe res_B 9 12 4 base,p1,m1 1 26 cts_K4.txt
echo "K4_FINI"
./testB.exe res_B 9 12 4 base0 1 26 melanges.txt
echo "MELANGES_FINI"
./testB.exe res_B 9 12 4 base,p1,m1 1 26 tmp/mel4.txt
echo TOUT_FINI
