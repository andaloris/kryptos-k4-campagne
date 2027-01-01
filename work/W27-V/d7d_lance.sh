#!/bin/bash
# d7d_lance.sh : session principale, vague 27 (19/12). Recomptage a part du lot T1 de E71 sous lettre perdue ou
# ajoutee (W27-B, partie 1 ii) avec work/W27-V/verif_d7_d.js : delta +1 (lettre omise) sur K4 et les 20 melanges en 3
# processus de 7 textes ; en 4e processus, la regression au decalage 0 sur K4 (doit redonner les 2 ecritures du
# systeme de la vague 21 : fenetre 4786, periodes 11 et 7) puis delta -1 (lettre en trop) sur K4 et M01-M06.
# 4 processus, environ 15 a 20 minutes. Sorties : work/W27-V/d7d_k4_d1_{a,b,c}_*, d7d_k4_d0_reg_*, d7d_k4_d-1_a_* ;
# fin signalee par work/W27-V/d7d_fini.txt. Usage : bash work/W27-V/d7d_lance.sh
cd "C:/Users/utilisateur/Desktop/k4-campagne" || exit 1
[ -f work/W27-V/d7d_fini.txt ] && mv work/W27-V/d7d_fini.txt work/W27-V/d7d_fini_precedent.txt
date '+%Y-%m-%d %H:%M:%S debut' > work/W27-V/d7d_lance.log
W27_DELTA=1 node work/W27-V/verif_d7_d.js run 0 6 work/W27-V/d7d_k4_d1_a > /dev/null &
W27_DELTA=1 node work/W27-V/verif_d7_d.js run 7 13 work/W27-V/d7d_k4_d1_b > /dev/null &
W27_DELTA=1 node work/W27-V/verif_d7_d.js run 14 20 work/W27-V/d7d_k4_d1_c > /dev/null &
( W27_DELTA=0 node work/W27-V/verif_d7_d.js run 0 0 work/W27-V/d7d_k4_d0_reg > /dev/null ; date '+%Y-%m-%d %H:%M:%S regression finie' >> work/W27-V/d7d_lance.log ; W27_DELTA=-1 node work/W27-V/verif_d7_d.js run 0 6 work/W27-V/d7d_k4_d-1_a > /dev/null ) &
wait
date '+%Y-%m-%d %H:%M:%S fini' >> work/W27-V/d7d_lance.log
date '+%Y-%m-%d %H:%M:%S fini' > work/W27-V/d7d_fini.txt
