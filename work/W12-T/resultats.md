# W12-T : résultats détaillés (transposition simple x substitution périodique / Quagmire, avant ou après)
Plan : plan.md (horodaté 17/12 23:38, avant tout calcul sur K4). Programmes : chiffreur.js (témoins), w12t.cs/w12t.exe (solveur),
verif.js (contrôle des témoins), analyse.js (synthèse), lancer_K4.sh (enchaînement), attendu_A.txt / attendu_B.txt (hasard attendu).
Tableaux complets : resultats_calc.md. Sorties brutes : kA_*, kB1_*, kB2_* (cnt = comptes par vérifications, cand = lectures, resume).

## Essais (systèmes testés)
- Lot A : 112 624 groupes (194 240 transpositions engendrées) x 2 ordres x 36 périodes (17-52) x 6 variantes x 27 jeux = 1,3136e9 par texte,
  x 21 textes = 2,76e10.
- Lot B : 13 200 groupes (20 160 transpositions de largeur 7) x 2 ordres x 5 périodes (7, 14, 19, 20, 21) x 10 flux x 56 792 alphabets
  = 7,50e10 par texte, x 21 textes = 1,57e12 (jeu de base). Réduction aux 5 périodes décidée avant K4 d'après le débit mesuré (plan.md).
- Faux positifs attendus (somme 26^-vérifs, par texte) : lot A jeu de base 257 à >= 3 vérifs (7 061 sur 27 jeux) ; lot B 200 (tous >= 4 vérifs).

## Témoins (chiffreur séparé, écrit avant le solveur)
- Lot A : 11 plantés (A5 s'est révélé n'avoir que 2 vérifications à L=52 : non testable ; remplacé par A11, qui a 5 vérifications à L=52,
  donc au bord : cohérent mais 10 quadgrammes seulement, non discriminant). Testables : 9 sur 9 retrouvés (A1, A2, A3, A4, A6 avec UNE lettre
  connue fausse retrouvée par le jeu « sans couple 5 » (note -4,73), A7, A8, A9 à 3 vérifs note -3,88, A10), dans les deux ordres, largeur 7,
  décimations 38, 59, 78, périodes 17, 19, 20, 21, 25, 38. Détail : tA_verif.txt.
- Lot B : 5 sur 5 retrouvés (QIII-D ST p19, QI-kry-S TS p20, QII-std-D ST p21, QIII-S TS p14, QII-kry-S ST p7). Détail : tB_verif.txt.
- Critère : cohérent à >= 3 vérifs et (>= 7 vérifs, hasard < 1e-3, ou note > -5,0 avec >= 30 quadgrammes). Une lecture TS laisse peu de
  quadgrammes entièrement fixés (note -99 fréquente) : le test TS repose alors sur les vérifications seules.

## K4 contre 20 mélanges
Lot A (jeu de base) : systèmes cohérents à >= 3 vérifs : K4 169, mélanges 118 à 489 (moyenne 270) ; rang de K4 19 sur 21 (1 = le plus haut).
Vérifications maximales : K4 4, mélanges 4 ou 5. Meilleure note : K4 -7,43 (sur 48 quadgrammes, ST B-std L25, 3 vérifs), meilleur mélange -6,74 ;
rang 13 sur 21. 27 jeux : K4 5 089 cohérents à >= 3 vérifs (rang 19), meilleure note -6,89 (mélanges jusqu'à -6,47).
Paires désignées (largeur 7 x période 19, 20, 21, 38) : 0 système cohérent à >= 3 vérifs pour K4 ET pour les 20 mélanges sur 19, 20, 21 ; à 38,
0 pour K4 (mélanges M04 12, M09 6, M17 6, M19 18). Largeur 7, toutes périodes : K4 14 (mélanges 13 à 182). Décimations 19/38/59/78 : K4 0 (mélanges 0 à 4).
Lot B : cohérents à >= 4 vérifs : K4 202 (186 à 4, 15 à 5, 1 à 6) ; mélanges 75 à 932 (moyenne 4 vérifs 209, 5 vérifs 18, 6 vérifs 0,8) ; rang de K4 : 5 sur 21.
Meilleure note : K4 -7,36, meilleur mélange -7,16 ; rang 5 sur 21. Tous les cohérents sont en ordre TS (ST à p 19-21 : 9 vérifs ou plus, jamais cohérent).
Alerte : non (aucun système cohérent de K4 au-dessus de -5,2 ; meilleure note K4 = -7,36 à -7,43).

## Verdict
MORT dans la portée (lots A et B). Limites : lot B limité aux périodes 7, 14, 19, 20, 21 et à la largeur 7 ; lecture TS peu informative
(décalage des jeux 25-26 défini par bloc de plaintext, choix déclaré) ; périodes 45-52 en ST à 1-2 vérifs non testables ; QIV non couvert au-delà de QIII.
