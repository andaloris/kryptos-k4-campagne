#!/bin/bash
# W7-C : passe principale sur K4 (rang 0) et les 20 premiers melanges (rangs 1-20), 6 processus a la fois.
# T1-T5 et T7 sur les 21 chiffres ; T6 (mesure de non-testabilite de {M,GRID}) sur les 20 melanges seulement.
# Un processus par (test, chiffre) ; sorties res/<T>_ct<i>_hits.tsv, _cnt.tsv, _essais.txt ; avancement : une ligne par
# chiffre fini dans res/<T>_avance.txt (voir avancement.txt).  Lancer : bash run_k4.sh (depuis work/W7-C).  Date : 14/12/2026.
cd "$(dirname "$0")"
mkdir -p res
job() { t=$1; i=$2
  case $t in T1|T3|T5) AVANCE=res/${t}_avance.txt node streams.js $t $i $i res/${t}_ct$i ;;
    T7) AVANCE=res/${t}_avance.txt node t7.js $i $i res/${t}_ct$i ;;
    *) AVANCE=res/${t}_avance.txt node linear.js $t $i $i res/${t}_ct$i ;; esac 2>> res/erreurs.txt; }
export -f job
{ for t in T2 T5 T4 T7 T1 T3; do for i in $(seq 0 20); do echo "$t $i"; done; done; for i in $(seq 1 20); do echo "T6 $i"; done; } | xargs -P 6 -L 1 bash -c 'job $0 $1'
echo "FIN $(date)" >> res/fin.txt
