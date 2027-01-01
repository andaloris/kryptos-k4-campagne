#!/bin/bash
# W23-B lancer.sh : lance un lot de h23.exe. Usage : lancer.sh <t2a|t2b|t3a|t3b> <textes> <prefixe> <jeux>
# Entrees : route.txt rail.txt rot.txt (+ *_deja.txt pour h4a). Sorties : <prefixe>_cnt.tsv _cand.tsv _fait.txt avancement_*.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W23-B"
NEW="route.txt,rail.txt,rot.txt"; ALL="route.txt,rail.txt,rot.txt,route_deja.txt,rail_deja.txt,rot_deja.txt"
case "$1" in
 t2a) ./h23.exe run h4a "$2" "$3" "$4" m=2 perm=$ALL excl=1 ;;
 t2b) ./h23.exe run h4b "$2" "$3" "$4" m=2 perm=$NEW ;;
 t3a) ./h23.exe run h4a "$2" "$3" "$4" m=3 perm=$ALL excl=1 ;;
 t3b) ./h23.exe run h4b "$2" "$3" "$4" m=3 perm=$NEW ;;
esac
