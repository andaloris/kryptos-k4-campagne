#!/bin/bash
# valid22.sh -- W22-A : validation de w22.exe contre naif22.js (identite des listes de cellules coherentes, avec v).
# Role   : pour chaque scenario (place, flux, texte, keep), compare la liste dumpk4 de w22.exe a la liste de naif22.js (tri puis diff).
# (X1 : voir valid22_x1.sh) Usage  : [TEXTS=...] bash valid22.sh > valid22_sortie.txt    (aucune donnee K4 : textes aleatoires et temoins plantes)
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W22-A"; mkdir -p valid/out
nsc=0; nok=0; ncells=0
cmpf() { # $1 etiquette $2 fichier c# $3 fichier naif
  grep -v '^#' $3 | sort > valid/out/n.txt; sort $2 > valid/out/c.txt; ncells=$((ncells + $(wc -l < valid/out/c.txt))); nsc=$((nsc+1))
  if diff -q valid/out/c.txt valid/out/n.txt > /dev/null; then nok=$((nok+1)); echo "OK   $1 : $(wc -l < valid/out/c.txt) cellules coherentes ; $(grep -c '^#SKIP' $3) ignorees (naif trop long)"; else echo "DIFF $1"; diff valid/out/c.txt valid/out/n.txt | head -5; fi; }
for T in ${TEXTS:-valid/rand1.txt valid/rand2.txt valid/W_X2_AP_L3_7_8.txt valid/W_X4_AC_L4_33_33.txt}; do for K in 14 24; do
  for P in P C M; do for Y in none AC AP PG RK GR; do
    if [ $P = C ] && [ $Y = AC ]; then continue; fi
    SUB=valid/sub1.txt; ./w22.exe ap place=$P y=$Y name=v texts=$T keep=$K sub=$SUB out=valid/out dumpk4=valid/out/c_raw.txt root=.. threads=2 > /dev/null 2>&1
    node naif22.js ap $P y=$Y $T $K $SUB > valid/out/n_raw.txt
    cmpf "ap $P $Y $(basename $T) keep=$K" valid/out/c_raw.txt valid/out/n_raw.txt
  done; done
  # PK
  ./w22.exe pk name=v texts=$T keep=$K out=valid/out dumpk4=valid/out/c_raw.txt root=.. > /dev/null 2>&1; node naif22.js pk $T $K > valid/out/n_raw.txt; cmpf "pk $(basename $T) keep=$K" valid/out/c_raw.txt valid/out/n_raw.txt
done; done
echo "SCENARIOS $nsc IDENTIQUES $nok ; cellules coherentes comparees (cote C#) $ncells"
