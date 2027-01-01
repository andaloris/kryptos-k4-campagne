# W6-R : cle courante (textes de la sculpture) x grande liste de transpositions

**Hypothese** : K4 = transposition simple composee avec une cle courante lue dans les textes de la sculpture. Plan fige avant calcul : `work/W6-R/plan.md`.

**Portee exacte**
- Textes (`data/sources.txt`, fautes d'origine gardees) : clairs K2 (2 variantes), K3, K1+K2+K3 (2 variantes) ; chiffres K2, K3, K1+K2+K3 ; 10 lectures du tableau ; morse `E_0123456` (107 lettres) ; chacun dans les deux sens. K1 (63 lettres) et les autres lectures du morse (76-81) sont trop courts pour 97 lettres : NON testes.
- 17 430 fenetres de 97 lettres distinctes (tous decalages).
- 6 formes (Vig, Beau, Var x alphabet standard ou KRYPTOS) x 2 indexations (position du clair ou du chiffre).
- Les 202 376 transpositions de W3-K/W4-K (generateur copie ; la liste contient deja chaque permutation et son inverse).

**Essais** : 202 376 x 12 x 17 430 = 4,23e10 configurations pour K4 (13 s sur 6 fils).

**Temoins** : 7 chiffres plantes par un chiffreur Node separe (clairs, chiffres, tableau, morse ; deux indexations ; colonnes et rotations, directes et inverses) : 7/7 retrouves a 24/24 avant K4.

**Contre le hasard** : K4 au mieux 6 lettres justes d'affilee (33 configurations ; 1 982 a 5 lettres). 4 melanges de K4 (meme code) : 37 a 112 a 6 lettres, 1 026 a 3 834 a 5 lettres, maximum 7. K4 est dans la fourchette des melanges. Aucun passage 24/24.

**Verdict** : MORT dans la portee.

**Limites** : cle strictement alignee sur la position (pas de decalage par mot) ; seulement les transpositions de la liste ; texte du tableau et du morse tels que saisis dans `sources.txt` (non reverifies).

**Suites (speculatives)** : aucune sur cette voie ; la cle courante avec transposition de la liste est epuisee.

Code : `work/W6-R/cle_courante.cs`, `gen_textes.js`, `temoins.js` ; sorties `temoin_log.txt`, `k4_log.txt`, `melange_log.txt`.
