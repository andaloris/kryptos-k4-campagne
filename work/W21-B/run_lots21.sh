#!/bin/bash
# run_lots21.sh (W21-B) : lance les 28 lots de E62 SANS autoclé (+ E59 C5 = L0_P_RKRK2070) avec w21.exe, pour un delta (0 = regression, -1 = jeu 25, 1 = jeu 26).
# Usage : bash run_lots21.sh <delta> <dossier de sortie> [texte-fichier]       Sorties : <dossier>/<lot>_resume.txt, _k4.tsv ; journal run_lots21_<dossier>.log ; priorite basse (w21.exe se met en BelowNormal), 3 fils.
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W21-B"
D=$1; OUT=$2; mkdir -p $OUT; LOG=run_lots21_$(basename $OUT).log; : > $LOG
w() { local n=$1; shift; echo "$(date +%H:%M:%S) debut $n" >> $LOG; ./w21.exe lot "$@" name=$n out=$OUT delta=$D threads=3 > $OUT/stdout_$n.txt 2>&1; echo "$(date +%H:%M:%S) fin $n" >> $LOG; rm -f avancement_$n.txt; }
w L0_P_RKRK2070 place=P fx=RK fy=RK rk2070=1
for l in L0_P_RK:P:RK:- L0_P_GR:P:GR:- L0_P_PG:P:PG:- L0_C_RK:C:RK:- L0_C_GR:C:GR:- L0_C_PG:C:PG:- L1_P_RKRK:P:RK:RK L2_P_GRRK:P:GR:RK L2_P_GRGR:P:GR:GR \
 L3_C_RKRK:C:RK:RK L3_C_GRRK:C:GR:RK L3_C_GRGR:C:GR:GR L4_P_PGRK:P:PG:RK L4_P_PGGR:P:PG:GR L4_P_PGPG:P:PG:PG L4_C_PGRK:C:PG:RK L4_C_PGGR:C:PG:GR L4_C_PGPG:C:PG:PG \
 L5_M_RKRK:M:RK:RK L5_M_RKGR:M:RK:GR L5_M_GRRK:M:GR:RK L5_M_GRGR:M:GR:GR L5_M_RKPG:M:RK:PG L5_M_GRPG:M:GR:PG L5_M_PGRK:M:PG:RK L5_M_PGGR:M:PG:GR L5_M_PGPG:M:PG:PG; do
  IFS=: read n pl fx fy <<< "$l"; a="place=$pl fx=$fx"; [ "$fy" != "-" ] && a="$a fy=$fy"; w $n $a; done
echo "FINI" >> $LOG
