#!/bin/bash
# run_lots22.sh -- W22-A : passe K4 + 20 melanges, tous les lots dans l'ordre du plan (3 fils, priorite basse).
# Usage : bash run_lots22.sh > run_lots22.log 2>&1       Sorties : res/<lot>_resume.txt, _tsv.txt, _k4.tsv
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W22-A"; mkdir -p res
r() { n=$1; shift; echo "=== $n $(date +%H:%M:%S)"; ./w22.exe "$@" name=$n out=res root=.. threads=3 > res/log_$n.txt 2>&1; grep -E "^(cellules|K4 coherent|ALERTES)" res/log_$n.txt | cut -c1-260; }
r A1 ap place=P y=none; r B1 ap place=C y=none; r C1 ap place=M y=none
r A2 ap place=P y=AC; r C2 ap place=M y=AC
r A3 ap place=P y=AP; r B3 ap place=C y=AP; r C3 ap place=M y=AP
r A4 ap place=P y=PG; r B4 ap place=C y=PG; r C4 ap place=M y=PG
r A5 ap place=P y=RK; r B5 ap place=C y=RK; r C5 ap place=M y=RK
r A6 ap place=P y=GR; r B6 ap place=C y=GR; r C6 ap place=M y=GR
r A7 pk
r D1 x1 y=none; r D2 x1 y=AC; r D4 x1 y=PG; r D5 x1 y=RK; r D6 x1 y=GR
echo "FIN $(date +%H:%M:%S)"
