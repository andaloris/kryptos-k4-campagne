#!/bin/bash
# W8-A : passe principale sur K4 (rang 0) et les 20 premiers melanges (rangs 1-20), 8 processus a la fois.
# Un processus par (test, chiffre) ; sorties res/<T>_ct<i>_{hits,cnt}.tsv, _essais.txt ; avancement : une ligne par chiffre fini
# dans res/<T>_avance.txt (voir avancement.txt).  Lancer : bash run_k4.sh (depuis work/W8-A).  Date : 14/12/2026.
cd "$(dirname "$0")"
mkdir -p res
job() { t=$1; i=$2
  case $t in
    A1) AVANCE=res/A1_avance.txt node a1.js $i $i res/A1_ct$i ;;
    A2|A3) AVANCE=res/${t}_avance.txt node a23.js $t $i $i res/${t}_ct$i ;;
    A4) AVANCE=res/A4_avance.txt node a4.js $i $i res/A4_ct$i ;;
    A5|A6) AVANCE=res/${t}_avance.txt node a56.js $t $i $i res/${t}_ct$i ;;
    A7RK) AVANCE=res/A7RK_avance.txt node a7.js RK $i $i res/A7RK_ct$i ;;
    A7GR) AVANCE=res/A7GR_avance.txt node a7.js GR $i $i res/A7GR_ct$i ;;
  esac 2>> res/erreurs.txt; }
export -f job
{ for t in A3 A4 A2 A7GR A1 A5 A6 A7RK; do for i in $(seq 0 20); do echo "$t $i"; done; done; } | xargs -P 8 -L 1 bash -c 'job $0 $1'
echo "FIN $(date)" >> res/fin.txt
