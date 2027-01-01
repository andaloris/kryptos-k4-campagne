#!/bin/bash
# run_p2c4.sh (W27-A) : partie 2 du lot B (lecture C4) : role $1 sur 3 fils. Journal res/run_p2c4.log
cd "$(dirname "$0")"; role=$1; s=$(date +%s); echo "$(date +%H:%M:%S) debut $role" >> res/run_p2c4.log
for w in 0 1 2; do node part2_c4.js run $w 3 $role & done; wait
echo "$(date +%H:%M:%S) fin $role en $(( $(date +%s) - s )) s" >> res/run_p2c4.log
