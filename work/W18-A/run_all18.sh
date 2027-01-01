#!/bin/bash
# run_all18.sh -- W18-A : PASSE FINALE (programme final) : regression L0, lots L1-L5 sur le jeu de base, puis jeux a une lettre retiree
#   (tous les lots sauf {AC,GR} en (P) et (M), dont la passe de base dure une minute). Journal : run_all18.log ; sorties : res/, res_rem/.
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W18-A"; mkdir -p res res_rem; : > run_all18.log
w() { local n=$1; shift; echo "$(date +%H:%M:%S) debut $n" >> run_all18.log; ./w18.exe lot "$@" name=$n out=res > res/stdout_$n.txt 2>&1; echo "$(date +%H:%M:%S) fin $n" >> run_all18.log; }
# lots : nom place fx fy [extra]
LOTS="L0_P_AC:P:AC:- L0_P_RK:P:RK:- L0_P_GR:P:GR:- L0_P_PG:P:PG:- L0_C_RK:C:RK:- L0_C_GR:C:GR:- L0_C_PG:C:PG:- L0_P_ACRK:P:AC:RK
 L1_P_RKRK:P:RK:RK L2_P_GRRK:P:GR:RK L2_P_GRGR:P:GR:GR L3_C_RKRK:C:RK:RK L3_C_GRRK:C:GR:RK L3_C_GRGR:C:GR:GR
 L4_P_ACPG:P:AC:PG L4_P_PGRK:P:PG:RK L4_P_PGGR:P:PG:GR L4_P_PGPG:P:PG:PG L4_C_PGRK:C:PG:RK L4_C_PGGR:C:PG:GR L4_C_PGPG:C:PG:PG
 L5_M_RKRK:M:RK:RK L5_M_RKAC:M:RK:AC L5_M_PGAC:M:PG:AC L5_M_RKGR:M:RK:GR L5_M_GRRK:M:GR:RK L5_M_GRGR:M:GR:GR L5_M_RKPG:M:RK:PG L5_M_GRPG:M:GR:PG L5_M_PGRK:M:PG:RK L5_M_PGGR:M:PG:GR L5_M_PGPG:M:PG:PG"
LONGS="L5_M_GRAC:M:GR:AC L2_P_ACGR:P:AC:GR"
mk() { local IFS=:; set -- $1; local n=$1 pl=$2 fx=$3 fy=$4; local a="place=$pl fx=$fx"; [ "$fy" != "-" ] && a="$a fy=$fy"; echo "$n $a"; }
w L0_P_RKRK2070 place=P fx=RK fy=RK rk2070=1
for l in $LOTS $LONGS; do set -- $(mk $l); n=$1; shift; w $n "$@"; done
for rem in $(seq 0 23); do for l in $LOTS; do set -- $(mk $l); n=$1; shift
  ./w18.exe lot "$@" rem=$rem name=${n}_r$rem out=res_rem > res_rem/stdout_${n}_r$rem.txt 2>&1; done; echo "$(date +%H:%M:%S) fin jeu sans couple $rem" >> run_all18.log; done
echo "FINI" >> run_all18.log
