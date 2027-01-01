#!/bin/bash
# W12-T lancer_K4.sh : enchaine les calculs sur K4 + 20 melanges (lot A, puis lot B en deux moities < 30 min chacune).
# Usage : bash lancer_K4.sh   (depuis work/W12-T) ; sorties : kA_*, kB1_*, kB2_* ; journaux : kA_log.txt, kB1_log.txt, kB2_log.txt
cd "$(dirname "$0")"
./w12t.exe A textes_nul.txt kA > kA_log.txt 2>&1
./w12t.exe B nul_1.txt kB1 7,14,19,20,21 > kB1_log.txt 2>&1
./w12t.exe B nul_2.txt kB2 7,14,19,20,21 > kB2_log.txt 2>&1
