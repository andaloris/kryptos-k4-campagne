#!/bin/bash
# W4-G : test des deux familles restees ouvertes apres W3-I (colonnes inverses, largeur 21 ou 25, sens 0,
# KRYPTOS C-P, cle par le chiffre, p=16), sur carte graphique. Execute le 14/12/2026 de 02:02 a 02:07 (Git Bash).
# Entrees : ../W4-I/witnesses.json (10 temoins plantes par p1.exe), gpuanneal2.exe.
# Sorties : p1wit_all.txt, familles_temoins.txt (une ligne par temoin), familles_k4.txt (K4, budget x4).
# Usage : bash familles.sh   (depuis work/W4-G ; environ 4 minutes de carte graphique)
cd "$(dirname "$0")"
node -e '
const w=JSON.parse(require("fs").readFileSync("../W4-I/witnesses.json","utf8"));
require("fs").writeFileSync("p1wit_all.txt",w.map(x=>[x.id,x.w,x.ct,x.key,x.plain].join(" ")).join("\n")+"\n");'
: > familles_temoins.txt
: > familles_k4.txt
while read id w ct key pl; do
  out=$(./gpuanneal2.exe ct=$ct inv=1 one $w 0 2 1 16 32768 24000 | tail -2 | tr -d '\r')
  l1=$(echo "$out" | head -1); got=$(echo "$out" | tail -1 | sed 's/clair=//')
  node familles_compare.js "$id" "$l1" "$got" "$key" "$pl" | tee -a familles_temoins.txt
done < p1wit_all.txt
echo "== K4, budget x4 (96000 pas)"
for w in 21 25; do
  ./gpuanneal2.exe inv=1 one $w 0 2 1 16 32768 96000 | tail -2 | cut -c1-140 | tee -a familles_k4.txt
done
