#!/bin/sh
# W6-G : extension du test B. w=13 tous L (tolerance 0 : base0, p1, m1) sur K4, puis 5 melanges (base0) ;
# w=14 limite a L 1-16 sur K4 (base0), temoins tB1 (L=11) et tB4 (L=13) restreints a leur L au test de depart.
# (w=14 pleine portee abandonne : plus de 14 min sans finir pour un seul chiffre.) Sortie : res_B_ext.tsv ; journal : log_B_ext.txt
cd "$(dirname "$0")"
export HITC=12 HITCAP=1500
./testB.exe res_B_ext 13 13 4 base0,p1,m1 1 26 cts_K4.txt
echo K4_W13_FINI
./testB.exe res_B_ext 13 13 4 base0 1 26 tmp/mel5.txt
echo MEL_W13_FINI
./testB.exe res_B_ext14 14 14 4 base0 1 16 cts_K4.txt
echo EXT_FINI
