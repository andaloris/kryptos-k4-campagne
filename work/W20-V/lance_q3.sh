#!/bin/bash
# lance_q3.sh -- session principale, 19/12. Recomptage partiel du lot cle-mot de W20-B avec verif_q3.js
#   (valide a 02:15 sur les 10 temoins Q3 plantes par le chiffreur de W20-B : 10 retrouves dans leur cellule).
#   (a) 132 mots thematiques, 21 textes ; (b) les 34 mots ou W20-B trouve une coherence (K4 ou melanges), 21 textes ;
#   (c) les 73 014 mots de 11 lettres, K4 seul ; (d) les 12 000 premiers mots de 4 lettres (lot D1), 21 textes.
# Sorties : work/W20-V/q3_THEM_*, q3_MOTS_*, q3_L11_*, q3_D1_* ; horaire dans q3_horaire.txt. 3 fils.
cd "$(dirname "$0")/../.." || exit 1
H=work/W20-V/q3_horaire.txt
run() { echo "$(date +%H:%M:%S) debut $*" >> $H; node work/W20-V/verif_q3.js "$@" >> $H 2>&1; }
: > $H
run THEM tous work/W20-V/q3_THEM
run FILE:work/W20-V/q3_mots_agent.txt tous work/W20-V/q3_MOTS
run DICT:11-11:0:100000 K4 work/W20-V/q3_L11
run DICT:4-4:0:12000 tous work/W20-V/q3_D1
echo "$(date +%H:%M:%S) FINI" >> $H
