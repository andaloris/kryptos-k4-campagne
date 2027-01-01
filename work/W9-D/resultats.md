# W9-D : detail par famille (17/12/2026, fin 13:02). Sorties brutes : res/*.txt ; agregat : agreg_out.txt ; plan : plan.md
Temoins (avant K4) : D1 7/7 (5 justes, 1 lettre connue fausse retrouvee au retrait 9, 1 decale), D2a 3/3, D2b 3/3, D2c 3/3 (les 3 avec lettre fausse retrouves au bon retrait). Aucun bug de decryptage (0 sur toutes les passes).
Reprise : coupure par limite d'usage apres la tranche 0 de D1 ; pilote corrige (code de sortie), portee inchangee ; defaut de tableau (p2 = 25, 26 en jeux decales) corrige, passe delta D1 refaite entierement.
## D1 (7 771 887 mot-phases x 32 configurations x 26 periodes, 21 textes ; jeux decales : K4 + 5 melanges)
- Jeu de base, 24/24, >= 4 verifications : K4 11 coincidences distinctes, melanges moy 14,3 (6 a 24), rang 17/21 ; attendu par formule 21. Toutes a p2 = 24 (5 verifications), aucune pour p2 <= 23 (attendu < 0,04). Aucune ne se lit : meilleur clair K4 -6,18 (partiel). Aucun b ne correspond a un mot (match 0 sur 2760 lignes K4).
- Une lettre fausse tolerée (23/24, >= 4) : K4 1909, melanges moy 2037 (1560 a 2786), rang 13/21.
- Jeux decales (K4 + 5 melanges) : K4 840, melanges moy 799 ; une erreur : 0 partout.
- p2 = 25, 26 : non testables (< 4 verifications) en base.
## D2 (654 267 alphabets x 5 dispositions x 2 signes ; 21 textes)
- a) autocle par le clair, L 1-9 et 34-48 : exact K4 22 (melanges moy 31,9, rang 6/21 ; attendu 30) ; une erreur 157 (moy 224). Meilleur clair K4 -5,03 sur 30 quadgrammes (36 lettres fixees, dont les lettres connues : le score vient des cribs) ; un melange fait -4,75. Aucun clair lisible.
- b) autocle par le chiffre, L 1-69 : exact K4 16 (moy 8,3, rang 6/21 ; attendu 15) ; une erreur 25 (moy 92). Meilleur K4 -7,38.
- c) cle progressive, p 1-24, d 1-25 : exact K4 4 (moy 21,5, rang 16/21 ; attendu 14) ; une erreur 786 (moy 882). Meilleur K4 -6,30. Jeux decales : K4 300, melanges moy 256.
- L 10-12, 30-33, 49-52 (a) et L > 69 (b) : < 4 verifications, non testables, non calcules. d = 0 laisse a W9-Q.
## Verdict
Aucune alerte : aucun clair, complet ni partiel, ne se lit ; K4 est dans le bruit des melanges dans toutes les familles (rangs 3 a 17 sur 21).

## Reprise du 17/12 (audit W10-V, fin 15:07) : D2 corrige. Fichiers : work/W9-D/reprise/ (plan_reprise.md, d2r.cs, d2r.exe, res/, agreg_r_out.txt)
Temoins de l'auditeur, avant K4 : T1 (QII-KRY, autocle chiffree L69, GUERTEN construction 2) RETROUVE (clair partiel -4,22) ; S2 (QI-std, cle lue dans l'alphabet du chiffre, L5) RETROUVE en famille d (clair complet -4,04), non retrouve en famille a (portee d'origine) ; T2 (progressive p24, d25) retrouve, BON clair a d = 25 (-3,94) a cote de la ligne d = 12 fausse (-6,03).
R1 (D2c, tous les pas, liste W9-L) : compte des systemes exacts inchange (K4 4, melanges 21,5, une erreur 786 / 882,5) ; les deux pas des 4 systemes exacts de K4 notes : -7,03 -7,21 -7,41 -7,16 ; meilleur clair K4 -6,30 (melanges jusqu'a -5,97). Rien.
R2 (construction 2, 610 589 alphabets) : D2a exact K4 23 (melanges 26,5, rang 8/21), D2b 7 (9,1, rang 6), D2c 8 (11,3, rang 13) ; meilleurs clairs K4 -5,19 / -6,36 / -6,29.
R3 (D2a, cle lue dans l'alphabet du chiffre, QI et QII, retards 1-9 et 34-48) : liste 1 : exact K4 149 (melanges 20,7 en moyenne mais jusqu'a 174, rang 2/21) ; construction 2 : K4 26 (11,3 ; max 28, rang 2/21). Les comptes sont plus larges que pour D2a (faux positifs attendus ~24 par texte sur 4 dispositions, queue lourde sur les melanges). Meilleur clair K4 -5,32 (liste 1) et -4,44 (construction 2, une erreur, 34 lettres fixees dont 23 connues : BLDTOBEDLINCLOCK, illisible, le score vient des cribs ; les melanges font -4,65 a -4,73).
Alertes automatiques (nq >= 20, > -4,8, une erreur) : 3 lignes, toutes a 34-36 lettres fixees dont les cribs ; aucune lisible ; aucune a 24/24. Aucun systeme exact ne fixe plus de lettres que les cribs et leurs chaines. Bugs de dechiffrement : 0.
Verdict : D2 a, b, c reste DEAD in scope, maintenant aussi pour la construction 2, les deux pas de D2c et la lecture de cle dans l'alphabet du chiffre.
