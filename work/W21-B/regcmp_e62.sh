#!/bin/bash
# regcmp_e62.sh (W21-B) : compare les resumes de la passe delta = 0 (dossier $1) a ceux d'origine de work/W18-A/res, ligne par ligne, en ignorant la duree et le nom de chaine du jeu. Usage : bash regcmp_e62.sh res_reg62 > regcmp_e62_out.txt
cd "C:/Users/utilisateur/Desktop/k4-campagne/work/W21-B"; ok=0; ko=0
for f in $1/*_resume.txt; do n=$(basename $f); o=../W18-A/res/$n
  if [ ! -f $o ]; then echo "ABSENT origine $n"; ko=$((ko+1)); continue; fi
  if diff <(sed 's/ ; duree [0-9.]* s//' $f | tr -d '\r') <(sed 's/ ; duree [0-9.]* s//' $o | tr -d '\r') > /dev/null; then ok=$((ok+1)); else echo "ECART $n"; diff <(sed 's/ ; duree [0-9.]* s//' $f | tr -d '\r') <(sed 's/ ; duree [0-9.]* s//' $o | tr -d '\r') | head -6; ko=$((ko+1)); fi
  # liste des cellules K4 coherentes testables
  if ! diff -q <(tr -d '\r' < ${f%_resume.txt}_k4.tsv) <(tr -d '\r' < ${o%_resume.txt}_k4.tsv) > /dev/null; then echo "ECART k4.tsv $n"; ko=$((ko+1)); fi
done
echo "lots identiques $ok ; ecarts $ko"
