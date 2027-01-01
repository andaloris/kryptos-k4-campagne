#!/bin/bash
# W27-B run_p1b.sh : passages K4 + 20 melanges de E71 (T1 puis T3a) aux jeux 25 (delta -1) et 26 (delta +1), 3 fils, un a la fois (attend la fin de run_p2b.sh). Sorties r71k4_<lot>_d<-1|1>_*, run_p1b_log.txt
cd "$(dirname "$0")"
while ! grep -q "TOUT FINI" run_p2b_log.txt 2>/dev/null; do sleep 10; done
for d in -1 1; do for l in t1 t3a; do
  echo "$(date +%H:%M:%S) debut $l delta $d" >> run_p1b_log.txt
  if [ $l = t1 ]; then ./w27c.exe t1 set=diff delta=$d out=r71k4_T1_d$d > r71k4_T1_d$d.log 2>&1; else ./w27c.exe t3a delta=$d out=r71k4_T3a_d$d > r71k4_T3a_d$d.log 2>&1; fi
  echo "$(date +%H:%M:%S) fin $l delta $d" >> run_p1b_log.txt
done; done
echo "$(date +%H:%M:%S) TOUT FINI" >> run_p1b_log.txt
