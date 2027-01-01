#!/bin/sh
# W15-H run_h5.sh : lots H5 (Hill 3x3, m=3) : h5a (autocle par le chiffre) sur K4 + 20 melanges, jeux 0-26 ;
# h5ta / h5tb (transposition W5-C) : K4 sur les jeux 0-24, les 20 melanges sur le jeu de base seulement (budget de temps, voir plan.md, amendement 1).
cd "$(dirname "$0")"
./h15.exe run h5a k4_et_20.txt r_h5a 0-26 m=3 cells=1 > r_h5a_log.txt 2>&1
./h15.exe run h4a k4_seul.txt r_h5ta 0-24 m=3 > r_h5ta_log.txt 2>&1
./h15.exe run h4a s20.txt r_h5ta_s 0 m=3 > r_h5ta_s_log.txt 2>&1
./h15.exe run h4b k4_seul.txt r_h5tb 0-24 m=3 > r_h5tb_log.txt 2>&1
./h15.exe run h4b s20.txt r_h5tb_s 0 m=3 > r_h5tb_s_log.txt 2>&1
echo fini > run_h5_fini.txt
