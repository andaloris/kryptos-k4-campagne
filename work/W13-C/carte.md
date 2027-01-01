# W13-C — carte des « superpositions » encore possibles (18/12/2026, à partir de 17:20)

Rédigée SANS aucun calcul sur K4. Forme reprise de work/W7-C/carte.md. Programme de décompte (A1 seulement) :
`node work/W13-C/compter_triplets.js > work/W13-C/triplets_compte.txt` (il ne lit pas le chiffré ; il lit la table
des 144 paires de W7-C).

## Deux rappels qui pèsent sur toute la carte
- **Jugement d'un empilement.** Un système empilé se juge sur la cohérence EXACTE aux 24 lettres connues et contre des
  mélanges du chiffré, jamais sur la lisibilité qu'atteint un optimiseur : chaque étage ajouté donne de la liberté
  (brief, C4 ; fausse alerte W5-D du 18/12, journal l. 1206-1225).
- **Alignement.** Hypothèse partagée SOUTENUE (brief, W6-O H2) : la lettre i du clair est en face de la lettre i du
  chiffré (Sanborn, NYT 2010 : NYPVTT « when deciphered » donne BERLIN ; même forme en 2014 et 2020). Toute case qui
  contient un étage T (qui déplace les lettres) a donc un a priori faible : plausibilité plafonnée à 1.

## États
COUVERTE (référence + portée réelle) ; ÉQUIVALENTE (règle) ; NON TESTABLE (inconnues contre 24 contraintes) ;
VIDE ET TESTABLE (inconnues, vérifications, espace, faux positifs, coût, plausibilité 1-3) ; ATTRIBUÉE (autre agent).

## Plausibilité 1-3 (chiffre fait à la main, 1989-1990, Sanborn avec Scheidt) : sources du dossier seulement
- 3 : jamais atteint ici. Aucune source ne parle de TROIS étages ; Scheidt dit « plus d'un étage » (W4-E, W9-I fait 4).
- Étages notés 3 : M (Scheidt : « masking technique », masque en première étape, W9-I fait 4) ; V (K1/K2 = Vigenère
  KRYPTOS à mot-clé, brief). Notés 2 : QG (H9 de W6-O : tableau « légèrement différent » pour K1/K2) ; RK (« creativity »,
  « who says it is even a math solution », brief et W6-O F5) ; AC, AP, G (procédés de manuel, W7-C classement) ; GR
  (Bean conclut au Gromark, table W4-L ligne 2) ; N (dates des deux événements, brief indice 1). Notés 1 : W, GRID
  (aucune source), Q (alphabets libres : clé non compacte, contraire à H8 de W6-O).
- Règle P (triplet aligné) : 2 si un étage M, V ou QG est présent et si tous les étages valent 2 ou plus ; sinon 1.
- Tout ce qui contient T : 1 (H2). Bloc ou fractionnement : 1 (aucune source ; Sanborn doute que ce soit « math »).

---------------------------------------------------------------------------------------------------------------
## A1. Trois étages alignés (12 étages de W7-C, 1 728 triplets ordonnés)

### Règles de réduction (appliquées dans cet ordre par compter_triplets.js)
- F1 M∘M = M. F2 = R1 de W7-C : Q absorbe M, V, Q, QG ; V∘QG, QG∘V, QG∘QG = Q(ppcm). F3 W∘W = W (W7-C). F4 N∘N = N2,
  clé de chiffres 0-18 (morte sur tableau std ou KRYPTOS, W7-C N→N ; à alphabet libre, 21,7 inconnues sur 24).
  Si deux étages adjacents fusionnent, le triplet EST une paire de W7-C : il prend son état.
- R4 (W7-C) : autoclé par le chiffré en dernier. Le chiffré est connu partout, donc X→Y→AC = (X→Y) lu sur
  D_L = C ∓ C(i−L). Si la paire X→Y est non testable, le triplet aussi ; sinon le test de la paire se rejoue sur D
  pour L = 1..96 (×96 systèmes).
- R2 (W7-C) : des flux additifs consécutifs (V, G, GR, RK, W, GRID, N) sur un MÊME tableau commutent : l'ordre n'est
  pas un modèle distinct. Sur deux tableaux différents ce n'est plus linéaire (variante du même test, pas une case).
- V∘V n'est PAS fusionné : V(ppcm) est vrai mais perd la structure (p1 + p2 inconnues au lieu de ppcm). Les paires
  de W7-C qui contiennent V couvrent donc {V, V, X} seulement si ppcm(p1, p2) ≤ 24 (période maximale de T1, E34).
- Décompte U : inconnues libres touchées aux 24 positions, au plus petit paramètre réaliste : V = p (p ≥ 3),
  G = p + 1, QG = p (+ 29 064 à 1,26 M alphabets énumérés), W = L ≥ 3, AP = 2L (L ≥ 1), AC = 0 (décalage énuméré,
  linéaire si suivi de flux additifs ; 2 s'il est suivi de M, Q ou QG), GR, RK = 0 (flux énumérés : 2,2e5 amorces,
  17 430 fenêtres), GRID ≥ 15, N = 17 (24·log26 10), M = 10 (ÉTALONNÉ sur E20 : M→V reste testable jusqu'à p = 12
  par injectivité ; le compte naïf, 13 lettres claires distinctes, serait trop sévère). Q non fusionné avec deux
  autres étages : NON TESTABLE (le test de E3 ne garde aucune vérification).
- R5 : VIDE ET TESTABLE = au moins 4 vérifications (c = 24 − u ≥ 4) ET faux positifs attendus ≤ 0,1 sur la portée
  (log10 FP = log10(systèmes) + log10(27 jeux × 8 flux) − 1,415·c). Le décompte est une ESTIMATION au plus petit
  paramètre ; la « marge » dit combien de rangs de clé on peut ajouter avant de perdre la testabilité.

### Décompte (triplets_compte.txt)
| état | triplets | classes |
|---|---|---|
| ÉQUIVALENTE à un étage (Q, M) | 52 | 2 |
| ÉQUIVALENTE à une paire de W7-C | 225 (9 couvertes, 93 testées, 123 non testables) | 78 |
| NON TESTABLE | 815 (549 avec GRID ou N, 229 avec Q non fusionné, 19 R4 sur paire non testable, 18 masque + autre) | 199 multiensembles |
| VIDE ET TESTABLE | 635 (310 de plausibilité 2, 325 de plausibilité 1) | 151 multiensembles (70 + 81) |
| ATTRIBUÉE W13-S | 1 (V→V→V, trois clés périodiques libres, même tableau) | 1 |
Total 1 728. COUVERTE en propre : aucune classe entière. Sous-cas couverts : V→V→V à clés CONNUES (E23 : 1 à 3 couches
PALIMPSEST/ABSCISSA/KRYPTOS ; E26 : 1-2 couches de 132 mots ; E25) ; {V, V, X} pour ppcm ≤ 24 par la paire (V, X).

### Classes restantes de plausibilité 2 (70 multiensembles ; détail, ordres et marges dans triplets_compte.txt)
Groupées par l'étage qui porte la plausibilité. u = inconnues au plus petit paramètre (pire ordre) ; c = vérifications.
| groupe | multiensembles | u / c | log10 FP (pire) | coût estimé | note |
|---|---|---|---|---|---|
| A1-a masque + mot-clé + autoclé chiffré | {M,V,AC} | 13-15 / 9-11 | −7 | E20 M1 rejoué sur D, 96 L × 2 tableaux : minutes | M→V→AC = E20 sur D (R4), exact |
| A1-b masque + mot-clé + texte de la sculpture | {M,V,RK} | 13 / 11 | −7,6 | 17 430 fenêtres × E20 sur C − t, p ≤ 7 : ~1 h | M→(V+RK) même tableau |
| A1-c masque + deux mots-clés | {M,V,V} | 16 / 8 | −6,2 | E20 étendu, p1 + p2 ≤ 9 | ppcm ≤ 12 déjà dans E20 |
| A1-d masque + flux énuméré(s) | {M,RK,RK} {GR,M,RK} {GR,GR,M} {AC,M,RK} {AC,GR,M} {AC,AC,M} {AP,M,…} {G,M,…} {M,QG,…} | 10-16 / 8-14 | −2 à −9 | minutes à heures (1e8-1e13 systèmes pour GR×GR) | T3 de W7-C étendu |
| A1-e deux mots-clés + flux | {RK,V,V} {GR,V,V} {AC,V,V} {AP,V,V} {G,V,V} | 6-10 / 14-18 | −12 à −18 | {RK,V,V} : ~1e8 petits systèmes linéaires, minutes | nouveau seulement si ppcm > 24 |
| A1-f mot-clé + deux flux | {RK,RK,V} {GR,RK,V} {GR,GR,V} {AC,RK,V} {AC,GR,V} {AC,AC,V} {AP,RK,V} {AP,GR,V} {AC,AP,V} {AP,AP,V} {G,…,V} | 3-11 / 13-21 | −9 à −22 | de secondes ({AC,AC,V}) à jours ({GR,GR,V} : 5e10 paires d'amorces) | linéaire, exact |
| A1-g Quagmire mot-clé + autre | {AC,QG,*} {AP,QG,*} {G,QG,*} {GR,QG,*} {QG,RK,*} {QG,QG,*} | 3-11 / 13-21 | −2 à −13 | 1e12-1e19 systèmes : heures à hors de portée | lourd, faible |
Les 81 classes de plausibilité 1 contiennent W, GRID, N sans M/V/QG, ou n'ont que des flux sans étage de type K1/K2
(ex. {AC,AC,AC} : aucune inconnue, test exact en secondes, mais aucune source).

### Ce que A1 laisse
Beaucoup de cases formellement testables, parce que la plupart des étages de W7-C ont peu d'inconnues. Aucune n'a
plus de 2 en plausibilité (aucune source pour trois étages). Les plus économes en hypothèses sont celles qui
ajoutent UN étage au couple sourcé {M, V} (Scheidt + K1/K2) : A1-a, A1-b, A1-c.

---------------------------------------------------------------------------------------------------------------
## A2. Empilements mixtes avec UN étage T (60 cases : 6 motifs × 10 familles)
A = étage aligné ; par défaut la clé périodique V (6 variantes), les autres A sont dans la justification.
« ST » = clé indexée par la position claire, « TS » = par la position chiffrée ; les E-lignes testent les deux.
Familles : COL colonnes ordre libre ; MC colonnes à mot-clé ; DBL double colonnes ; ROUTE routes de grille (spirales,
diagonales, Nihilist, Cadenus) ; RAIL ; DEC décimations ; ROT rotations de grille (K3) ; MYSZ Myszkowski ; AMSCO ;
FLEISS grille tournante 10×10 (97 + 3 nulles). Plausibilité de toute case : 1 (H2).

| motif | famille | état | justification |
|---|---|---|---|
| A-T, T-A | COL | COUVERTE | V p ≤ 16 : w ≤ 10 E6, 11 E10, 12-16 E15, 17 E18 ; p 17-52 w ≤ 8 E48 ; inverse w 19-25 E24 ; M+V w ≤ 7 E27 ; RK w ≤ 8 E29 ; Quagmire IV, autoclé 1-96, clé courante derrière 165 065 T (W4-L l. 19). Reste w 18-30 direct : NON TESTABLE exactement (w! > 6e15), heuristique arrêtée par l'utilisateur (E24, W4-G). |
| A-T, T-A | MC | COUVERTE | ⊂ COL pour w ≤ 17 ; 229 634 mots p 1-26 (W4-L l. 10) ; 70 mots de la sculpture (E6). |
| A-T, T-A | DBL | ATTRIBUÉE W5-D | w ≤ 8 chacune, clé avant/entre/après : E16 ; mots-clés w 4-14 p ≤ 19 : W4-L l. 18 ; ordres libres 9-14 : W5-D en cours (recuit, clé avant ou après). |
| A-T, T-A | ROUTE | COUVERTE | E22 (14 187 routes), E6 (boustrophédon), W4-L l. 12 (Nihilist 10×10, Cadenus, trapèze, diagonales, 116 M) et l. 20. |
| A-T, T-A | RAIL | COUVERTE | E6, W4-L l. 10 et l. 20 (rail, redefence). |
| A-T, T-A | DEC | COUVERTE | E6 (affines), E25 (mod 98/99), E48 (p 17-52), E41 F1 (clé indexée par décimation). |
| A-T, T-A | ROT | COUVERTE | E6 (simple et double, w ≤ 48), E25 (procédé exact de K3), E23. |
| A-T, T-A | MYSZ | VIDE ET TESTABLE ×2 | Couvert w ≤ 8 (E22), mots thématiques ≤ 18 (L3). Reste w 9-10 à motifs libres : 7,1e6 et 1,0e8 motifs × 2 sens × T/T⁻¹ ; u = p, c = 24 − p ; FP < 0,1 jusqu'à p ≈ 14 ; coût ~1-10 h processeur (code W3-R). |
| A-T, T-A | AMSCO | VIDE ET TESTABLE ×2 | Couvert w ≤ 8 (E22, L2). Reste w 9-12 : 9!·4 = 1,5e6 à 12!·4 = 1,9e9 ; c = 24 − p ; minutes à heures. |
| A-T, T-A | FLEISS | NON TESTABLE ×2 | 4^25 = 1,1e15 grilles (10,6 inconnues) + p ; énumération hors de portée, pas d'élagage connu (« bloqué », W4-L l. 12). |
| A-T-A | COL | ATTRIBUÉE W13-K | V libre, T de W5-C (colonnes w 2-8, décimations : 112 624 distinctes), V libre. Clés connues : E23, E26. Au-delà de w 8 : non attribué (même test, coût ×w!). |
| A-T-A | DEC | ATTRIBUÉE W13-K | même lot. |
| A-T-A | MC | VIDE ET TESTABLE | ordres de dictionnaire w 9-17 (≤ 229 634) ; u = p1 + p2 ; c ≥ 4 pour p1 + p2 ≤ 18 ; heures. |
| A-T-A | ROUTE, RAIL, ROT | VIDE ET TESTABLE ×3 | ~1,5e4 + ~1e3 + ~2e3 permutations, même solveur que W13-K : secondes à minutes. |
| A-T-A | MYSZ, AMSCO | VIDE ET TESTABLE ×2 | w ≤ 8 : 2,2e6 et 3,7e5 permutations (E22) × couples de périodes : heures. |
| A-T-A | DBL | NON TESTABLE | deux ordres libres + deux clés libres : liberté ≫ 24 au-delà de w ≈ 6 ; heuristique seulement (interdit par la règle C4). |
| A-T-A | FLEISS | NON TESTABLE | comme ci-dessus. |
| T-A-T | COL | COUVERTE | E16 : clé « entre » deux colonnes w ≤ 8. w 9-14 : NON TESTABLE exactement (W5-D ne met pas la clé entre). |
| T-A-T | DEC | COUVERTE | décimation∘clé∘décimation = clé indexée par décimation : E41 F1 (23 880 indexations). |
| T-A-T | MC | VIDE ET TESTABLE | couples de mots-clés (1 837² = 3,4e6, W4-L l. 18 : position de la clé non dite) × p ≤ 16 ; minutes. |
| T-A-T | ROUTE, RAIL, ROT | VIDE ET TESTABLE ×3 | couples de permutations structurées (≤ 2e8) × p ≤ 16 ; heures. Clés connues : E23. |
| T-A-T | DBL | NON TESTABLE | trois transpositions : seules les lectures naturelles sont publiées (W4-L l. 11). |
| T-A-T | MYSZ, AMSCO, FLEISS | NON TESTABLE ×3 | couples de ≥ 1e6 permutations ou grilles libres. |
| A-A-T, T-A-A | COL | VIDE ET TESTABLE ×2 | Couvert : V+V même tableau = V(ppcm ≤ 52) → A-T ; M+V+T p ≤ 10 (E27, w 2-7) ; clés connues (E23, E26). Reste : deux clés libres à ppcm > 52, {RK, V}+T (1,7e4 fenêtres × 1,1e5 T × p : ~4e11 tests, heures), A+AC en dernier (R4 : E6 rejoué sur D, minutes). |
| A-A-T, T-A-A | MC, ROUTE, RAIL, DEC, ROT, MYSZ, AMSCO | VIDE ET TESTABLE ×14 | même reste ; E27 n'a ni rail, ni routes, ni Myszkowski, ni AMSCO. |
| A-A-T, T-A-A | DBL, FLEISS | NON TESTABLE ×4 | liberté de T trop grande. |
Décompte A2 : COUVERTE 14, ATTRIBUÉE 4 (W5-D ×2, W13-K ×2), VIDE ET TESTABLE 30, NON TESTABLE 12.

---------------------------------------------------------------------------------------------------------------
## A3. Étages par blocs ou à fractionnement (42 cases : 7 systèmes × 6 compagnons)
Compagnons : seul ; + couche connue (clés de K1-K3) ; + clé périodique libre V (avant ou après) ; + masque libre M ;
+ T ; + autoclé chiffré en dernier (R4). Plausibilité de toute case : 1.

| système | compagnon | état | justification |
|---|---|---|---|
| Hill 2×2 | seul ; couche connue | COUVERTE ×2 | E14, E19 (alphabets mixtes), E30 (une erreur) ; E14 (couche K1/K2). |
| Hill 2×2 | + V | VIDE ET TESTABLE | avant ou après, c'est Hill + un vecteur de blocs périodique libre : LINÉAIRE. 6 + 2P inconnues (P = période en blocs) contre 22 équations ; c ≥ 4 pour P ≤ 6. Gauss mod 2 et 13, 4 alphabets × 2 phases × P ≤ 12 : secondes. |
| Hill 2×2 | + M | VIDE ET TESTABLE | E19 n'a que std/KRYPTOS. Énumérer (A, b) : 1,1e8 (157 248 matrices inversibles × 676) ; σ côté chiffré : 14 lettres distinctes pour 24 valeurs, c ≈ 10, FP ≈ 1e-6 ; minutes. |
| Hill 2×2 | + T | VIDE ET TESTABLE | linéaire par T (1,1e5 de W5-C) : c ≈ 16, minutes. (zeyeteam, W4-L « non atteint », non compté.) |
| Hill 2×2 | + AC | VIDE ET TESTABLE | Hill sur D, 96 L, linéaire : secondes. |
| Hill 3×3 | seul ; couche connue | COUVERTE ×2 | E14, E19, E30. |
| Hill 3×3 | + V ; + M | NON TESTABLE ×2 | 12 + 3P inconnues contre ~21 équations (P ≥ 2) ; masque : ≥ 22 inconnues, 26^12 matrices. |
| Hill 3×3 | + T ; + AC | VIDE ET TESTABLE ×2 | linéaire par T ou par L : c ≈ 9 ; minutes. |
| Hill 4×4 | seul ; couche connue | COUVERTE ×2 | E19 (affine et linéaire, couche avant ou après), E30 (trou g 60-62 non couvert). |
| Hill 4×4 | + V, + M, + T, + AC | NON TESTABLE ×4 | 16-20 inconnues contre 16-20 équations : 0 à 4 vérifications ; E30 trouve déjà 1 311 systèmes cohérents avec une erreur. |
| bifide/trifide (6×6, 7×7, 3×3×3) | seul ; couche connue | COUVERTE ×2 | E14, E19 (périodes 2-20) ; 12 000 systèmes avec couche (W1-C). |
| bifide/trifide | + V | VIDE ET TESTABLE | p ≤ 3 seulement : énumérer 26^p décalages × 420 configurations, union-find : secondes. Puissance à mesurer sur mélanges (marge mince : 47-48 égalités pour 52 coordonnées). |
| bifide/trifide | + M | ÉQUIVALENTE | masque côté clair absorbé dans le carré (bifide seul, COUVERT) ; côté chiffré : deux carrés, NON TESTABLE. |
| bifide/trifide | + T | NON TESTABLE | taux de SAT par T inconnu, probablement élevé (marge mince) ; 1,1e5 T → faux positifs ≫ 1 tant qu'il n'est pas mesuré. |
| bifide/trifide | + AC | VIDE ET TESTABLE | D = bifide(P) exactement : test de E14 sur D, 96 L, secondes. |
| Playfair (6×6, sériée) | seul ; couche connue | COUVERTE ×2 | Bean (W4-L l. 1 : 5×5, sériée w 21 et 7), E14 (6×6, avec couche). |
| Playfair | + V | VIDE ET TESTABLE | p ≤ 3 énumérés × z3 : minutes à heures. |
| Playfair | + M | ÉQUIVALENTE | masque absorbé dans le carré (Playfair seul, COUVERT). |
| Playfair | + T ; + AC | VIDE ET TESTABLE ×2 | 1 200/1 200 morts avec couche (W1-C) : faux positifs par configuration très bas ; z3 par T : heures ; sur D : minutes. |
| deux-carrés | seul | COUVERTE | E14, E19. |
| deux-carrés | + couche connue, + V, + T, + AC | NON TESTABLE ×4 | déjà sous-déterminé avec une couche connue (20 SAT sur 1 200, ~1,7 % par configuration, E14) ; ×1e5 T ou ×96 L : faux positifs ≫ 1. |
| deux-carrés | + M | ÉQUIVALENTE | masque absorbé dans les carrés. |
| quatre-carrés | seul (carrés libres), + couche, + V, + T, + AC | NON TESTABLE ×5 | SAT sur 71 % des mélanges (E19) ; carrés clairs std/KRYPTOS seuls : morts (E19). |
| quatre-carrés | + M | ÉQUIVALENTE | masque absorbé. |
Décompte A3 : COUVERTE 11, ÉQUIVALENTE 4, VIDE ET TESTABLE 11, NON TESTABLE 16.
Hors carte, déjà fermés : Wheatstone, Slidefair, Portax (E42) ; Chaocipher, M-94 (L5) ; ADFGVX (sortie hors 26 lettres, W6-O).

---------------------------------------------------------------------------------------------------------------
## B. Superposition physique sur la sculpture (12 cases)
| case | état | justification |
|---|---|---|
| B1 clé lue en 1D sur les textes de la sculpture (K1-K3 clair et chiffré, tableau, Morse) | COUVERTE | E7 (22,9 M alignements), E13 (alphabets mixtes), E29 (avec une T), E36-E38 (en paire) ; texte anglais quelconque : W4-L l. 7. |
| B2 panneau sur panneau, case contre case, décalages dr, dc, miroir gauche-droite (lecture par transparence, lettres vues de dos) | COUVERTE | E33 : 6 sources (tableau haut, bas, entier ; panneau K1+K2 ; K3+K4 ; chiffré entier), dr −27..27, dc −31..31, miroir ou non, calage gauche/droite, 24 flux : 2,0e6 tests, 3/3 témoins. |
| B3 texte de la sculpture écrit en colonnes puis posé sur K4 | COUVERTE | E31 (C) : 442 162 fenêtres, w 2-48, 8 dispositions. |
| B4 clé 2D de E33 + table lettre de clé → décalage INCONNUE (tableau « légèrement différent », H9) | VIDE ET TESTABLE | E7/E13 l'ont fait en 1D, pas en 2D. Inconnues : une valeur par lettre de clé distincte (~12-16 sur 23 couvertes) ; c ≈ 8-11 ; 1,7e5 dispositions × 2 sens ; FP ≈ 1e-6 ; secondes. Plausibilité 2 (H9 ; « creativity »). |
| B5 clé 2D de E33 + masque libre (M) | VIDE ET TESTABLE | comme T3 {M,RK} de W7-C avec les dispositions de E33. u ≈ 10, c ≈ 13, 2e6 systèmes, FP ≈ 1e-11 ; secondes. Plausibilité 2 (masque de Scheidt + superposition). |
| B6 clé 2D de E33 + clé périodique libre (V), même tableau | VIDE ET TESTABLE | comme T1 {V,RK} avec les dispositions 2D. u = p, c = 24 − p, 2e6 × 24 périodes, FP < 0,1 jusqu'à p ≈ 16 ; secondes. Plausibilité 2 (K1/K2 + superposition). |
| B7 clé 2D + autoclé chiffré (R4 : E33 sur D) | VIDE ET TESTABLE | aucune inconnue, 2e6 × 96 L, FP ≈ 1e-26 ; secondes. Plausibilité 1. |
| B8 retournement haut-bas ou rotation de 180° d'un panneau (ordre des rangées inversé) | VIDE ET TESTABLE | E33 n'a que le miroir dans la rangée. Même test, ×2 dispositions ; secondes. Plausibilité 1 (citation « flip that chart » SANS source, visant sans doute K3 : W9-I fait 5). |
| B9 calage physique réel des lettres (coordonnées mesurées, rangées de 29-33 lettres non alignées) | NON TESTABLE | données manquantes : aucune photo transcrite case par case (E33, W7-M suite 1). Le balayage dc de E33 ne couvre qu'un décalage constant par rangée. |
| B10 grille à trous (Cardan) libre posée sur un panneau pour choisir la clé | NON TESTABLE | grille libre = clé libre : 24 inconnues pour 24 contraintes. Grille structurée = FLEISS (A2). |
| B11 clé 2D après une transposition de K4 (W7-M suite 2) | NON TESTABLE | 2e6 dispositions × 1e5 T : FP ≫ 1 ; et a priori faible (H2). |
| B12 coordonnées ou dates lues sur la sculpture en clé de chiffres | COUVERTE | preuve de fenêtre E12 (toute clé de chiffres 0-9, std/KRYPTOS) ; Weltzeituhr E8. |
Décompte B : COUVERTE 4, VIDE ET TESTABLE 5, NON TESTABLE 3.

---------------------------------------------------------------------------------------------------------------
## C. Superposition de messages : K4 et K5 « en profondeur » (5 cases ; RIEN calculé)
Faits (W2-P3, brief sous E17, W4-S) : K5 non publié au 13/12/2026 ; 97 caractères ; « similar coding system to K4 » ;
« BERLINCLOCK in the same position as in K4 » = position dans le CLAIR (lettre du 12/11/2025, une seule
transcription) ; AFP : « similar but not identical » ; RR : K5 = autre clair + « coding chart » du même type ; Wired
2026 : K5 deviendra soluble APRÈS K4. Rien ne dit que le CHIFFRÉ se répète.
| case | état | ce qu'on peut préparer sans K5 |
|---|---|---|
| C1 test décisif de profondeur : C5[64-74] = NYPVTTMZFPK ? | NON TESTABLE (attente K5) | prêt : work/W2-P3/k5_depth.py (témoins retrouvés). Python absent sous Windows : le lancer par python3 dans WSL (env.json). Une égalité sur 11 lettres a une chance ≈ 26^-11 par hasard : verdict immédiat. |
| C2 profondeur stricte : clé fonction de la position seule (V, G, GR, RK, N, GRID, Q, et toute composition de ceux-là ; PAS les autoclés ni W) | NON TESTABLE (attente) | écrire et valider SUR TÉMOINS PLANTÉS un solveur « deux clairs en profondeur » (C4 − C5 = P4 − P5 sur tableau connu ; modèle de quadgrammes, faisceau ou Viterbi ; 24 + 11 lettres connues). Sur alphabets libres (Q), la profondeur ne donne que le motif d'égalités C4[i] = C5[i] ⇔ P4[i] = P5[i] : préparer aussi ce test-là. |
| C3 même flux, autre départ (profondeur décalée de s) | NON TESTABLE (attente) | même solveur, 97 décalages ; le compte de coïncidences C4[i] = C5[i+s] contre le hasard (IoC croisé) se code d'avance. |
| C4 même méthode, autre clé (« similar but not identical ») | NON TESTABLE (attente) | lister les familles dont une partie serait PARTAGÉE (alphabet QG, masque M, ordre T, tableau) : là, 11 lettres connues de plus doublent les contraintes sur la partie partagée. Les familles « non testables » de A1-A3 à rouvrir alors : Q à longues périodes, quatre-carrés libres, M + flux. |
| C5 K5 n'aide qu'après K4 (Wired 2026) | NON TESTABLE | rien : si c'est le sens de la phrase, K5 ne débloque K4 que par la profondeur (C1-C3). |

---------------------------------------------------------------------------------------------------------------
## Cases attribuées à d'autres agents (placées, non traitées)
- W13-K : A2, A-T-A, familles COL et DEC de W5-C (V libre, T, V libre).
- W13-S : A1, {V,V,V} (et quatre clés, hors des 1 728 triplets).
- W5-D : A2, A-T et T-A, famille DBL, ordres libres 9-14 (recuit, carte graphique, en cours).

## Décompte global
| section | COUVERTE | ÉQUIVALENTE | ATTRIBUÉE | NON TESTABLE | VIDE ET TESTABLE | total |
|---|---|---|---|---|---|---|
| A1 (triplets) | 0 | 277 | 1 | 815 | 635 (310 de plausibilité 2) | 1 728 |
| A2 | 14 | 0 | 4 | 12 | 30 (plausibilité 1) | 60 |
| A3 | 11 | 4 | 0 | 16 | 11 (plausibilité 1) | 42 |
| B | 4 | 0 | 0 | 3 | 5 (3 de plausibilité 2) | 12 |
| C | 0 | 0 | 0 | 5 | 0 | 5 |

## Classement des cases vides et testables (plausibilité × testabilité / coût)
1. B5 clé 2D de la sculpture + masque libre. Pl 2, secondes, c ≈ 13.
2. B6 clé 2D de la sculpture + clé périodique libre p 1-24. Pl 2, secondes.
3. A1-a {M, V, AC} : masque + mot-clé + autoclé chiffré = E20 rejoué sur D_L. Pl 2, minutes.
4. B4 clé 2D + table clé → décalage inconnue. Pl 2, secondes.
5. A1-b {M, V, RK} : masque + mot-clé + clé courante de la sculpture (E20 sur C − t). Pl 2, ~1 h.
Ensuite : {RK,V,V} à ppcm > 24 (pl 2, minutes) ; Hill 2×2 + V ou + M (pl 1, secondes-minutes) ; B7, B8 (pl 1,
secondes) ; Myszkowski / AMSCO larges (pl 1, heures).

## Ce qu'aucun test à 24 lettres ne peut décider
Q (alphabets libres) aux périodes non mortes de E3 et tout empilement qui le contient ; GRID et N2 dans tout
empilement ; quatre-carrés libres ; deux-carrés avec couche ; Hill 4×4 avec un compagnon ; colonnes libres au-delà
de w 17 et doubles colonnes au-delà de w 8 (exactement : seulement par heuristique) ; grille tournante ; clé
jetable de 97 positions ; clé courante tirée d'un livre inconnu ; deux systèmes (E32) ; calage physique réel (données).
Ni, bien sûr, une erreur de gravure hors des 27 jeux de lettres connues.

## Avis
Formellement, la carte laisse beaucoup de cases vides et testables (plus de 600 triplets alignés), parce que les
étages élémentaires ont peu d'inconnues. Ce nombre ne mesure pas une chance : aucune source ne parle de trois étages,
les curiosités ne désignent rien (E41), et tout étage T contredit H2. Les seules cases qui combinent deux éléments
SOURCÉS (masque de Scheidt, mot-clé de K1/K2, sculpture lue « avec créativité ») sont B4-B6 et A1-a/b, toutes bon
marché ; chacune est sous 0,1 % à mon avis. Au-delà, rien de sérieux : la suite utile reste un fait nouveau (K5).
