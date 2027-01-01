#!/bin/sh
# W16-E : lance le recomptage de la session principale (verif_principale.js) : 7 fils en parallele (3 textes chacun), puis le bilan.
# Usage : sh verif_principale.sh   (quelques minutes ; sorties vp_part_*.json, verif_principale.txt, verif_principale_err.txt)
cd "$(dirname "$0")"
rm -f vp_part_*.json
for k in 0 1 2 3 4 5 6; do
  node verif_principale.js calc $((k*3)) $((k*3+3)) vp_part_$k.json 2>> verif_principale_err.txt &
done
wait
node verif_principale.js bilan > verif_principale.txt 2>> verif_principale_err.txt
echo "fini $(date '+%H:%M:%S')"
