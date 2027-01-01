#!/bin/bash
# run_lots18.sh -- W18-A : passes K4 + 20 melanges, jeu de base, lots L1-L5 (apres la regression L0). Sorties : res/<nom>_resume.txt, journal run_lots18.log
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W18-A"; : > run_lots18.log
w() { local n=$1; shift; echo "$(date +%H:%M:%S) debut $n" >> run_lots18.log; ./w18.exe lot "$@" name=$n out=res > res/stdout_$n.txt 2>&1; echo "$(date +%H:%M:%S) fin $n" >> run_lots18.log; }
w L1_P_RKRK place=P fx=RK fy=RK
w L2_P_GRRK place=P fx=GR fy=RK
w L2_P_GRGR place=P fx=GR fy=GR
w L3_C_RKRK place=C fx=RK fy=RK
w L3_C_GRRK place=C fx=GR fy=RK
w L3_C_GRGR place=C fx=GR fy=GR
w L4_P_ACPG place=P fx=AC fy=PG
w L4_P_PGRK place=P fx=PG fy=RK
w L4_P_PGGR place=P fx=PG fy=GR
w L4_P_PGPG place=P fx=PG fy=PG
w L4_C_PGRK place=C fx=PG fy=RK
w L4_C_PGGR place=C fx=PG fy=GR
w L4_C_PGPG place=C fx=PG fy=PG
w L5_M_RKRK place=M fx=RK fy=RK
w L5_M_RKAC place=M fx=RK fy=AC
w L5_M_PGAC place=M fx=PG fy=AC
w L5_M_RKGR place=M fx=RK fy=GR
w L5_M_GRRK place=M fx=GR fy=RK
w L5_M_GRGR place=M fx=GR fy=GR
w L5_M_RKPG place=M fx=RK fy=PG
w L5_M_GRPG place=M fx=GR fy=PG
w L5_M_PGRK place=M fx=PG fy=RK
w L5_M_PGGR place=M fx=PG fy=GR
w L5_M_PGPG place=M fx=PG fy=PG
w L5_M_GRAC place=M fx=GR fy=AC
w L2_P_ACGR place=P fx=AC fy=GR
echo "FINI" >> run_lots18.log
