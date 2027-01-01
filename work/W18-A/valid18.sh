#!/bin/bash
# valid18.sh -- W18-A : compare w18.exe (rencontre au milieu / jointure / direct) a naif18.js (naif) sur des sous-ensembles.
# Usage : bash valid18.sh   -> valid18_sortie.txt (une ligne par configuration : nombre de cellules coherentes, identite)
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W18-A"; mkdir -p valid; : > valid18_sortie.txt
run() { # place fx fy keep tag [extra args]
  local pl=$1 fx=$2 fy=$3 keep=$4 tag=$5; shift 5
  local fyarg=""; [ "$fy" != "-" ] && fyarg="fy=$fy"
  node naif18.js run place=$pl fx=$fx $fyarg keep=$keep sub=valid/sub.txt "$@" | sed '/^$/d' | sort > valid/n_$tag.txt
  ./w18.exe lot place=$pl fx=$fx $fyarg keep=$keep sub=valid/sub.txt name=v_$tag out=valid dump=valid/c_raw_$tag.txt threads=3 "$@" > /dev/null
  sed '/^$/d' valid/c_raw_$tag.txt | sort > valid/c_$tag.txt
  if cmp -s valid/n_$tag.txt valid/c_$tag.txt; then r=IDENTIQUE; else r=DIFFERENT; fi
  echo "$tag $pl $fx $fy keep=$keep : naif $(wc -l < valid/n_$tag.txt) cellules-textes, w18 $(wc -l < valid/c_$tag.txt) -> $r" | tee -a valid18_sortie.txt
}
node naif18.js mksub 5 60 80 30 > valid/sub.txt
for keep in 16 24; do
 run P RK RK $keep prk$keep; run P GR RK $keep pgrk$keep; run P GR GR $keep pgg$keep; run P PG PG $keep ppp$keep; run P PG RK $keep ppgrk$keep; run P PG GR $keep ppgg$keep
 run P AC RK $keep pack$keep; run P AC GR $keep pacg$keep; run P AC PG $keep pacp$keep; run P AC - $keep pac$keep; run P RK - $keep prks$keep; run P GR - $keep pgrs$keep; run P PG - $keep ppgs$keep
 run C RK RK $keep crk$keep; run C GR RK $keep cgrk$keep; run C GR GR $keep cgg$keep; run C PG GR $keep cpgg$keep; run C PG PG $keep cpp$keep; run C RK - $keep crks$keep; run C GR - $keep cgrs$keep
 run M RK RK $keep mrk$keep; run M RK AC $keep mrkac$keep; run M GR AC $keep mgrac$keep; run M PG AC $keep mpgac$keep; run M RK GR $keep mrkgr$keep; run M GR GR $keep mgg$keep; run M PG PG $keep mpp$keep; run M GR RK $keep mgrrk$keep; run M PG RK $keep mpgrk$keep
done
