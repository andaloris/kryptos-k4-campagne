# W16-E : plan (écrit avant tout calcul sur K4 ou les mélanges au-delà de la période 26)
Horodatage machine : voir la dernière ligne (commande date).

## Hypothèse
Modèle de E52 lot A inchangé : C[T[i]] = S2(S1(P[i])), clé 1 de période p1 (indice i), clé 2 de période p2 (indice T[i]), clés libres, même tableau (std ou KRYPTOS), 4 flux,
contrainte k1[i mod p1] + k2[T[i] mod p2] = d (mod 26). T dans les familles ROUTE, RAIL, ROT de W15-R (route.txt, rail.txt, rot.txt : 12 608 + 4 270 + 33 940 = 50 818 groupes, T et inverses).
p1, p2 de 2 à 52 : 2 601 couples ordonnés dont 625 ANCIENS (les deux périodes <= 26) et 1 976 NOUVEAUX (au moins une période > 26). Jeu de base seulement (positions 21-33, 63-73 à partir de 0).
K4 contre 20 mélanges (textes_nul.txt). Ensuite, seulement si la durée reste < 15 min : même chose avec W5-C (../W15-R/w5c.txt).

## Outil
w15r.exe de W15-R copié tel quel (aucune modification : NP = 53, NN = 106, donc pmax = 52 accepté : les tableaux tiennent, nœuds 53 + 52 < 106 ; vérifié aussi par les témoins). Il ne sépare pas les couples :
séparation par DEUX PASSES (pmax=26 puis pmax=52) ; comptes NOUVEAUX = passe 2-52 moins passe 2-26 (h >= 1). La passe 2-26 est la régression.
Lectures et systèmes à >= 4 vérifications : séparés par p1, p2 dans le fichier de candidates.

## Portée et essais
Structures (T, p1, p2) : 50 818 x 2 601 = 132,2 M par jeu dont 100,2 M nouvelles (route 24 913 408 ; rail 8 437 520 ; rot 67 065 440). x 4 flux x 21 textes = 1,11e10 évaluations (nouvelles : 8,4e9).
Structures nouvelles à h >= 6 (mesuré sans texte, st52_* moins st26_*) : route 894 488 (3,6 %), rail 274 338 (3,3 %), rot 2 117 614 (3,2 %), soit 3 286 440 sur 100 M (3,3 %).
Avec de grandes périodes il y en a peu : c'est la limite du test ; le reste est « faible ».

## Attendu avant le calcul (connu, pas une découverte)
K4 aura un système cohérent à h = 5 pour la route #1453 (route_w=7_mk=0_id=21_idx=0_inverse), flux std-S, p1 = 2, p2 = 50 (work/W15-R/verif_principale.txt, section 3 bis ; p1 = 1 est hors portée ici).
Sur cette route seule, la session principale a trouvé 6 systèmes cohérents à h >= 4 (périodes 1 à 52) : std-S (1,50) h=5, (2,50) h=5, (19,10) h=4, (19,50) h=4, (38,10) h=4, (38,50) h=4 ; (4,50) h=3.
Hors (1,50), les 5 autres sont dans la portée (dont (19,10) et (38,10) sont des couples anciens).

## Critères (fixés par la session principale, recopiés tels quels)
- MORT si K4 n'a aucun système cohérent à 6 vérifications ou plus parmi les couples nouveaux.
- La curiosité (C5) est dite DISSOUTE si, pour le nombre de systèmes cohérents à 5 vérifications ou plus parmi les couples nouveaux, au moins 2 mélanges sur 20 font autant ou plus que K4. Elle TIENT (sans rien prouver) si K4 est seul en tête. Donner aussi la même comparaison à 4 vérifications ou plus.
- ALERTE de lecture inchangée : lecture directe hors mots connus (>= 30 fenêtres de 4 lettres dont une au moins n'est pas une lettre connue ; quadgrammes work/W2-P4/quadgrams.txt) au-dessus de -5,2 ET au moins 0,3 au-dessus du meilleur mélange.
- Anciens et nouveaux séparés partout ; seuls les nouveaux comptent pour le verdict.
Témoin retrouvé = système planté parmi les cohérents ET clair relu exact sur toutes les lettres fixées ; testable = h >= 6 (recalculé par union-find, verif16.js).

## Déjà tourné avant ce plan
1. lib16.js (copie des fonctions de chiffreur15.js), scan16.js (recherche de structures de témoins à h >= 6 avec une période > 26 : sans texte K4) : scan16.txt.
2. Témoins : chiffreur16.js (10 témoins, périodes 27-52 : route XR1-3, rail XL1-4, rot XT1-3 ; XT1 d'une première version était dans W5-C et a été remplacé), jeu de base, w15r.exe pmax=52 : verif_tw_*.txt. (Aucun texte K4.)
3. Histogrammes sans texte pmax=26 et 52 (st26_*, st52_*), d'où les parts h >= 6 ci-dessus.
4. RÉGRESSION (K4 + 20 mélanges, couples anciens, jeu de base) : ra_route, ra_rail, ra_rot (pmax=26) : comptes IDENTIQUES (hors ligne d'en-tête) aux lignes du jeu 0 de work/W15-R/k_route_cnt.tsv, k_rail_cnt.tsv, k_rot_cnt.tsv. Chiffres déjà connus.
Rien sur K4 ni les mélanges avec une période > 26.
Fri Dec 18 19:52:37     2026

## Amendement daté Fri Dec 18 19:58:25     2026
Correction : dans la liste attendue, (38,10) est un couple NOUVEAU (38 > 26) ; seul (19,10) est ancien. Ensuite ont tourné : passe 2-52 sur K4 + 20 mélanges (rb_*), K4 seul avec option tout (rk_*, liste des systèmes), famille W5-C 2-52 (rb_w5c, 162 s ; passe 2-26 = ../W15-R/reg_cnt.tsv, analyse16_w5c.txt), analyse16.js. Aucun changement de critère.
