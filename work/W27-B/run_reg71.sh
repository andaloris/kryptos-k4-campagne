#!/bin/bash
# W27-B run_reg71.sh : REGRESSION E71 au jeu 0 (delta=0) : w27c.exe t1 et t3a sur K4 + 20 melanges, a comparer a work/W21-C/k4_T1_* et k4_T3a_* (compare71.js). 3 fils.
cd "$(dirname "$0")"; L=run_reg71_log.txt
echo "$(date +%H:%M:%S) debut reg T1" >> $L; ./w27c.exe t1 set=diff delta=0 out=r71reg_T1 > r71reg_T1_stdout.txt 2>&1; echo "$(date +%H:%M:%S) fin reg T1" >> $L
echo "$(date +%H:%M:%S) debut reg T3a" >> $L; ./w27c.exe t3a delta=0 out=r71reg_T3a > r71reg_T3a_stdout.txt 2>&1; echo "$(date +%H:%M:%S) fin reg T3a" >> $L
echo "$(date +%H:%M:%S) TOUT FINI" >> $L
