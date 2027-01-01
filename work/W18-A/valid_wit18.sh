#!/bin/bash
# valid_wit18.sh -- W18-A : meme comparaison naif/w18, avec le chiffre plante en texte 0 et ses flux dans le sous-ensemble.
# Usage : bash valid_wit18.sh  -> valid_wit18_sortie.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W18-A"; mkdir -p valid; : > valid_wit18_sortie.txt
run() { # id place fx fy keep
  local id=$1 pl=$2 fx=$3 fy=$4 keep=$5; local fyarg=""; [ "$fy" != "-" ] && fyarg="fy=$fy"; local tag=w_${id}_$keep
  node naif18.js witsub temoins18.tsv $id valid/sub_$tag.txt valid/tx_$tag.txt 3 || { echo "$tag witsub echec" >> valid_wit18_sortie.txt; return; }
  node naif18.js run place=$pl fx=$fx $fyarg keep=$keep sub=valid/sub_$tag.txt texts=valid/tx_$tag.txt | sed '/^$/d' | sort > valid/n_$tag.txt
  ./w18.exe lot place=$pl fx=$fx $fyarg keep=$keep sub=valid/sub_$tag.txt texts=valid/tx_$tag.txt name=v_$tag out=valid dump=valid/c_raw_$tag.txt > /dev/null
  sed '/^$/d' valid/c_raw_$tag.txt | sort > valid/c_$tag.txt
  if cmp -s valid/n_$tag.txt valid/c_$tag.txt; then r=IDENTIQUE; else r=DIFFERENT; fi
  echo "$tag : naif $(wc -l < valid/n_$tag.txt) w18 $(wc -l < valid/c_$tag.txt) texte0 $(grep -c '^0' valid/n_$tag.txt) -> $r" | tee -a valid_wit18_sortie.txt
}
for keep in 24 16; do
 run W_P_RKRK_0 P RK RK $keep; run W_P_GRRK_0 P GR RK $keep; run W_P_GRGR_1 P GR GR $keep; run W_P_PGPG_2 P PG PG $keep; run W_P_PGRK_0 P PG RK $keep; run W_P_PGGR_1 P PG GR $keep
 run W_P_RK_0 P RK - $keep; run W_P_GR_1 P GR - $keep; run W_P_PG_2 P PG - $keep; run W_P_ACGR_0 P AC GR $keep
 run W_C_RKRK_0 C RK RK $keep; run W_C_GRRK_1 C GR RK $keep; run W_C_GRGR_0 C GR GR $keep; run W_C_PGGR_1 C PG GR $keep; run W_C_PGPG_2 C PG PG $keep; run W_C_RK_0 C RK - $keep
 run W_M_RKRK_0 M RK RK $keep; run W_M_RKAC_1 M RK AC $keep; run W_M_GRRK_2 M GR RK $keep; run W_M_GRGR_0 M GR GR $keep; run W_M_PGPG_2 M PG PG $keep
done
