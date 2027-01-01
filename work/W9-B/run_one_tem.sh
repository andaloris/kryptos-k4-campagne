#!/bin/bash
# W9-B : relance un seul temoin (solveur choisi comme dans run_temoins.sh). Usage : bash run_one_tem.sh <id>   (depuis work/W9-B)
cd "$(dirname "$0")"; id=$1
t=$(awk -F'\t' -v id=$id '$1==id {print $2}' tem/liste.tsv); frag=$(awk -F'\t' -v id=$id '$1==id {print $4}' tem/liste.tsv)
case $t in B1|B2|B7|B8|B9) prog=b_mask.js ;; B3|B4|B5|B6) prog=b_q.js ;; B14) prog=b_rk.js ;; *) prog=b_qg.js ;; esac
rm -f tem/${id}_hits.tsv tem/${id}_cnt.tsv tem/${id}_essais.txt tem/${id}_avance.txt
FRAG="$frag" node $prog $t 0 0 tem/$id tem/$id.txt 2>> tem/erreurs.txt; cat tem/${id}_avance.txt
