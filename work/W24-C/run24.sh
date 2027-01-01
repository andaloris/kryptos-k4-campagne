#!/bin/bash
# run24.sh -- W24-C : passe de lots w24.exe. Usage : run24.sh <delta> <dossier_sortie> <groupe: noac|ac|acrk|acall|all> [nt]
#   noac = les 27 lots sans autocle de E62 (+ RKRK 2070) ; ac = lots avec autocle de E62 + {AC,AC}
# Entrees : w24.exe ; sorties : <dossier>/<lot>_resume.txt, _k4.tsv, _tsv.tsv, _k4v4.tsv, stdout_<lot>.txt ; journal run24_<dossier>_<groupe>.log
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W24-C" || exit 1
D=$1; OUT=$2; G=$3; NTX=${4:-0}; mkdir -p $OUT; LOG=run24_${OUT}_${G}.log; : > $LOG
w() { local n=$1; shift; echo "$(date +%H:%M:%S) debut $n delta=$D" >> $LOG; ./w24.exe lot delta=$D "$@" name=$n out=$OUT nt=$NTX > $OUT/stdout_$n.txt 2>&1; echo "$(date +%H:%M:%S) fin $n" >> $LOG; }
NOAC="L0_P_RK:P:RK:- L0_P_GR:P:GR:- L0_P_PG:P:PG:- L0_C_RK:C:RK:- L0_C_GR:C:GR:- L0_C_PG:C:PG:-
 L1_P_RKRK:P:RK:RK L2_P_GRRK:P:GR:RK L2_P_GRGR:P:GR:GR L3_C_RKRK:C:RK:RK L3_C_GRRK:C:GR:RK L3_C_GRGR:C:GR:GR
 L4_P_PGRK:P:PG:RK L4_P_PGGR:P:PG:GR L4_P_PGPG:P:PG:PG L4_C_PGRK:C:PG:RK L4_C_PGGR:C:PG:GR L4_C_PGPG:C:PG:PG
 L5_M_RKRK:M:RK:RK L5_M_RKGR:M:RK:GR L5_M_GRRK:M:GR:RK L5_M_GRGR:M:GR:GR L5_M_RKPG:M:RK:PG L5_M_GRPG:M:GR:PG L5_M_PGRK:M:PG:RK L5_M_PGGR:M:PG:GR L5_M_PGPG:M:PG:PG"
AC1="L2_P_ACAC:P:AC:AC L0_P_AC:P:AC:- L0_P_ACRK:P:AC:RK L4_P_ACPG:P:AC:PG L5_M_RKAC:M:RK:AC L5_M_PGAC:M:PG:AC"
AC2="L2_P_ACGR:P:AC:GR L5_M_GRAC:M:GR:AC"
mk() { local IFS=:; set -- $1; local n=$1 pl=$2 fx=$3 fy=$4; local a="place=$pl fx=$fx"; [ "$fy" != "-" ] && a="$a fy=$fy"; echo "$n $a"; }
run() { for l in "$@"; do set -- $(mk $l); n=$1; shift; w $n "$@"; done; }
case $G in
 noac) w L0_P_RKRK2070 place=P fx=RK fy=RK rk2070=1; run $NOAC;;
 ac) run $AC1 $AC2;;
 ac1) run $AC1;;
 ac2) run $AC2;;
 acrk) run L0_P_ACRK:P:AC:RK;;
 all) w L0_P_RKRK2070 place=P fx=RK fy=RK rk2070=1; run $NOAC $AC1 $AC2;;
esac
echo FINI >> $LOG
