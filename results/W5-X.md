# W5-X : masque + clé périodique + transposition ; Gromark de Bean à deux alphabets libres

## Test 1 : masque quelconque (26!) + clé périodique p = 1-48 + transposition
**Hypothèse et portée** (`work/W5-X/plan.md`, fixée avant calcul) : 137 054 transpositions-indexations (affines mod 97, 98, 99 avec cases vides ; rotations simples et doubles w 2-48 ; colonnes tous ordres w 2-7 ; chacune avec son inverse), clé indexée par la position claire ou chiffrée, alphabet standard ou KRYPTOS (C-P, C+P, P-C équivalents sous masque libre). 548 216 systèmes par période. Union-find sur Z26, masque injectif.
**Témoins** : 6 plantés (une famille chacun, p 3-13, masque aléatoire) : cohérents, clair partiel exact.
**Résultat** (200 chiffrés mélangés) :
- p = 1-10 : 0 système cohérent sur K4 ; mélanges : max 5 (p = 10). **MORT.**
- p = 11, 12 : 12 et 100 cohérents ; mélanges 18,4 et 123,4 (rang 184/200, 187/200). Hasard.
- p = 13-16, 18, 20-23 : K4 = hasard (rangs 3 à 168 sur 200 ; le plus bas, p = 13 à 3/200, ne survit pas à la correction pour 48 périodes).
- p = 17, 19, 24-48 : plus de 20 % cohérents sur les mélanges. **NON TESTABLE.**
- Clair partiel (4-grammes hors lettres connues, au moins 8) : 497 systèmes sur 977 215 cohérents ; meilleur −4,56 contre −3,98 à −4,67 pour les 20 mélanges. Pas anglais.
**Verdict** : MORT p ≤ 10 ; p = 11-23 indiscernable du hasard (puissance faible du score) ; reste NON TESTABLE.

## Test 2 : Gromark base 10, amorces de Bean, deux alphabets libres
**Amorces** : l'article de Bean ne donne pas la liste des 39. Recalculées (graphe clair/chiffré, cycles, injectivité, placement) : exactement 39, dont 26717, 84393 (équivalents, comme Bean) et 98800 (citée par Bean).
**Recherche** : recuit (24 reprises × 300 000), 24 lettres en contrainte dure, quadgrammes du clair entier.
**Témoins** : clair de contrôle −4,27 ; 5/5 retrouvés (92-94 lettres sur 97, note −4,23 à −4,26) pour d'autres amorces ; amorce 98800 : 2/6 seulement.
**Bruit** (20 chiffrés dont les 73 lettres inconnues sont mélangées) : −4,98 à −5,28 (moyenne −5,14). Les deux alphabets libres ne fabriquent donc pas d'anglais.
**K4** : meilleur −5,20 (amorce 88254), illisible ; dans le bruit, loin des témoins (écart > 0,9).
**Verdict** : MORT pour 38 amorces ; 98800 faiblement testé (K4 −5,36).

**Suites (spéculatives)** : solveur plus fort pour 98800 ; Gromark à règle d'expansion autre que l'ACA avec les mêmes amorces.

## Suite : amorce 98800
Solveur renforcé pour cette amorce seule : 300 reprises (placements différents) de 100 000 itérations, 3 fils (`work/W5-X/g.cs`, `g3.exe`).
Critère fixé avant calcul (`plan.md`) : au moins 85/97 lettres justes, seuil 5 témoins frais sur 6.
Témoins (amorce vraie 98800, alphabets aléatoires) : 5/6 retrouvés (93-94/97, note −4,25 à −4,26) ; le sixième échoue (−5,01).
Bruit (20 chiffrés dont les 73 lettres inconnues sont mélangées, même budget) : −5,22 à −5,63, moyenne −5,37.
K4 : meilleur −5,35, illisible, au milieu du bruit, à plus de 1,0 des témoins.
Verdict : MORT dans la portée (l'amorce 98800 est désormais couverte comme les 38 autres).
