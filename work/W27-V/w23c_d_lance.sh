#!/bin/bash
# w23c_d_lance.sh : session principale, vague 27 (19/12). Recomptage a part de E75 sous lettre perdue ou ajoutee
# (W27-B, partie 1 i), lots C3, C4, C5, avec work/W27-V/verif_w23c_d.js. Un seul processus, dans l'ordre :
# (1) temoins de w23c_d_temoins.js pour C4 et C5, au bon decalage et au decalage 0 (controle) ;
# (2) K4 et les 20 melanges aux decalages +1 (jeu 26) et -1 (jeu 25) ; le programme compare lui-meme ses comptes a
#     work/W27-B/res/k4_<lot>_j<25|26>_comptes.tsv et l'ecrit dans son journal ;
# (3) regression au decalage 0 (comparaison a work/W23-C/res/, jeu 0).
# Sorties : work/W27-V/w23c_d_* ; journal work/W27-V/w23c_d_lance.log ; fin signalee par work/W27-V/w23c_d_fini.txt.
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
date '+%Y-%m-%d %H:%M:%S debut temoins' > work/W27-V/w23c_d_lance.log
for d in 1 -1; do for dd in $d 0; do W27_DELTA=$dd node work/W27-V/verif_w23c_d.js C4,C5 work/W27-V/w23c_d_tem${d}_d${dd} work/W27-V/w23c_d_temoins_d${d}.txt > /dev/null 2>&1; done; done
date '+%Y-%m-%d %H:%M:%S fin temoins, debut decalage +1' >> work/W27-V/w23c_d_lance.log
W27_DELTA=1 node work/W27-V/verif_w23c_d.js C3,C4,C5 work/W27-V/w23c_d_k4_d1 > /dev/null 2>&1
date '+%Y-%m-%d %H:%M:%S debut decalage -1' >> work/W27-V/w23c_d_lance.log
W27_DELTA=-1 node work/W27-V/verif_w23c_d.js C3,C4,C5 work/W27-V/w23c_d_k4_d-1 > /dev/null 2>&1
date '+%Y-%m-%d %H:%M:%S debut regression decalage 0' >> work/W27-V/w23c_d_lance.log
W27_DELTA=0 node work/W27-V/verif_w23c_d.js C3,C4,C5 work/W27-V/w23c_d_k4_d0 > /dev/null 2>&1
date '+%Y-%m-%d %H:%M:%S fini' >> work/W27-V/w23c_d_lance.log
date '+%Y-%m-%d %H:%M:%S fini' > work/W27-V/w23c_d_fini.txt
