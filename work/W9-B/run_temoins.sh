#!/bin/bash
# W9-B : lance chaque solveur sur chaque chiffre temoin plante (tem/<id>.txt) ; sorties tem/<id>_hits.tsv, _cnt.tsv.
# Usage : bash run_temoins.sh [liste d'identifiants]   (sans argument : tous ceux de tem/liste.tsv)   Date : 16/12/2026
cd "$(dirname "$0")"
ids="$@"; [ -z "$ids" ] && ids=$(cut -f1 tem/liste.tsv)
job() { id=$1; t=$(awk -F'\t' -v id=$id '$1==id {print $2}' tem/liste.tsv)
  case $t in
    B1|B2|B7|B8|B9) prog=b_mask.js ;; B3|B4|B5|B6) prog=b_q.js ;; B14) prog=b_rk.js ;; *) prog=b_qg.js ;; esac
  rm -f tem/${id}_hits.tsv tem/${id}_cnt.tsv tem/${id}_essais.txt tem/${id}_avance.txt
  frag=$(awk -F'\t' -v id=$id '$1==id {print $4}' tem/liste.tsv)
  FRAG="$frag" node $prog $t 0 0 tem/$id tem/$id.txt 2>> tem/erreurs.txt; }
export -f job
echo $ids | tr ' ' '\n' | xargs -P 3 -I{} bash -c 'job {}'
echo "FIN $(date)" >> tem/fin.txt
