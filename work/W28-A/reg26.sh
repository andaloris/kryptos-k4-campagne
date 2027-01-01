#!/bin/bash
# reg26.sh (W28-A, reprise 26/12) : regressions au jeu de base au nouvel emplacement (K4 non lu : texte 0 = res/textes_regression.txt, copie de M01) puis demonstrations. Sorties : res/reg26_*.
cd "$(dirname "$0")"; export W28_NOK4=1; T=res/textes_regression.txt; R=res/reg26_regressions.txt; : > $R
node lot21.js run reg_gr_j0 gr 0 $T minutes=15 >/dev/null; node lot21.js merge reg_gr_j0 gr 0 $T >/dev/null
node lot21.js run reg_rk_j0 rk 0 $T minutes=15 >/dev/null; node lot21.js merge reg_rk_j0 rk 0 $T >/dev/null
echo "lot21 gr jeu 0 contre W21-B p1_gr_j0 : $(node regcmp28.js res/reg_gr_j0_textes.tsv ../W21-B/res/p1_gr_j0_textes.tsv)" >> $R
echo "lot21 rk jeu 0 contre W21-B d1b_rk_j0 : $(node regcmp28.js res/reg_rk_j0_textes.tsv ../W21-B/res/d1b_rk_j0_textes.tsv)" >> $R
node regcmp_e50_28.js >> $R
for l in c3 c5; do node dlots28.js run $l 15 textes=$T out=res/reg26_d >/dev/null; node cmp26.js w17 $l res/reg26_d >> $R; done
rm -rf res/reg26_d
node c4_28.js regress >> $R
node nu28.js regress >> $R
node verif_dlots28.js >> $R
node equiv28.js >> $R
echo FIN >> $R
