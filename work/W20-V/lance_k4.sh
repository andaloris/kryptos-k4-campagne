#!/bin/sh
# W20-V : recomptage de la session principale pour W20-A et W20-B (3 fils, pas de carte).
# Usage (depuis work/W20-V) : sh lance_k4.sh > lance_k4.txt 2> lance_k4_err.txt
# Ordre : Playfair (P1, P2) sur RALL puis W5C, les 21 textes ; fractionnement (Q1, Q2) sur RALL pour K4, M01, M02,
# puis sur W5C pour K4 seul. Sorties : k4_<lot>_<famille>_cnt.tsv et _liste.tsv.
T=../W13-K/textes_nul.txt
for lot in P1 P2; do for fam in RALL W5C; do node verif_w20.js lot $lot $fam $T k4_${lot}_${fam} tous; done; done
for lot in Q1 Q2; do node verif_w20.js lot $lot RALL $T k4_${lot}_RALL K4,M01,M02; done
for lot in Q1 Q2; do node verif_w20.js lot $lot W5C $T k4_${lot}_W5C K4; done
echo "FIN $(date '+%H:%M:%S')"
