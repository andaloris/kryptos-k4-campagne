#!/bin/bash
# p2_lance.sh : session principale, vague 27 (19/12). Recomptage a part des lots B5 et G2 de la partie 2 de W27-B avec
# work/W27-V/verif_p2.js (v >= 4, liste et lecture des systemes de K4 a v >= 5 pour B5 et v >= 6 pour G2).
# B5 : K4 et les 20 melanges en 3 processus de 7 textes. Puis G2 : les 21 textes en 3 processus de 7 textes.
# 3 processus a la fois. Sorties : work/W27-V/p2_k4_B5_{a,b,c}_*, p2_k4_G2_{a,b,c}_* ; journal work/W27-V/p2_lance.log ;
# fin signalee par work/W27-V/p2_fini.txt. Usage : bash work/W27-V/p2_lance.sh
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
date '+%Y-%m-%d %H:%M:%S debut B5' > work/W27-V/p2_lance.log
W27_VLISTE=5 node work/W27-V/verif_p2.js B5 0 6 work/W27-V/p2_k4_B5_a > /dev/null &
W27_VLISTE=5 node work/W27-V/verif_p2.js B5 7 13 work/W27-V/p2_k4_B5_b > /dev/null &
W27_VLISTE=5 node work/W27-V/verif_p2.js B5 14 20 work/W27-V/p2_k4_B5_c > /dev/null &
wait
date '+%Y-%m-%d %H:%M:%S fin B5, debut G2' >> work/W27-V/p2_lance.log
W27_VLISTE=6 node work/W27-V/verif_p2.js G2 0 6 work/W27-V/p2_k4_G2_a > /dev/null &
W27_VLISTE=6 node work/W27-V/verif_p2.js G2 7 13 work/W27-V/p2_k4_G2_b > /dev/null &
W27_VLISTE=6 node work/W27-V/verif_p2.js G2 14 20 work/W27-V/p2_k4_G2_c > /dev/null &
wait
date '+%Y-%m-%d %H:%M:%S fini' >> work/W27-V/p2_lance.log
date '+%Y-%m-%d %H:%M:%S fini' > work/W27-V/p2_fini.txt
