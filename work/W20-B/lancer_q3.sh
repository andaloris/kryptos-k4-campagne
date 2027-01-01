#!/bin/bash
# lancer_q3.sh -- W20-B : Q3 (mots) ; D1 = 12 000 premiers mots de 4 lettres (ordre du fichier) sur 21 textes ; extension K4 SEUL par longueur 4 (reste) a 15.
cd /c/Users/utilisateur/Desktop/k4-campagne/work/W20-B
M=../W9-L/mots.txt
echo "D1 debut $(date)" >> horaire_q3_dico.txt
./w20b.exe q3 words=$M lmin=4 lmax=4 from=0 count=12000 out=q3_D1 > /dev/null 2> q3_D1.err
echo "D1 fin $(date)" >> horaire_q3_dico.txt
for L in 4 5 6 7 8 9 10 11 12 13 14 15; do
  F=0; if [ $L == 4 ]; then F=12000; fi
  echo "E$L debut $(date)" >> horaire_q3_dico.txt
  ./w20b.exe q3 words=$M lmin=$L lmax=$L from=$F texts=0 out=q3_E$L > /dev/null 2> q3_E$L.err
  echo "E$L fin $(date)" >> horaire_q3_dico.txt
done
echo "FINI $(date)" >> horaire_q3_dico.txt
