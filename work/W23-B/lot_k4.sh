#!/bin/bash
# W23-B lot_k4.sh : enchaine les lots K4 (priorite basse deja dans h23.exe, 3 fils). Sorties dans k4/ : <lot>_*.tsv, journal k4/journal.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W23-B"; mkdir -p k4
for l in t2a t2b; do echo "$(date +%T) debut $l" >> k4/journal.txt; ./lancer.sh $l textes_nul.txt k4/$l 0-24 >> k4/journal.txt 2>&1; echo "$(date +%T) fin $l" >> k4/journal.txt; done
for l in t3a t3b; do echo "$(date +%T) debut $l" >> k4/journal.txt; ./lancer.sh $l k4.txt k4/${l}_k4 0-24 >> k4/journal.txt 2>&1; ./lancer.sh $l melanges.txt k4/${l}_mel 0 >> k4/journal.txt 2>&1; echo "$(date +%T) fin $l" >> k4/journal.txt; done
echo "$(date +%T) TOUT FINI" >> k4/journal.txt
