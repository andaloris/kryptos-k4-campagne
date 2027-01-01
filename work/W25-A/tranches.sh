#!/bin/bash
# W25-A tranches.sh : lanceur par TRANCHES avec reprise. Chaque tranche = une plage de T1 d'un job d'un lot, un appel de w25a.exe.
# Usage   : bash tranches.sh <textes> <pref> <budget_secondes> <lot...>      ex : bash tranches.sh ../W13-K/textes_nul.txt k4 840 L1 L2
#           pref = prefixe des fichiers (k4 pour la passe K4 + 20 melanges, tem pour les temoins).
# Reprise : une tranche dont <pref>_<lot>_j<job>_<from>_log.txt contient « duree » est SAUTEE. On ne commence pas une tranche si le budget restant est
#           inferieur a 150 s (une tranche dure environ 100 s a 21 textes). Taille des tranches (T1) : L1 job 0 : 3000 ; L1 job 1 : 6750 ; L2 : 3000.
# Sorties : <pref>_<lot>_j<job>_<from>_{cnt,hits,best,log}.tsv/txt ; horaire_<pref>_<lot>.txt (debut/fin de chaque tranche) ; avancement_<...>.txt.
cd "$(dirname "$0")"
TEX=$1; PRE=$2; BUD=$3; shift 3
T0=$(date +%s)
for LOT in "$@"; do
  case $LOT in
    L1) JOBS="0:14760:3000 1:33722:6750";;
    L2) JOBS="0:33722:3000";;
  esac
  for J in $JOBS; do
    job=${J%%:*}; rest=${J#*:}; na=${rest%%:*}; step=${rest#*:}
    for ((f=0; f<na; f+=step)); do
      t=$((f+step)); [ $t -gt $na ] && t=$na
      name=${PRE}_${LOT}_j${job}_${f}
      if [ -f ${name}_log.txt ] && grep -q duree ${name}_log.txt; then continue; fi
      now=$(date +%s); if [ $((now-T0+150)) -gt $BUD ]; then echo "BUDGET ATTEINT avant $name" >> horaire_${PRE}_${LOT}.txt; exit 0; fi
      echo "debut $name $(date)" >> horaire_${PRE}_${LOT}.txt
      ./w25a.exe run $name $TEX $LOT job=$job from=$f to=$t > /dev/null
      echo "fin $name $(date)" >> horaire_${PRE}_${LOT}.txt
    done
  done
done
echo "TOUT FINI pour $* $(date)" >> horaire_${PRE}_${LOT}.txt
