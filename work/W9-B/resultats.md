# W9-B, lot B : resultats detailles (heures lues a l'horloge ; passe K4 du 16/12 22:55 au 17/12 00:55)

Passe principale : K4 (rang 0) + 20 premiers melanges de work/W6-F/melanges.txt, 21 chiffres par modele, tous finis (res/, analyse.txt, analyse.json).
Temoins : 45 (tem/, tem/verif.txt) ; 41 retrouves au tag attendu, 4 temoins « une lettre fausse » (B3b, B5b, B6b, B15) retrouves a la classe base :
le test E3 est trop faible pour voir l'erreur (parametres plantes retrouves, erreur non detectee). Aucune alerte (24/24 + quadgramme > -5,2) : 0.

| Modele | Essais par chiffre (systemes) | K4 coherents (lfp>=4) | Melanges : coherents moy (lfp>=4 moy) | Temoins | Etat |
|---|---|---|---|---|---|
| B1 {M,W} | ~1,1e3 | 62+28 (0) | 87 / 7 (0) | ok | peu discriminant : aucun systeme coherent a lfp>=4 ; tout est a L>=6 |
| B2 {M,QG} | 2,8e6 | 528 000 (26) | 164 000 / 574 000 (0,2 / 2,2) | ok | testable p<=9 (M>QG) et p<=5,9 (QG>M) ; K4 dans le bruit des melanges ; mort sur ces p |
| B3 {Q,G} | 5e3 | 4 200 (0) | 2 100 (0) | ok (err : base) | peu discriminant : aucun lfp>=4 |
| B4 Q>AC | 1,4e4 | 12 727 (0) | 12 700 (0) | ok | NON TESTABLE (les melanges sont tous coherents) |
| B5 {Q,GR} | 2,1e7 | 14,5e6 (14) | 14,7e6 (62) | ok (err : base) | testable p<=3 ; K4 dans le bruit ; mort sur p<=3, non testable au-dela |
| B6 {Q,RK} | 3,3e6 | 2,3e6 (2) | 2,3e6 (3) | ok (err : base) | idem B5 |
| B7 G>M | 1,2e3 | 30 (0) | 147 (0) | ok | peu discriminant |
| B8 AP>M | 140 | 65 (0) | 75 (0) | ok | peu discriminant |
| B9 AC>M | 288 | 126 (0) | 124 (0) | ok | peu discriminant |
| B10 {G,QG} | 1,3e8 | 0 | 0 | ok (ok, err, delta) | MORT (p<=14) |
| B11 AP>QG | 5,5e8 | 1,7e8 (13 474) | 1,7e8 (16 763) | ok | testable p<=2 ; mort ; non testable p>=3 (K4 rang 15/21) |
| B12a QG>AC | 6,0e8 | 0 | 0 | ok | MORT (L<=24, p<=12) |
| B12b AC>QG | 1,0e8 | 0 | 0 | ok | MORT (L<=24, p<=12) |
| B13 {GR,QG} | 2,1e7 (+ 1e7 amorces) | 0 | 0 | ok (ok, err, delta) | MORT (p<=12) |
| B14 {RK,QG} | 1,8e11 implicites | 2 (2) | 0,3 (0,3) | ok (ok, err) | MORT : 2 coincidences a p=15 (retrait), clair note -7,6 (hasard) ; melanges aussi jusqu'a 2 |
| B15 {QG,N} | 3,5e5 | 114 156 | 104 245 | ok (ok ; err : base) | testable p<=4 ; mort ; non testable au-dela |

Meilleur clair note : K4 -7,646 (B14 p=15), melanges -7,70 a -7,35 : niveau aleatoire.

## Ecarts au plan (declares)
- B12a/B12b : L = 1..24, p <= 12 (plan : L<=72, p<=14 / 16) ; B13 : p <= 12 ; B15 : p <= 12 (plan : 16) ; B14 : p <= 15.
- Les cellules « flux + QG » ajoutent le flux dans l'espace d'indice du QG : les deux ordres de la paire donnent un seul modele.
- Non couverts : QG type IV, flux sur un tableau different du QG, AC>QG en forme Var, alphabets hors alphabets.txt, segmentation hors 44 coupes de mots.
- Pre-filtre par paires pour B13 (3 paires disjointes, 2 sur 3 ou 3 sur 4) : exact a une erreur pres, valide par les temoins.
- Temoins regeneres une fois (parametres plantes trop faibles en B3 a B6 et B2b) ; premiers runs de temoins sans filtre : fichiers > 1 Go supprimes.
