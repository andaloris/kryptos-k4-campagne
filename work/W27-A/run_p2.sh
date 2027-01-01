#!/bin/bash
# run_p2.sh (W27-A) : partie 2 (lecture) du lot A et de C2 : rôle $1 (temoin|fausse|K4) sur 3 fils (part2.js run w 3 $1), puis rien d'autre.
# Usage : bash run_p2.sh <role>   (arrière-plan) ; journal res/run_p2.log
cd "$(dirname "$0")"; role=$1; s=$(date +%s); echo "$(date +%H:%M:%S) debut $role" >> res/run_p2.log
for w in 0 1 2; do node part2.js run $w 3 $role & done; wait
echo "$(date +%H:%M:%S) fin $role en $(( $(date +%s) - s )) s" >> res/run_p2.log
