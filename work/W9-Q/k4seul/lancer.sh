#!/bin/bash
# W9-Q k4seul/lancer.sh : relance la faisabilité QIII pour K4 SEUL (27 jeux) aux périodes indéterminées au jeu de base,
# limite de noeuds 3e8 par instance. Sortie : k4seul/faisab.tsv ; compteur k4seul/avancement_faisab_fait.txt (1 ligne par type/p).
cd "$(dirname "$0")"
timeout 1750 ../faisab.exe k4 k4.txt ../jeux.txt faisab.tsv 3 5 16 16 300000000
timeout 1750 ../faisab.exe k4 k4.txt ../jeux.txt faisab.tsv 3 5 19 19 300000000
timeout 1750 ../faisab.exe k4 k4.txt ../jeux.txt faisab.tsv 3 5 24 25 300000000
