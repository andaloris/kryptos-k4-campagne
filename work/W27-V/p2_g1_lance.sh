#!/bin/bash
# p2_g1_lance.sh : session principale, vague 27 (19/12). Recomptage a part du lot G1 de W27-B ({autocle chiffre,
# Gromark} a tableaux differents) pour K4 SEUL, avec work/W27-V/verif_p2.js, en trois processus qui se partagent
# les decalages de l'autocle (1-32, 33-64, 65-96) ; les comptes des trois tranches s'additionnent.
# Usage   : bash work/W27-V/p2_g1_lance.sh     (depuis la racine ; 3 fils, de l'ordre de 10 minutes)
# Sorties : work/W27-V/p2_k4_G1_{l1,l2,l3}_{cnt.tsv,sys.tsv,log.txt}, p2_g1_lance.log, p2_g1_fini.txt
cd "$(dirname "$0")/../.." || exit 1
echo "debut $(date +%H:%M:%S)" > work/W27-V/p2_g1_lance.log
W27_LAGS=$(seq -s, 1 32) node work/W27-V/verif_p2.js G1 0 0 work/W27-V/p2_k4_G1_l1 > /dev/null 2>> work/W27-V/p2_g1_lance.log &
W27_LAGS=$(seq -s, 33 64) node work/W27-V/verif_p2.js G1 0 0 work/W27-V/p2_k4_G1_l2 > /dev/null 2>> work/W27-V/p2_g1_lance.log &
W27_LAGS=$(seq -s, 65 96) node work/W27-V/verif_p2.js G1 0 0 work/W27-V/p2_k4_G1_l3 > /dev/null 2>> work/W27-V/p2_g1_lance.log &
wait
echo "fin $(date +%H:%M:%S)" >> work/W27-V/p2_g1_lance.log
date +%H:%M:%S > work/W27-V/p2_g1_fini.txt
