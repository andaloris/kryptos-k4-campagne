#!/bin/bash
# dl_lance.sh : session principale, vague 28 (26/12). Lance mon recomptage a part (work/W28-V/verif_dlots.js) des lots
# C3, P2A = (M,AC,fenetre) et C5 sur K4 et les 20 melanges, les 25 jeux en un passage ; un processus par lot (3 fils).
# Usage   : bash work/W28-V/dl_lance.sh        (de l'ordre de 5 a 10 minutes)
# Sorties : work/W28-V/dl/<C3|P2A|C5>_{cnt,liste}.tsv et _log.txt ; dl_lance.log ; dl_fini.txt
cd "$(dirname "$0")/../.." || exit 1
L=work/W28-V/dl_lance.log; echo "$(date '+%F %T') debut" > $L
for l in C3 P2A C5; do ( node work/W28-V/verif_dlots.js $l 0 20 work/W28-V/dl/$l > /dev/null 2>> $L; echo "$(date '+%F %T') fin $l" >> $L ) & done
wait; echo "$(date '+%F %T') fini" >> $L; date '+%F %T' > work/W28-V/dl_fini.txt
