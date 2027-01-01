#!/bin/bash
# W25-A temoins_lots.sh : passe les temoins plantes (temoins_L1.txt 6 textes, temoins_L2.txt 4 textes) sur les lots COMPLETS L1 et L2 avec w25a.exe, puis verifie.
# Usage : bash temoins_lots.sh ; Sortie : rejeu_temoins_w25a.txt (+ tem_L1_*, tem_L2_*). Avec le programme final (md5 en tete).
cd "$(dirname "$0")"
: > rejeu_temoins_w25a.txt
for l in L1 L2; do
  s=$(date +%s); ./w25a.exe run tem_$l temoins_$l.txt $l > /dev/null; e=$(date +%s)
  echo "== $l ($((e-s)) s, md5 $(md5sum w25a.exe | cut -c1-8))" >> rejeu_temoins_w25a.txt
  node verif_temoins.js $l tem_$l >> rejeu_temoins_w25a.txt
done
echo FINI >> rejeu_temoins_w25a.txt
