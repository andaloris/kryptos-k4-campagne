#!/bin/bash
# run_c4_all.sh (W27-A) : lance le LOT B (c4_27.js) aux deltas +1 et -1 en tranches de textes (chacune < 15 min, 3 fils), sequentiellement, avec reprise.
# Usage : bash run_c4_all.sh   (en arriere-plan) ; journal : res/run_c4_slices.log ; fin : res/run_c4_all.fini
cd "$(dirname "$0")"
for spec in "1 O1 0 10" "1 O1 11 20" "1 O3 0 10" "1 O3 11 20" "-1 O1 0 10" "-1 O1 11 20" "-1 O3 0 10" "-1 O3 11 20"; do
  set -- $spec
  s=$(date +%s); echo "$(date +%H:%M:%S) debut delta $1 $2 textes $3-$4" >> res/run_c4_slices.log
  node c4_27.js run $1 $2 $3 $4 >> res/run_c4_slices.log 2>&1
  echo "$(date +%H:%M:%S) fin delta $1 $2 textes $3-$4 en $(( $(date +%s) - s )) s" >> res/run_c4_slices.log
done
echo fini > res/run_c4_all.fini
