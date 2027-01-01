# W9-A - resultats detailles (lot A1 de la carte W7-C), passe K4 + 20 melanges, 16/12/2026 22:13-22:28
Source : work/W9-A/analyse.txt (genere par analyse9.js). Essais = structures x 4 couples d'alphabets x 27 jeux (exacts par espace nul).
Coincidence = (structure, alphabets) distincte, coherente sur au moins un jeu AVEC lfp >= 4 ; classes base (24/24) / retrait (une lettre connue fausse) / delta (bloc 2 decale).
Temoins : 33/35 retrouves ; M4b (erreur absorbee par l'arc de 10) et M12c (L=5, lfp < 4, non testable) sont des defauts de conception, remplaces par M4d et M12e (retrouves).

| modele | structures (testables lfp>=4, base ou delta) | essais | K4 : base/retrait/delta | melanges : moy [min-max] ; avec >=1 | rang K4 /21 | non testables coherents K4 / melanges | temoins | etat |
|---|---|---|---|---|---|---|---|---|
| 1 {V,G} | 1152 (704) | 1,2e5 | 0/0/0 | 0,1 [0-2] ; 1/20 | 2 (ex 19) | 94 % / 93 % | 3/3 | mort |
| 2 {V,W} | 25344 (23458) | 2,7e6 | 0/6/0 | 1,1 [0-10] ; 5/20 | 3 | 91 % / 91 % | 2/2 | mort |
| 3 {V,GRID} | 56400 (16954) | 6,1e6 | 0/0/0 | 4,1 [0-60] ; 11/20 | 12 | 98 % / 98 % | 3/3 | peu discriminant (jeux avec erreur) ; 70 % des structures non testables |
| 4 {V,N} | 48 (12) | 5e3 | 0/0/0 | 0 ; 0/20 | 1 (ex 20) | 17 % / 21 % | 3/3 (M4d) | mort, mais 75 % des structures non testables |
| 5 {G,G} | 600 (376) | 6,5e4 | 0/0/0 | 0,1 [0-1] ; 1/20 | 2 | 94 % / 94 % | 2/2 | mort |
| 6 {G,W} | 25344 (22258) | 2,7e6 | 0/0/0 | 3,0 [0-22] ; 9/20 | 10 | 85 % / 85 % | 2/2 | mort |
| 7 {G,N} | 1200 (300) | 1,3e5 | 0/0/0 | 0 ; 0/20 | 1 (ex 20) | 20 % / 21 % | 2/2 | mort, 75 % non testables |
| 8 {G,AP} | 27648 (5230) | 3,0e6 | 0/0/0 | 1,7 [0-7] ; 11/20 | 12 | 99 % / 99 % | 2/2 | peu discriminant ; 81 % non testables |
| 9 {AP,AP} | 41616 (2125) | 4,5e6 | 0/0/0 | 0,3 [0-2] ; 5/20 | 6 | 99 % / 99 % | 2/2 | mort sur 5 % des structures, le reste NON TESTABLE |
| 10 {AP,W} | 608256 (150916) | 6,6e7 | 0/39/0 | 13,8 [0-88] ; 15/20 | 2 | 96 % / 96 % | 2/2 | peu discriminant (retrait) ; 75 % non testables |
| 11 {AP,GRID} | 1353600 (105134) | 1,5e8 | 0/5/4 | 25,0 [0-112] ; 17/20 | 8 | 99,7 % / 99,7 % | 2/2 | peu discriminant ; 92 % non testables |
| 12 {AP,N} | 1728 (144) | 1,9e5 | 0/0/0 | 0,2 [0-2] ; 3/20 | 4 | 67 % / 69 % | 3/3 (M12e) | mort, 92 % non testables |
| 13 {AC,W} | 608256 (320594) | 6,6e7 | 0/3/0 | 12,3 [1-40] ; 20/20 | 20 | 94 % / 94 % | 2/2 | peu discriminant (retrait) |
| 14 {AC,GRID} | 1353600 (368310) | 1,5e8 | 0/22/4 | 88,4 [5-388] ; 20/20 | 14 | 99 % / 99 % | 2/2 | peu discriminant (retrait) |

Base (24/24) : K4 0 coincidence testable pour les 14 modeles ; les melanges en ont 0 a 2,7 en moyenne (M14 2,7 ; M10 1,9 ; M11 1,8 ; M13 2,4).
Clair fixe : aucun systeme de K4 ne fixe les 97 lettres ; meilleur note des melanges -7,06 (M8). Alerte (>= -5,2) : aucune.
Limites : retards d'autocle <= 96, periodes <= 24, largeurs <= 48, decoupages en mots de W6-G seulement ; structures lfp < 4 non testables (non une exclusion) ; approximation prudente du lfp pour N puis AP.
