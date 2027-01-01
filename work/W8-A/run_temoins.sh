#!/bin/bash
# W8-A : lance chaque temoin plante (temoins/*.txt) sur le programme du test correspondant ; sorties dans tw2/<nom>_*.
# Usage : bash run_temoins.sh (depuis work/W8-A).  Date : 14/12/2026.
cd "$(dirname "$0")"
job() { n=$1
  case $n in
    A1*) node a1.js 0 0 tw2/$n temoins/$n.txt ;;
    A2*) AVANCE=tw2/avance.txt node a23.js A2 0 0 tw2/$n temoins/$n.txt ;;
    A3*) AVANCE=tw2/avance.txt node a23.js A3 0 0 tw2/$n temoins/$n.txt ;;
    A4*) node a4.js 0 0 tw2/$n temoins/$n.txt ;;
    A5*) node a56.js A5 0 0 tw2/$n temoins/$n.txt ;;
    A6*) node a56.js A6 0 0 tw2/$n temoins/$n.txt ;;
    A7a|A7b) node a7.js RK 0 0 tw2/$n temoins/$n.txt ;;
    A7c|A7d) node a7.js GR 0 0 tw2/$n temoins/$n.txt ;;
  esac 2>> tw2/erreurs.txt; echo "$n fini $(date +%T)" >> tw2/avance.txt; }
export -f job
ls temoins/*.txt | sed 's#temoins/##; s#\.txt##' | grep -v liste | xargs -P ${NP:-6} -I{} bash -c 'job {}'
echo "FIN $(date)" >> tw2/fin.txt
