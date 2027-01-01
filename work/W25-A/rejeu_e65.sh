#!/bin/bash
# W25-A rejeu_e65.sh : rejoue avec w25a.exe les temoins de E65 (K3 route/rail, K4a, K4b ; copies des fichiers de W19-C) sur les lots complets, puis verifie.
# Usage : bash rejeu_e65.sh ; Sortie : rejeu_e65.txt (+ rj_<lot>_*). Entrees : temoins_K3/K4a/K4b(.txt,_secrets.json).
cd "$(dirname "$0")"
: > rejeu_e65.txt
for l in K4a K4b K3; do
  s=$(date +%s); ./w25a.exe run rj_$l temoins_$l.txt $l > /dev/null; e=$(date +%s)
  echo "== $l ($((e-s)) s, md5 $(md5sum w25a.exe | cut -c1-8))" >> rejeu_e65.txt
  node verif_temoins.js $l rj_$l >> rejeu_e65.txt
done
echo FINI >> rejeu_e65.txt
