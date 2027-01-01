#!/bin/sh
# lance_w25t.sh : session principale, lance les recomptages a part de W25-T (3 processus, donc 3 fils).
# Usage   : sh work/W25-V/lance_w25t.sh   (depuis n'importe ou)
# Entrees : work/W25-V/verif_w25t.js ; work/W2-P4/dl/pg*.txt
# Sorties : work/W25-V/verif_w25t_nj.txt, _nu.txt, _r14_tout.txt, _r14_clair_nt.txt ; journal lance_w25t.log
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
D=work/W25-V
echo "DEBUT $(date +%H:%M:%S)" > $D/lance_w25t.log
node $D/verif_w25t.js nj 40000000 11 > $D/verif_w25t_nj.txt &
node $D/verif_w25t.js nu 100000000 12 > $D/verif_w25t_nu.txt &
( node $D/verif_w25t.js r14 2000000 13 tout > $D/verif_w25t_r14_tout.txt ; node $D/verif_w25t.js r14 2000000 14 clair_nt > $D/verif_w25t_r14_clair_nt.txt ) &
wait
echo "FINI $(date +%H:%M:%S)" >> $D/lance_w25t.log
