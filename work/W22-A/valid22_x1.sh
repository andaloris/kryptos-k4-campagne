#!/bin/bash
# valid22_x1.sh -- W22-A : validation du mode x1 (masque d'abord, autocle sur le texte masque) contre naif22.js (Gauss mod 2 et mod 13).
# Les cellules que le naif ne traite pas (trop de variables libres) sont retirees des deux listes ; leur nombre est dit. Usage : bash valid22_x1.sh > valid22_x1_sortie.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W22-A"; mkdir -p valid/out; nsc=0; nok=0; ntot=0; nskip=0
for T in valid/rand1.txt valid/rand2.txt valid/rand3.txt valid/W_X2_AP_L3_7_8.txt; do for K in 14 24; do for Y in none AC PG GR; do
  ./w22.exe x1 y=$Y name=v texts=$T keep=$K sub=valid/sub2.txt out=valid/out dumpk4=valid/out/c_raw.txt root=.. threads=2 > /dev/null 2>&1
  node naif22.js x1 y=$Y $T $K valid/sub2.txt > valid/out/n_raw.txt
  grep '^#SKIP' valid/out/n_raw.txt | cut -f2-6 | sort > valid/out/skip.txt
  grep -v '^#' valid/out/n_raw.txt | sort > valid/out/n.txt
  sort valid/out/c_raw.txt > valid/out/c_all.txt
  # retire du cote C# les cellules ignorees
  if [ ! -s valid/out/skip.txt ]; then cp valid/out/c_all.txt valid/out/c.txt; else awk -F'\t' 'NR==FNR{s[$1"\t"$2"\t"$3"\t"$4"\t"$5]=1; next} !(($1"\t"$2"\t"$3"\t"$4"\t"$5) in s)' valid/out/skip.txt valid/out/c_all.txt > valid/out/c.txt; fi
  nsc=$((nsc+1)); nk=$(wc -l < valid/out/skip.txt); nskip=$((nskip+nk)); ntot=$((ntot+$(wc -l < valid/out/c.txt)))
  if diff -q valid/out/c.txt valid/out/n.txt > /dev/null; then nok=$((nok+1)); echo "OK   x1 $Y $(basename $T) keep=$K : $(wc -l < valid/out/c.txt) coherentes comparees ; $nk cellules ignorees du naif"; else echo "DIFF x1 $Y $(basename $T) keep=$K"; diff valid/out/c.txt valid/out/n.txt | head -4; fi
done; done; done
echo "SCENARIOS $nsc IDENTIQUES $nok ; coherentes comparees $ntot ; cellules ignorees $nskip"
