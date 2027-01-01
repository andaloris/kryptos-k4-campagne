#!/bin/sh
# W15-H run_lourds.sh : lance les lots h2p, h2c, h4a, h4b sur K4 et 20 melanges (priorite basse, 3 fils). Reprise : le programme saute les (texte, jeu) deja faits.
cd "$(dirname "$0")"
./h15.exe run h2p k4_et_20.txt r_h2p 0-26 > r_h2p_log.txt 2>&1
./h15.exe run h2c k4_et_20.txt r_h2c 0-24 > r_h2c_log.txt 2>&1
./h15.exe run h4a k4_et_20.txt r_h4a 0-24 > r_h4a_log.txt 2>&1
./h15.exe run h4b k4_et_20.txt r_h4b 0-24 > r_h4b_log.txt 2>&1
echo fini > run_lourds_fini.txt
