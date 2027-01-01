#!/bin/bash
# W8-A : repasse A2 et A3 en notant tous les systemes coherents avec n_eq >= 3 (fichiers res/A2s_*, res/A3s_*). Date : 14/12/2026.
cd "$(dirname "$0")"
job() { t=$1; i=$2; MINNEFF=3 AVANCE=res/${t}s_avance.txt node a23.js $t $i $i res/${t}s_ct$i 2>> res/erreurs.txt; }
export -f job
{ for t in A3 A2; do for i in $(seq 0 20); do echo "$t $i"; done; done; } | xargs -P 8 -L 1 bash -c 'job $0 $1'
echo "FIN $(date)" >> res/fin_scores.txt
