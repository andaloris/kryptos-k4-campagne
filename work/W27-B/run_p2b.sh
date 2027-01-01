#!/bin/bash
# W27-B run_p2b.sh : second passage K4 + 20 melanges des lots G1 et G2 (lectures de tous les textes, 3 fils). Sorties res2b/k4_G1_*, res2b/k4_G2_*, run_p2b_log.txt
cd "$(dirname "$0")"
for l in G1 G2; do echo "$(date +%H:%M:%S) debut $l" >> run_p2b_log.txt; ./w27d.exe run lot=$l nt=3 hitall=1 cap=2000000 out=res2b/k4_$l > res2b/k4_$l.log 2>&1; echo "$(date +%H:%M:%S) fin $l" >> run_p2b_log.txt; done
echo "$(date +%H:%M:%S) TOUT FINI" >> run_p2b_log.txt
