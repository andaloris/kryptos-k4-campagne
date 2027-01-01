# W9-Q : Quagmire à UN alphabet mêlé inconnu + clé périodique

**Hypothèse** : un seul alphabet A inconnu (QI, QII, QIII formes D/S ; QIV deux mots-clés), clé de période 1-52.

**Portée et essais** (work/W9-Q/resultats.md)
1. Faisabilité exacte, alphabet libre, 27 jeux, K4 + 20 mélanges.
2. Mots-clés : 56 792 alphabets, puis grande liste W9-L (1 264 810) ; QIV par rencontre au milieu.
3. Énumération exacte puis recuit ; bruit sur 10-20 mélanges.

**Témoins** : 17/17, 35/35, grande liste 3/3, partie 3 : 4 ou 5 sur 5.

**Résultats contre le hasard**
- Exclusions exactes : QI-std 1-12, 15, 22, 43, 44 ; QII 1-9, 11, 12, 14, 17, 21, 42, 43 ; au jeu de base QIII-D 1-26, QIII-S 1-15, 17-22.
- Mots-clés : meilleur clair -6,57 (mélanges jusqu'à -5,39).
- Grande liste : K4 de rang 3 à 21 sur 21 selon le flux ; seul rang 1 : QIV-D à 6 vérifications, retombé 9/21 à 8. Meilleur clair -5,35, un mélange fait -4,92.
- Partie 3, rang de K4 parmi les mélanges faisables : QI-std p13/16/19/23 5/6, 6/6, 2/3, 3/11 ; QI-KRY p16/19/20/23 4/11, 6/6, 7/21, 3/11 ; QII-std p16/19/20 4/11, 1/8 (+0,01), 14/21 ; QII-KRY p16/19/20 1/11 (+0,13), 2/7, 3/21. Illisibles.
- Le -5,13 de QII-KRY p20, arbitré bruit : rang 3/21.

**Verdict**
- MORT : QI-std 13, 16, 19 ; QI-KRY 16, 19 ; QII-std 16 ; toutes listes de mots-clés.
- Dans le bruit : autres configurations de la partie 3.
- NON TESTABLE : p24, p26, QII-std 23 ; QIII-S 16, 23-33.
- Alerte de famille : K4 > -4,8, ou +0,3 sur tous les mélanges (10 au moins). Jamais atteinte.

**Suites (spéculatives)**
1. QIII-S : voisinage large, lettres connues en contrainte dure.
2. p24, p26 : meilleur élagage.
