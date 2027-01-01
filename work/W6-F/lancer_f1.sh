#!/bin/bash
# W6-F F1 : lance 3 processus Python (nice 15) sur K4 + 30 melanges, puis attend leur fin. Reprise automatique (f1_run_w*.jsonl).
# Lancer en arriere-plan : wsl.exe -d Ubuntu-22.04 -- bash /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W6-F/lancer_f1.sh
cd /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W6-F
for k in 0 1 2; do
  nice -n 15 python3 -B f1_run.py $k 3 30 > f1_run_w$k.err 2>&1 &
done
wait
echo fini > f1_fini.txt
