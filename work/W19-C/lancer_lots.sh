#!/bin/bash
# W19-C lancer_lots.sh : passe K4 + 20 mélanges (work/W13-K/textes_nul.txt), jeu de base, lots K1 K2 K3 K4a K4b, un lot après l'autre, 3 fils.
# Sorties : k4_<lot>_{cnt,hits,best,log}.tsv/txt, horaire_lots.txt.
cd "$(dirname "$0")"
: > horaire_lots.txt
for l in K1 K2 K3 K4a K4b; do
  echo "debut $l $(date)" >> horaire_lots.txt
  ./w19c.exe run k4_$l ../W13-K/textes_nul.txt $l > /dev/null
  echo "fin $l $(date)" >> horaire_lots.txt
done
echo FINI >> horaire_lots.txt
