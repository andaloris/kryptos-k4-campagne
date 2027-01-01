# W20-C — carte des superpositions, version 2 (18/12/2026, vague 20)

Mise à jour de work/W13-C/carte.md après E49 à E66 (vagues 13 à 19). AUCUN calcul sur K4. Un seul programme,
qui ne lit pas le chiffré : `node work/W20-C/reclasser_A1.js > work/W20-C/reclasser_A1.txt` (applique aux classes A1
de W13-C la table d'état écrite dans le script). Sources : K4_BRIEF.md, JOURNAL.md (l. 1184-1983), results/W13-* à
W19-*, W5-D. Les fiches et le brief font foi ; rien n'a été relancé.

## États (version 2)
- **COUVERTE** : exclusion exacte (ou heuristique, dit) sur toute la case, dans la portée annoncée par W13-C.
- **COUVERTE-T** : morte là où 24 lettres donnent assez de vérifications ; le reste de la case est NON TESTABLE
  (c'est la forme de presque toutes les exclusions depuis E49 : « mort où h ≥ 6, faible ailleurs »).
- **PARTIELLE** : une partie couverte, une partie VIDE ET TESTABLE (le reste est dit).
- **EN COURS** : W20-A ou W20-B. **ÉQUIVALENTE**, **NON TESTABLE**, **VIDE ET TESTABLE** : comme W13-C.

## Ce qui pèse sur toute la carte (inchangé, rappelé)
- Lettre i en face de lettre i : SOUTENU (brief, Shared assumptions). Tout étage T : plausibilité 1.
- Aucune source ne parle de trois étages (W13-C) ; Scheidt parle d'une « masking technique » ; K1/K2 = Vigenère sur
  le tableau KRYPTOS ; K3 = transposition (rotations de grille). Plausibilité 3 : toujours jamais atteinte.
- Presque toutes les exclusions depuis E49 : jeu de base (parfois + 24 jeux à lettre retirée), même tableau à tous
  les étages, périodes ≤ 20 ou ≤ 26, et « mort » seulement là où h ≥ 6 (ou cellule où ≤ 1 mélange sur 20 est cohérent).
  « Couverte » veut donc toujours dire : dans cette portée-là.

---------------------------------------------------------------------------------------------------------------
## A1. Trois étages alignés (1 728 triplets ordonnés, 151 classes « vides et testables » dans W13-C)

Détail classe par classe : reclasser_A1.txt. Résumé :

| état | triplets | classes | références |
|---|---|---|---|
| ÉQUIVALENTE (à un étage ou à une paire de W7-C) | 277 | 80 | inchangé (dont 123 triplets équivalents à une paire NON TESTABLE) |
| COUVERTE-T, plausibilité 2 | 105 | 24 | E50, E53, E57, E58, E59, E60, E62 (+ E20) ; voir ci-dessous |
| COUVERTE-T, {V,V,V} (ex-attribuée W13-S) | 1 | 1 | E49 : 141 jeux de périodes forts ; 1 689 jeux NON TESTABLES (rang plein) |
| PARTIELLE | 18 | 3 | {AC,G,M} {G,GR,M} {G,M,RK} : E62 a le flux progressif énuméré (575 formes) ; G à base périodique libre : vide |
| VIDE, plausibilité 2, sans QG | 72 | 13 | voir A1-v1 |
| VIDE, plausibilité 2, avec QG | 115 | 30 | voir A1-v2 |
| VIDE, plausibilité 1 | 325 | 81 | voir A1-v3 |
| NON TESTABLE | 815 | 199 | non recompté (GRID, N, Q non fusionné, M + étage sans vérification) |

Les 24 classes de plausibilité 2 couvertes, avec la portée réelle (brief) :
- Masque + clé + flux : {M,V,AC} E50 lot 1 + E59 C4 (p 1-12 ; ordre (AC,M,V) p 1-3 seulement ; non testable p ≥ 5 à
  L > 25) ; {M,V,RK} E50 lot 2 (p 1-7, jeu de base) ; {M,V,V} E20 + E59 C1 (p1 + p2 ≤ 12 ; au-delà non testable).
- Masque + deux flux : {AC,AC,M} E59 C2 ; {AC,M,RK} E59 C3 + E62 ; {AC,GR,M} E62 ; {M,RK,RK} E59 C5 + E62 ;
  {GR,M,RK} {GR,GR,M} E62. Avec autoclé, v ≤ 4 partout : test PEU DISCRIMINANT (K4 comme les mélanges).
- Deux clés libres + flux (p 2-26, ppcm > 24, 55 couples sur 250 testables) : {RK,V,V} E53 ; {AC,V,V} {AP,V,V}
  {G,V,V} {GR,V,V} E57 (AP : décalages 1-5 seulement ; G : pas q ≠ p1, p2).
- Une clé libre (p 1-20) + deux flux : {AC,AC,V} {AC,RK,V} {AC,AP,V} {AP,AP,V} {AP,RK,V} {RK,RK,V} E58 ;
  {AC,GR,V} {AP,GR,V} {GR,RK,V} {GR,GR,V} E60.
Limites communes : même tableau aux trois étages ; périodes ≤ 20 ou 26 ; fenêtres de la sculpture = les 17 430 de W6-R ;
Gromark = amorces de 2 à 5 chiffres ; jeux décalés (lettre perdue ou ajoutée) NON rejoués.

### A1-v1. Vides, plausibilité 2, sans QG (13 classes, 72 triplets)
| groupe | classes | u / c (W13-C) | coût estimé | remarque |
|---|---|---|---|---|
| masque + mot-clé + Gromark | {GR,M,V} | 13 / 11 | minutes (E50 lot 2 avec 221 082 flux au lieu de 17 430 fenêtres : ×13) | seule case {M, V, flux} restée vide |
| masque + autoclé par le clair | {AP,M,V} {AC,AP,M} {AP,AP,M} {AP,GR,M} {AP,M,RK} {AP,G,M} | 12-16 / 8-12 | secondes à minutes | AP n'est lisible que là où P(i−L) est connu : L ≤ 12 ou 30-52 ; puissance de E20 M6 |
| clé progressive + mot-clé + flux | {AC,G,V} {AP,G,V} {G,G,V} {G,GR,V} {G,RK,V} | 7-11 / 13-17 | minutes (solveurs W17-A/W17-B + flux d·⌊i/q⌋) | G = clé périodique + glissement : quatre termes, peu de chose de nouveau |
| masque + clé progressive + mot-clé | {G,M,V} | 17 / 7 | minutes | marge 1 : testable à p ≤ 3 environ |
Plausibilité 2 (règle P de W13-C) mais aucune source ne désigne ces triplets ; AP et G sont des « procédés de manuel ».

### A1-v2. Vides, plausibilité 2, avec QG (30 classes, 115 triplets)
{AC,AC,QG} {AC,AP,QG} {AC,G,QG} {AC,GR,QG} {AC,M,QG} {AC,QG,QG} {AC,QG,RK} {AC,QG,V} {AP,AP,QG} {AP,G,QG} {AP,GR,QG}
{AP,M,QG} {AP,QG,QG} {AP,QG,RK} {AP,QG,V} {G,G,QG} {G,GR,QG} {G,QG,QG} {G,QG,RK} {G,QG,V} {GR,GR,QG} {GR,M,QG}
{GR,QG,QG} {GR,QG,RK} {GR,QG,V} {M,QG,RK} {M,QG,V} {QG,QG,RK} {QG,RK,RK} {QG,RK,V}.
QG = tableau à alphabet mot-clé (29 064 à 1,26 M alphabets, E44) + clé périodique. Couvert seulement EN PAIRE (E40,
E43, E44, E46) et avec une T (E48 lot B). Taille : 1e10 à 1e15 systèmes (W13-C) ; avec masque, marge 0-1 (à peine
testable). Coût : heures à hors de portée. Plausibilité 2 (tableau « légèrement différent », H9 de W6-O) ; c'est la
famille la plus proche de K1/K2 parmi les vides, mais la plus chère.

### A1-v3. Vides, plausibilité 1 (81 classes, 325 triplets)
- 35 classes de trois flux sans mot-clé (AC, AP, G, GR, RK seuls), dont 8 sans aucune inconnue ({RK,RK,RK},
  {GR,GR,GR}, {AC,AC,AC}…) : test exact, secondes à heures par rencontre au milieu (tables de E58/E60) ; {GR,GR,GR}
  (1e16) hors de portée. Aucune source.
- 43 classes avec W (clé qui repart à chaque mot) : découpage de E31 A ; BERLINCLOCK en un seul mot non rejoué pour
  les modèles à deux étages (E45 d). Testables en minutes ; aucune source.
- 3 classes avec GRID ou N et deux autoclés : à peine testables (c 7-9).

---------------------------------------------------------------------------------------------------------------
## A2. Un étage T mêlé à des étages alignés (60 cases : 6 motifs × 10 familles)
Plausibilité de toute case : 1 (H2). Familles comme W13-C.

| motif | famille | état | justification (portée réelle) |
|---|---|---|---|
| A-T, T-A | COL | COUVERTE | V p ≤ 16 : w ≤ 10 E6, 11 E10, 12-16 E15, 17 E18 ; p 17-52 w ≤ 8 E48 ; inverse w 19-25 E24 ; M+V : w 2-7, p 1-9 morts, p 10-15 au niveau du hasard (E27 CORRIGÉE ; W13-C écrivait p ≤ 10) ; RK E29 ; V+AC E61. Reste : direct w 18-30 et inverse 26-30 NON TESTABLE exactement ; recuit W4-G arrêté (direct w 18 seul fait). |
| A-T, T-A | MC | COUVERTE | ⊂ COL w ≤ 17 ; L2 (229 634 mots) ; E6. |
| A-T, T-A | DBL | PARTIELLE (heuristique) | w ≤ 8 E16 (exact) ; mots-clés w 4-14 L3 ; ordres libres 9-14 : E63 tranche (a) seulement (sens 0, mode direct ; 105/108 témoins ; recuit, pas d'exclusion). Tranche (b) : 15 combinaisons, 73 728 configurations, ~17 jours de carte (accord requis). |
| A-T, T-A | ROUTE, RAIL, DEC, ROT | COUVERTE ×8 | E22, E6, E25, E41 F1, E48, E23 ; M+V : E61 C2 (p ≤ 10) ; V+AC : E61 C1. |
| A-T, T-A | MYSZ | VIDE ET TESTABLE ×2 | inchangé : w ≤ 8 E22, mots thématiques ≤ 18 L3 ; reste w 9-10 motifs libres (7,1e6 et 1,0e8) ; ~1-10 h processeur. |
| A-T, T-A | AMSCO | VIDE ET TESTABLE ×2 | inchangé : w ≤ 8 E22, L2 ; reste w 9-12 (1,5e6 à 1,9e9) ; minutes à heures. |
| A-T, T-A | FLEISS | NON TESTABLE ×2 | inchangé (4^25 grilles). |
| A-T-A | COL, DEC | COUVERTE-T ×2 | E52 (W5-C, p 2-26 ; mort où h ≥ 6 = 35 % des structures ; lot B tableaux différents : jeu de base, 28 %) ; E56 (p 27-52 : 3,3 % testables). Le reste (surtout p1 + p2 > 20) : NON TESTABLE. |
| A-T-A | ROUTE, RAIL, ROT | COUVERTE-T ×3 | E54 (p 2-26 ; 33 % à h ≥ 6), E56 (2-52). Curiosité C5 (route w 7) : faible, ni dissoute ni confirmée. Myszkowski, AMSCO, cases vides au milieu : non faits. |
| A-T-A | MC | VIDE ET TESTABLE | colonnes w ≤ 8 dans E52 ; w 9-17 à mot-clé (132 mots thématiques, puis dictionnaire) non faits. Solveur E52 tel quel ; ~1-2 h processeur avec 20 mélanges (estimation au débit de E52). |
| A-T-A | MYSZ, AMSCO | VIDE ET TESTABLE ×2 | w ≤ 8 : 2,2e6 et 3,7e5 permutations × 625 couples ; ~6 h processeur (×20 sur E52) ; 65 % des structures attendues sous h = 6. |
| A-T-A | DBL, FLEISS | NON TESTABLE ×2 | inchangé. |
| T-A-T | COL | COUVERTE | E16 (w ≤ 8). w 9-14 entre deux colonnes libres : NON TESTABLE exactement. |
| T-A-T | DEC | COUVERTE | E41 F1. |
| T-A-T | RAIL | COUVERTE | E65 : rail × rail, routes, rotations simples et doubles, colonnes à mot-clé ; p ≤ 16, 8 vérifications ou plus partout. |
| T-A-T | MC | PARTIELLE | E65 K1/K2 : 132 mots thématiques (un mot ≥ 9 lettres) × eux-mêmes et × familles structurées. Reste : dictionnaire (couples de 229 634 mots, ~5e10) : ~une journée de processeur. |
| T-A-T | ROUTE | PARTIELLE | E65 : routes × routes, rail, rotations simples. Reste : routes × rotations doubles. |
| T-A-T | ROT | PARTIELLE | E65 : rotations simples × tout, doubles × rail. Reste : doubles × doubles, doubles × routes. Avec le reste de ROUTE : ~2e9 couples, ~40-60 min à 3 fils (débit de E65 : 7,5e8 couples en ~17 min). |
| T-A-T | DBL, MYSZ, AMSCO, FLEISS | NON TESTABLE ×4 | Mesure de E65 (3,7e-3 faux positif par texte pour 4,8e10 systèmes) : MYSZ × familles structurées serait à la limite (~1 faux positif) et coûterait ~90 h ; reste non testable en pratique. |
| A-A-T, T-A-A | COL, MC, ROUTE, RAIL, DEC, ROT | PARTIELLE ×12 | Fait : V + AC + T (E61 C1 : 247 088 permutations, ordres (V,AC,T) (AC,V,T) (T,V,AC) (T,AC,V) (V,T,AC) ; p ≤ 20) ; M + V + T (E27 colonnes 2-7 et décimations, p ≤ 9 morts ; E61 C2 routes, rail, rotations, p ≤ 10) ; clés connues (E23, E26, E29). Reste VIDE : ordre (AC,T,V) (> 1 h) ; RK + V + T (~heures) ; deux clés libres de ppcm > 52 + T ; M + V + T sur colonnes w 8 et p > 10 ; MC w ≥ 9. |
| A-A-T, T-A-A | MYSZ, AMSCO | VIDE ET TESTABLE ×4 | E61 n'a ni Myszkowski ni AMSCO ; heures. |
| A-A-T, T-A-A | DBL, FLEISS | NON TESTABLE ×4 | inchangé. |

---------------------------------------------------------------------------------------------------------------
## A3. Blocs et fractionnement + un compagnon (42 cases)
Plausibilité : 1 (aucune source ; Sanborn se demande si c'est même « math »).

| système | compagnon | état | justification |
|---|---|---|---|
| Hill 2×2 | seul ; couche connue | COUVERTE ×2 | E14, E19, E30. |
| Hill 2×2 | + V | COUVERTE | E55 H1 (clé de blocs P 1-8, couvre une clé par lettre de période paire ≤ 16 ou impaire ≤ 7), H1b (avant Hill, p 2-16). Impaire ≥ 9 après Hill : NON TESTABLE. |
| Hill 2×2 | + M | PARTIELLE | côté clair E55 H2p (mort) ; côté chiffré H2c : 0 cellule testable sur 4 (5,4 vérifications) : NON TESTABLE. |
| Hill 2×2 | + T | PARTIELLE | E55 H4 : W5-C (112 592 groupes), 18 vérifications. Reste VIDE : routes, rail, rotations (50 818 groupes), linéaire : minutes. |
| Hill 2×2 | + AC | COUVERTE-T | E55 H3 : L ≤ 24 et une partie de 25-48 ; L ≥ 49 sans vérification. |
| Hill 3×3 | seul ; couche | COUVERTE ×2 | E14, E19, E30. |
| Hill 3×3 | + V ; + M | NON TESTABLE ×2 | inchangé. |
| Hill 3×3 | + T | PARTIELLE | E55 H5 : W5-C, 12 vérifications (mélanges : jeu de base). Reste : routes, rail, rotations : minutes. |
| Hill 3×3 | + AC | COUVERTE-T | E55 H5 : 624 cellules testables sur 2 304. |
| Hill 4×4 | seul ; couche | COUVERTE ×2 | E19, E30 (trou g 60-62). |
| Hill 4×4 | + V, M, T, AC | NON TESTABLE ×4 | inchangé. |
| bifide/trifide | seul ; couche | COUVERTE ×2 | E14, E19, E66 (régression). |
| bifide/trifide | + V | PARTIELLE / EN COURS | E66 A2, A3 : p 1-3 énumérées, toutes cellules testables, mort. Clé donnée par un mot : W20-B Q3 EN COURS. Clé libre p 4-5 : VIDE, ~×26 et ×676 le coût de E66 (heures). |
| bifide/trifide | + M | ÉQUIVALENTE | inchangé (côté clair absorbé ; côté chiffré deux carrés, non testable). |
| bifide/trifide | + T | EN COURS (W20-B) | NON TESTABLE dans W13-C ; devenu testable par la mesure de E66 (~1e-10 faux positif par test à égalités complètes). |
| bifide/trifide | + AC | COUVERTE-T | E66 A1 : test faible (peu d'égalités aux grands L) ; rien dans les cellules à égalités complètes ; alerte littérale tranchée : hasard (19/200). |
| Playfair | seul ; couche | COUVERTE ×2 | Bean (L1 de W4-L), E14, E64 (régression 6×6 et 5×5). |
| Playfair | + V | PARTIELLE / EN COURS | E64 B2, B3 p 1-3 ; mot-clé : W20-A P3 EN COURS ; p ≥ 4 libre : VIDE (heures). Autoclé par le clair : non fait (E64). |
| Playfair | + M | ÉQUIVALENTE | inchangé. |
| Playfair | + T | EN COURS (W20-A) | mesure de E64 : ~5e-7 faux positif par test à 11 digrammes, ~0,5 cellule par texte : verdict à lire contre les mélanges (moins net que le bifide). |
| Playfair | + AC | COUVERTE-T | E64 B1 : mort à 8 digrammes ou plus (440 cellules) ; 392 cellules (L > 71) sans digramme. |
| deux-carrés | seul | COUVERTE | E14, E19. |
| deux-carrés | + couche, V, T, AC | NON TESTABLE ×4 | inchangé (~1,7 % de SAT par configuration avec une couche connue, E14) ; le solveur de W19-B n'y change rien (deux carrés libres). |
| deux-carrés | + M | ÉQUIVALENTE | inchangé. |
| quatre-carrés | seul (libres), + couche, V, T, AC | NON TESTABLE ×5 | inchangé (SAT sur 71 % des mélanges, E19). |
| quatre-carrés | + M | ÉQUIVALENTE | inchangé. |

---------------------------------------------------------------------------------------------------------------
## B. Superposition physique sur la sculpture (12 cases)
| case | état | justification |
|---|---|---|
| B1 clé 1D sur les textes de la sculpture | COUVERTE | E7, E13, E29, E36-E38 ; + E53, E58, E62 en triplets. |
| B2 panneau sur panneau, miroir | COUVERTE | E33. |
| B3 texte en colonnes posé sur K4 | COUVERTE | E31 C. |
| B4 clé 2D + table clé → décalage | COUVERTE-T | E51 B4 : mort mais FAIBLE (3 513 dispositions sur 83 160 peuvent atteindre v ≥ 6). |
| B5 clé 2D + masque | COUVERTE | E51 B5. |
| B6 clé 2D + clé périodique | COUVERTE | E51 B6 (p 1-24 ; lecture -8,26). p > 24 non fait. |
| B7 clé 2D + autoclé chiffré | COUVERTE | E51 B7 (v max 6 sur un jeu retiré, mélanges 7). |
| B8 panneau retourné ou tourné 180° | COUVERTE | E51 B8 (seul et avec B4-B7). |
| B9 calage physique réel | NON TESTABLE | inchangé : aucune photo transcrite case par case. Le deviendrait avec cette donnée (coût : secondes). |
| B10 grille de Cardan libre | NON TESTABLE | inchangé. |
| B11 clé 2D après une transposition de K4 | VIDE ET TESTABLE (reclassée) | W13-C la disait non testable (« FP ≫ 1 »). C'est vrai si un étage libre s'ajoute, PAS pour la clé 2D seule : 0 inconnue, jusqu'à 24 lettres connues couvertes, 1,7e5 dispositions × 2,5e5 T ≈ 4e10 systèmes × 24 flux ; atteindre 23/23 par hasard ≈ 1e12 × 26^-23 ≈ 0 ; 13 justes ou plus ≈ 0,5 attendu (binomiale, 1e12 essais). Exact, sans inconnue. Coût : ~1-3 h processeur pour K4 (estimation) ; les mélanges ne sont pas nécessaires pour le taux de faux positifs. Plausibilité 1 (H2). |
| B12 coordonnées ou dates en clé de chiffres | COUVERTE | E12, E8. |

---------------------------------------------------------------------------------------------------------------
## C. K4 et K5 en profondeur (5 cases) : inchangé, NON TESTABLE ×5
K5 non publié au 13/12/2026 (brief, sous E17) ; état au 18/12 : non établi (aucune vérification notée depuis).
Prêt : work/W2-P3/k5_depth.py (test C1, 11 lettres). Le solveur « deux clairs en profondeur » validé sur témoins
(C2, C3) : non établi qu'il existe ; à écrire avant la sortie de K5, sans K4 (coût : quelques heures d'agent).

---------------------------------------------------------------------------------------------------------------
## D. Classes ABSENTES de la carte W13-C
| # | classe | ce que le brief en dit | testable ? coût | plausibilité |
|---|---|---|---|---|
| D1 | Lettre perdue ou ajoutée (nul, oubli de gravure) qui rompt l'alignement entre 35 et 63 | Shared assumptions : ~7 % ; K2 a une lettre omise. E30 : 2 jeux « bloc 2 décalé de ±1 » rejoués pour les familles exactes de E2-E30 ; E39, E43 (D1, D2c), E49, E50 lot 1, E52, E53, E54, E55, E59 C1 aussi sur les 27 jeux ; E51 B6 sur les 2 jeux décalés. JAMAIS sur les jeux décalés : E50 lot 2, E56, E57 (jeux retirés seulement), E58, E59 C2-C5, E60, E61, E62, E63-E66. Avec une T, un nul change la longueur (98) et toute la permutation : seul E25 (mod 98/99) l'effleure. | Aligné : oui, mêmes programmes sur 2 jeux de plus, minutes par exclusion. Avec T : ×29 positions du nul × familles : heures. | 2 (K2 a une lettre omise) |
| D2 | Clé dépendant du texte autrement que par autoclé simple : clé à rétroaction (k_i = a·k_{i−1} + b·x_{i−L} + e, x = clair ou chiffré ; « autoclé cumulée ») | Non cité. Proches couverts : autoclés (E5, E32), Gromark et addition en chaîne (E12, E21, L5), clé interrompue par une lettre (E42), Chaocipher (L5). | Oui : dans les deux blocs de mots connus (13 et 11 lettres consécutives), 22 relations sans inconnue de clé ; 26^3 × 96 réglages : secondes. | 1 (aucune source) |
| D3 | Transposition incomplète ou partielle : une seule partie du texte transposée, colonnes « perturbées » (zones triangulaires), deux transpositions dont une ne porte que sur un bloc | E32 : chaque bloc seul, familles alignées seulement ; E54 : cases vides au début ou à la fin, pas au milieu (« Not covered »). | Partie transposée sur un segment connu : minutes (familles structurées) ; colonnes perturbées : liberté ≫ 24, NON TESTABLE sauf mots-clés. | 1 (H2) |
| D4 | Mots connus situés dans un texte INTERMÉDIAIRE (par ex. Y = T(P), C = S(Y), et BERLIN est dans Y, pas dans P) | Sanborn : positions dans le CLAIR, et NYPVTT « deciphered » donne BERLIN (lettre à lettre). Kobek : le clair complet se lit en anglais. | Si S est la dernière étape et indexée par la position dans Y, les tests alignés portent déjà sur Y : COUVERT par construction. Si les blocs de mots doivent rester contigus dans le clair, T ne peut déplacer que des blocs ou des mots (« transposition de mots ») : NON TESTABLE sans le clair ; contredit la lecture la plus simple de Sanborn. | 1 |
| D5 | Fractionnement par chiffres (damier, Nihilist par substitution, type VIC) puis retour aux lettres | ADFGVX écarté (sortie hors 26 lettres, W6-O) ; L3 : « Nihilist 10! » (le type, transposition ou substitution, n'est pas dit). | NON TESTABLE avec 24 lettres (damier + clé de chiffres + reconversion : inconnues ≫ 24). | 1 (Scheidt, CIA : non établi qu'il l'ait employé) |
| D6 | Couche de CODE (mots remplacés par des groupes) | Sanborn : K5 partage des « coded words » avec K4 aux mêmes positions. | NON TESTABLE sans K5 (deviendrait visible par comparaison K4/K5). | 2 (citation de Sanborn, sens non établi) |
| D7 | Tableaux DIFFÉRENTS par étage dans les triplets (std puis KRYPTOS) | « Not covered » dans E49, E53, E57, E58, E60 ; fait en paire (E5, E39) et pour clé, T, clé (E52 lot B : une curiosité à 8 %). | Oui ; non linéaire, résolu par propagation depuis une valeur de départ (méthode E52 lot B) : minutes à 1 h par lot. | 2 (K1/K2 utilisent le tableau KRYPTOS ; mélange std/KRYPTOS non sourcé) |
| D8 | Somme de plus de 4 clés périodiques à contraintes (machine à roues à broches, type Hagelin) | E49 : 3-4 clés libres, p ≤ 26/16 ; « five keys or more : not done ». | NON TESTABLE à clés libres (> 24 inconnues) ; avec structure de machine, inconnues ≫ 24. | 1 (chiffre fait à la main, brief) |

Rien de cette liste n'est déjà exclu en entier ; D4 l'est en grande partie par construction.

---------------------------------------------------------------------------------------------------------------
## Cases dont l'état change grâce à une MESURE ou à un solveur des vagues 14-19
| case | avant (W13-C) | maintenant | cause |
|---|---|---|---|
| bifide/trifide + T | NON TESTABLE | EN COURS (W20-B) | E66 : ~1e-10 faux positif par test à égalités complètes. |
| Playfair + T | VIDE (heures) | EN COURS (W20-A) | E64 : ~5e-7 par test à 11 digrammes ; solveur exact pf.cs recompté sans écart. |
| bifide, Playfair + clé libre p 4-5 | non listé | VIDE, heures | solveurs w19a.cs et pf.cs ; coût ×26 à ×676 de E64/E66. |
| T-A-T routes × rotations doubles, doubles × doubles | VIDE (heures) | VIDE, ~1 h | E65 : 7,5e8 couples en ~17 min, faux positifs 3,7e-3 par texte. |
| T-A-T MYSZ × structuré | NON TESTABLE | toujours non testable en pratique | E65 : ~1 faux positif attendu, ~90 h. |
| A-T-A MC, MYSZ, AMSCO | VIDE (heures) | VIDE, 1-6 h | solveur E52 réutilisable tel quel (fichier de permutations, cf. E54). |
| B11 clé 2D après T | NON TESTABLE | VIDE, ~1-3 h | correction d'un décompte de W13-C (aucune inconnue). |
| (AC,T,V) | VIDE | VIDE, > 1 h | solveur E61 C1. |
| DBL ordres libres 9-14 | ATTRIBUÉE | PARTIELLE heuristique | E63 (gpudouble.cs) : tranche (b) prête, ~17 jours de carte. |
| Hill 2×2/3×3 + T hors W5-C | non listé | VIDE, minutes | solveurs E55. |

---------------------------------------------------------------------------------------------------------------
## Ce qui reste, classé
Chance : la session principale estime chaque piste restante sous 0,05 % (journal, vagues 17-20) ; je n'ai pas
d'élément pour faire mieux. Classement = plausibilité, puis coût.

### (a) Testable en minutes
1. D1 : jeux décalés (lettre perdue ou ajoutée) rejoués sur E50 lot 2, E57, E58, E59 C2-C5, E60, E62 (programmes existants,
   2 jeux de plus). Pl 2. Minutes par exclusion.
2. {GR,M,V} masque + mot-clé + Gromark (E50 lot 2, 221 082 flux). Pl 2. ~3 min pour K4, < 1 h avec 20 mélanges.
3. D7 : tableaux différents par étage pour E53, E57, E58. Pl 2. Minutes à 1 h.
4. A1-v1 : masque + autoclé par le clair (6 classes ; faible au-delà de L ≈ 12) ; clé progressive + mot-clé + flux
   (6 classes). Pl 2. Minutes.
5. Hill 2×2 et 3×3 + routes, rail, rotations (E55 hors W5-C). Pl 1. Minutes.
6. D2 clé à rétroaction ; trois flux sans inconnue ({RK,RK,RK}, {AC,AC,AC}…). Pl 1. Secondes à minutes.
7. T-A-T : routes × rotations doubles et doubles × doubles. Pl 1. ~40-60 min (limite haute du paquet).

### (b) Testable en heures — accord de l'utilisateur requis
| piste | coût | chance (avis) |
|---|---|---|
| A-T-A colonnes à mot-clé w 9-17 (E52 sur 132 mots puis dictionnaire) | ~1-2 h processeur | sous 0,05 % |
| B11 clé 2D de la sculpture après une transposition | ~1-3 h processeur | sous 0,05 % (H2) |
| ordre (AC,T,V) de E61 | > 1 h processeur | sous 0,05 % |
| RK + V + T (A-A-T) | quelques heures processeur | sous 0,05 % |
| bifide/trifide ou Playfair + clé libre p 4-5 | heures processeur | sous 0,02 % |
| A-T-A Myszkowski et AMSCO w ≤ 8 | ~6 h processeur | sous 0,05 % |
| A-T, T-A Myszkowski w 9-10, AMSCO w 9-12 | 1-10 h processeur | sous 0,05 % |
| A1-v2 triplets avec tableau mot-clé (QG) | heures à hors de portée | sous 0,05 % ; seule famille pl 2 restante proche de K1/K2 |
| T-A-T colonnes à mot-clé du dictionnaire | ~1 jour processeur | sous 0,05 % |
| W4-G colonnes libres w 19-30 (recuit, arrêté à 328/4 864) | carte, durée non établie | L'utilisateur l'a arrêté (a priori faible) |
| W5-D tranche (b), doubles colonnes 9-14 | ~17 jours de carte | sous 0,05 % (journal) |

### (c) Non testable avec les 24 lettres connues
| famille | pourquoi | ce qui la rendrait testable |
|---|---|---|
| Q (alphabets libres) aux périodes non mortes de E3, et tout empilement qui le contient | ≥ 1 alphabet libre par rang | K5 en profondeur (C2-C4) ou plus de clair connu |
| GRID, N2 dans tout empilement | ≥ 15 inconnues par étage | K5 ; une source sur la grille |
| Triplets à périodes longues (somme > 24 environ) : 1 689 jeux de E49, 195 couples de E53, 65 % de E52 | équations de rang plein | K5 (+ 11 à 97 contraintes si la clé est partagée) |
| quatre-carrés libres, deux-carrés + couche, Hill 3×3 + V/M, Hill 4×4 + tout | inconnues ≥ contraintes | plus de clair connu |
| doubles colonnes au-delà de w 8, colonnes libres w 18-30, grille tournante | w! trop grand : heuristique seulement | rien d'exact ; recuit (b) |
| T-A-T DBL, MYSZ, AMSCO, FLEISS | couples ≥ 1e11 | — |
| B9 calage physique réel | donnée absente | une transcription case par case d'une photo |
| D5 fractionnement par chiffres, D6 couche de code, D8 machine à roues | inconnues ≫ 24 | K5 (D6), sinon rien |
| clé jetable, livre inconnu, deux systèmes avec T (E32) | aucune structure | la source de la clé |

---------------------------------------------------------------------------------------------------------------
## Décompte par classe, W13-C → W20-C
| section | W13-C : couv. / équiv. / attrib. / non test. / vide | W20-C : couv. / couv.-T / partielle / en cours / équiv. / non test. / vide |
|---|---|---|
| A1 (1 728 triplets) | 0 / 277 / 1 / 815 / 635 | 0 / 106 / 18 / 0 / 277 / 815 / 512 (187 de pl 2, dont 115 avec QG) |
| A2 (60) | 14 / 0 / 4 / 12 / 30 | 15 / 5 / 17 / 0 / 0 / 12 / 11 |
| A3 (42) | 11 / 4 / 0 / 16 / 11 | 12 / 4 / 5 / 2 / 4 / 15 / 0 |
| B (12) | 4 / 0 / 0 / 3 / 5 | 8 / 1 / 0 / 0 / 0 / 2 / 1 |
| C (5) | 0 / 0 / 0 / 5 / 0 | inchangé : 5 non testables |
| D (absentes, 8) | — | 0 / 0 / 1 (D4, couverte en grande partie par construction) / 0 / 0 / 3 (D5, D6, D8) / 4 (D1, D2, D3, D7) |
Lecture : depuis W13-C, toutes les cases de plausibilité 2 qui coûtaient des minutes ont été passées, sauf {GR,M,V}
et les 12 classes à autoclé par le clair ou clé progressive. Ce qui reste vide est soit de plausibilité 1, soit à
tableau mot-clé (cher), soit lié à une hypothèse fragile (lettre perdue). Le nombre de cases vides ne mesure pas une
chance (W13-C, inchangé).

## Incohérences et manques relevés dans le brief (à corriger par la session principale)
1. Ligne « NOT covered anywhere » sous L5 : périmée. « Gromark with Bean primers and two free alphabets » est fermé
   par E28 ; « double columnar with free orders w 9-14 » est fait en partie (E63, tranche a) ; « free-order columns
   w 17-30 » : w 17 est exact (E18), l'inverse 19-25 aussi (E24), le direct 18 en recuit (W4-G).
2. E3 : « Still open : … 26+ » alors que 34, 42, 43, 45, 50 sont morts (liste de E3 et E47).
3. Jeux décalés (lettre perdue ou ajoutée) : le brief ne dit pas, exclusion par exclusion, lesquelles les ont
   rejoués ; d'après les fiches, ni E50 lot 2, ni E56-E58, E59 C2-C5, E60-E66 (voir D1).
4. E17 : « K5 still unpublished (13 Dec 2026) » : pas de vérification datée depuis.
5. Carte W13-C (pas le brief) : B11 classée non testable à tort (voir B) ; A2 cite E27 « p ≤ 10 » (corrigé : p ≤ 9
   mort, p 10 hasard, journal du 18/12).
