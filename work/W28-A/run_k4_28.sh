#!/bin/bash
# run_k4_28.sh (W28-A) : passes K4 + 20 melanges de production, sequentielles (3 fils chacune, priorite basse). Sorties : res/*, journal run_k4_28.log. Usage : bash run_k4_28.sh [etape...]
cd "$(dirname "$0")"; T=../W13-K/textes_nul.txt; L=run_k4_28.log
st() { echo "$(date +%T) $*" >> $L; }
for e in "${@:-gr rk c3 p2a c5 c4 acacm pg ac rkf gr2}"; do case $e in
 gr) st GR debut; for j in $(seq 0 24); do node lot21.js run gr_j$j gr $j $T minutes=15 >/dev/null 2>&1; node lot21.js merge gr_j$j gr $j $T >/dev/null 2>&1; done; st GR fin;;
 rk) st RK debut; for j in $(seq 0 24); do node lot21.js run rk_j$j rk $j $T minutes=15 >/dev/null 2>&1; node lot21.js merge rk_j$j rk $j $T >/dev/null 2>&1; done; st RK fin;;
 c3|p2a|c5) st $e debut; node dlots28.js run $e 15 > res/stdout_$e.txt 2>&1; node dlots28.js merge $e >> res/stdout_$e.txt 2>&1; st $e fin;;
 c4) st c4 debut; node c4_28.js run minutes=15 > res/stdout_c4.txt 2>&1; node c4_28.js merge >> res/stdout_c4.txt 2>&1; st c4 fin;;
 acacm|pg|ac|rkf|gr2) lot=$e; [ $e = pg ] && lot=acfirst:PG; [ $e = ac ] && lot=acfirst:AC; [ $e = rkf ] && lot=acfirst:RK; [ $e = gr2 ] && lot=acfirst:GR; st $lot debut; node nu28.js run $lot minutes=15 > res/stdout_nu_$e.txt 2>&1; node nu28.js merge $lot >> res/stdout_nu_$e.txt 2>&1; st $lot fin;;
esac; done
