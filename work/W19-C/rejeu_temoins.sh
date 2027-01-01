#!/bin/bash
# W19-C rejeu_temoins.sh : rejoue les temoins (4+3+4+3+3) avec le programme FINAL w19c.exe puis verifie. Sortie : rejeu_temoins.txt
cd "$(dirname "$0")"
: > rejeu_temoins.txt
for l in K1 K2 K3 K4a K4b; do
  s=$(date +%s); ./w19c.exe run rej_$l temoins_$l.txt $l > /dev/null; e=$(date +%s)
  echo "== $l ($((e-s)) s, $(md5sum w19c.exe | cut -c1-8))" >> rejeu_temoins.txt
  node verif_temoins.js $l rej_$l >> rejeu_temoins.txt
done
echo FINI >> rejeu_temoins.txt
