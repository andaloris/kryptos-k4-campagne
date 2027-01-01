#!/bin/bash
# W9-B : passe principale sur K4 (rang 0) et les 20 premiers melanges (rangs 1-20), 3 processus a la fois (lancer par lancer_k4.ps1 pour la priorite).
# Un processus par (test, chiffre) ; sorties res/<T>_ct<i>_{hits,cnt}.tsv, _essais.txt ; avancement : une ligne par chiffre fini dans res/<T>_avance.txt
# (declare dans avancement_lotb.txt).  Lancer : bash run_k4.sh (depuis work/W9-B).  Date : 16/12/2026.
cd "$(dirname "$0")"
mkdir -p res
job() { t=$1; i=$2
  case $t in
    B1|B2|B7|B8|B9) prog=b_mask.js ;; B3|B4|B5|B6) prog=b_q.js ;; B14) prog=b_rk.js ;; *) prog=b_qg.js ;; esac
  AVANCE=res/${t}_avance.txt node $prog $t $i $i res/${t}_ct$i 2>> res/erreurs.txt; }
export -f job
{ for t in B12a B11 B14 B13 B12b B10 B5 B6 B2 B15 B1 B3 B4 B7 B8 B9; do for i in $(seq 0 20); do echo "$t $i"; done; done; } | xargs -P 3 -L 1 bash -c 'job $0 $1'
echo "FIN $(date)" >> res/fin.txt
