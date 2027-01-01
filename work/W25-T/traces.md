# W25-T — les curiosités de K4 sont-elles les traces d'une solution ? (19/12/2026)

Plan daté 10:07:39 (plan.md, 5 amendements datés). Calculs 10:11-10:22, environ 5 minutes à 3 fils, priorité basse,
pas de carte graphique, aucun processus laissé en marche. Aucune attaque sur K4, aucune statistique nouvelle sur K4.
Programmes : w25t.cs (simulations), analyse.js, correction.js. Sorties : k4_stats.txt, nul_NJ/NC/NU.txt,
allers_retours.txt, fam_*.txt, analyse.txt, controle_b.txt, controles_c.txt, diag_F.txt, diag_R14.txt, correction.txt.

**Réponse courte.** Les curiosités se réduisent à 7 faits indépendants. Quatre familles nouvelles reproduisent C3 à plus
de 100 fois le hasard : toutes sont déjà mortes, sauf un reste non testable de la clé à rétroaction, et leur mécanisme
n'est pas celui de K4. Aucune famille vivante et testable n'atteint le seuil. Le contrôle de puissance n'est réussi
que pour 2 familles sur 4 : les familles à sortie plate sont NON CONCLUANTES au sens du plan. Le tout est compatible
avec le bruit dès qu'on compte plus de 40 statistiques regardées dans la campagne, ce qui est le cas.

## Partie 1. Combien de faits indépendants ?

### Faits élémentaires (définitions exactes : plan.md §1)
| fait | sur quoi | statistique | K4 | P sous NJ (mélange des 97 lettres, 1e8) | P sous NC (mélange des 24 lettres du crib, 1e7) |
|---|---|---|---|---|---|
| fA (C1) | chiffré | doublets max dans une classe mod 7 >= 5 | 5 | 5,7e-4 | 7,2e-5 |
| fB (C1) | chiffré | bigrammes verticaux répétés, largeur 21, >= 11 | 11 | 3,4e-4 | 4,5e-3 |
| fS3 (C3) | 24 couples, c+p std | paires égales >= 22 | 22 | 4,8e-3 | 3,8e-3 |
| fS6 (C3) | 24 couples, c+p std | motif K?KKK en 28-32 | oui | 5,7e-5 | 5,2e-5 |
| fS4 (C4) | 24 couples, c-p std | même clé à distance 38, >= 2 sur 9 | 2 | 0,045 | 0,042 |
| fC2 (C2) | 24 couples, c-p std | période 7, baisse de 3 par rangée, >= 13/24 | 13 | 2,2e-4 | 2,4e-4 |
| fPAR (E77) | 4 lettres chiffrées 30-33 | rangs std tous pairs | 4/4 | 0,078 | 0,012 |
| C5 | 24 couples TRANSPOSÉS (route w 7) | 8 conditions sur 9 (recherche E54) | — | recherche : 5,5e-4 attendu ; E56 : 1 mélange sur 20 égal | — |
| E52 lot B | 24 couples transposés (colonnes w 8) | 1 système cohérent (recherche) | — | 0,083 par texte | — |
| E75 | 24 couples, KRYPTOS c-p | excès à 2 vérifications (recherche) | — | 2 permutations sur 400 ; ~0,09 corrigé | — |
Contrôle (a) : A = 5, B = 11, S3 = 22, S2 = 11, S4 = 2, S5 = 2, S6 = 1, C2 = 13, PAR = 4 (k4_stats.txt). S1 de ma
table = 0,00106 (0,00112 dans W9-E : bruit de Monte-Carlo, même événement d = 6, m >= 5).

### Matrice des dépendances (NJ ; P(ligne | colonne) [effectifs] ; marges sur la diagonale)
| | fA | fB | fS3 | fS4 | fS6 | fC2 | fPAR |
|---|---|---|---|---|---|---|---|
| fA | 5,7e-4 | 3,1e-3 [104/33 546] | 5,4e-4 [259/479 315] | 5,5e-4 [2 470/4,49e6] | 3,5e-4 [2/5 657] | 6,3e-4 [14/22 141] | 6,5e-4 [5 047/7,81e6] |
| fB | 1,8e-3 [104/56 976] | 3,4e-4 | 3,5e-4 [169] | 3,5e-4 [1 564] | 0 [0] | 4,1e-4 [9] | 3,5e-4 [2 724] |
| fS3 | 4,5e-3 [259] | 5,0e-3 [169] | 4,8e-3 | 5,5e-3 [24 648] | 0,112 [636] | 3,0e-3 [67] | 4,9e-3 [38 030] |
| fS4 | 0,043 | 0,047 | 0,051 | 0,045 | 0,048 | 0,047 | 0,044 |
| fS6 | 3,5e-5 [2] | 0 [0] | 1,3e-3 [636] | 6,0e-5 [271] | 5,7e-5 | 1,4e-4 [3] | 2,3e-4 [1 802] |
| fC2 | 2,5e-4 [14] | 2,7e-4 [9] | 1,4e-4 [67] | 2,3e-4 [1 040] | 5,3e-4 [3] | 2,2e-4 | 2,2e-4 [1 730] |
| fPAR | 0,089 | 0,081 | 0,079 | 0,077 | 0,319 [1 802] | 0,078 | 0,078 |
Lifts hors de [0,5 ; 2] (critère déclaré) : fA×fB 5,4 [4,5-6,6] (NC 6,9) ; fS3×fS6 23,5 (NC 19,7 : MÊME FAIT) ;
fS6×fPAR 4,1 (NC 16,4 : MÊME FAIT) ; fS3×fS4b 2,3 ; fS4×fS4b 6,1 (par construction). Tous les autres : 0,6 à 1,2
(fA×fPAR sous NC 2,6 [1,7-4,0], sous le critère). Matrice NC complète : analyse.txt.

Ce que la consigne supposait, vérifié :
- C2 et C4 lisent c - p sur les mêmes couples, mais ne sont PAS le même fait : lift 1,05 (NJ), 0,99 (NC).
- C3 et C5 ne lisent PAS les mêmes couples : la route de C5 associe le clair i au chiffré T[i] ; sur ses 24 couples,
  2 seulement (28, 64) sont des couples alignés de C3 ; 6 de ses positions chiffrées sont dans la zone des cribs.
  E52 lot B : 0 couple commun. Pas de dépendance de données mesurable ; non simulables à 1e6 (recherches de 1e8 à 1e10).
- E77 (parité) est en partie C3 : P(fPAR | fS6) = 0,32 contre 0,078 (NJ), 0,19 contre 0,012 (NC). Le motif K?KKK
  impose c + p = K (pair) en 30, 31, 32 ; le clair E, A, S y est pair ; donc les trois chiffrés sont pairs.

### Faits indépendants et probabilité conjointe
Sept faits indépendants : C1 (fA + fB, liés entre eux), C3 (fS3 + fS6, avec E77 rattaché), C4, C2, C5, E52 lot B,
E75 (ce dernier n'est pas mesurable). Probabilité conjointe sans correction, sous NJ : 0 tirage sur 1e8 ; produit
des groupes mesurés 1,04e-6 (C1) × 1,9e-6 (C3 avec K?KKK et parité) × 0,045 (C4) × 2,2e-4 (C2) ≈ 2e-17.
Ce nombre ne veut rien dire seul : chaque définition (module 7, largeur 21, c + p std, distance 38, pas de 3) a été
choisie APRÈS avoir vu K4. Avec les p corrigées que la campagne a déjà publiées (C1 1/220 à 1/4 ; C3 0,05-0,11 ;
C4 0,05 ; C2 0,5 ; C5 0,05-0,1 ; E52 0,08 ; E75 0,09), la question honnête est : sur M statistiques regardées, quelle
chance d'avoir une curiosité au niveau de C1 et cinq autres à p <= 0,1 ? (correction.txt)
| M | P(une à <= 1/220) | P(>= 5 autres à <= 0,1) | ensemble |
|---|---|---|---|
| 20 | 0,087 | 0,035 | 3e-3 |
| 40 | 0,17 | 0,35 | 0,06 |
| 100 | 0,37 | 0,98 | 0,36 |
| 1 000 | 0,99 | 1 | 0,99 |
La campagne a regardé bien plus de 40 statistiques : W2-P2 seul en a passé 40 sur C3 ; plan2 en a 6 sur 8 flux ;
les modules 2-26 ; et des centaines de comparaisons rang par rang contre les mélanges dans E1-E80. Fourchette
raisonnable : M de 100 à 1 000. L'ensemble des curiosités est donc ce que donne le hasard (probabilité 0,36 à 0,99).
Non corrigeable : le choix des formes après coup (on ne sait pas combien de formes ont été essayées sans être
retenues), les regards extérieurs (Bean, akaalias, Barneyjm), la dépendance entre les regards.

## Partie 2. De quoi chaque fait serait-il la trace ? (livrable principal)
| fait | ce qu'il impliquerait s'il n'était pas un hasard | classes qui le produiraient | état (entrée E, portée) | prédiction |
|---|---|---|---|---|
| C1 (doublets mod 7 + largeur 21) | une structure de période 7 (et 21) sur les positions du CHIFFRÉ, après la dernière substitution. Sous l'alignement, trois des doublets de la classe 4 sont sur du clair connu (25-26 NO→QQ, 32-33 ST→SS, 67-68 IN→TT) : toute clé additive alignée de période 7, 14 ou 21 exigerait k4 - k5 = 1, 1 et 5 à la fois (Vigenère ; -1, -1, -5 en Beaufort) : CONTRADICTION exacte. Donc un étage qui DÉPLACE les lettres, ou des alphabets non additifs | (a) clé périodique 7/14/21, tout alphabet ; (b) clé puis colonnes w 7 (F7) ; (c) colonnes inverses w 21 + clé (F3, F4) ; (d) route w 7 + clés (C5) ; (e) familles de cette vague | (a) MORTE : E2, E3 (7, 14, 21), E20, et la contradiction ci-contre ; (b) MORTE : E6 (p <= 16, w <= 10), E48 (p 17-52, w <= 8) ; (c) MORTE pour p <= 16 (E24, recuits W4-G/W4-I) ; F4 à p 17-26 JAMAIS TESTÉE exactement, mais LR(S) 11 seulement (W3-P6) ; (d) COUVERTE-T (E54, E56 : morte où h >= 6) ; (e) aucune famille ne reproduit S avec un IoC plat : LR(S) <= 9,6, LR(fA et F) <= 2,2, LR(fB et F) <= 2,2 | rien sur les 73 lettres (fait du chiffré). K5 : si le même étage de largeur 7 agit sur K5, ses doublets tomberont dans la même classe mod 7 (test d'une ligne, à déclarer avant la sortie de K5) |
| C3 (c+p concentré, K?KKK ; E77 rattaché) | le dernier étage additionne dans l'alphabet standard en forme Beaufort (c = k - p) avec une clé à peu de valeurs autour de K, ou une clé tirée du clair (anglais) | (a) Beaufort std périodique ; (b) clé qui repart à chaque mot ; (c) clé i.i.d. sur moins de 12 lettres ; (d) sur exactement 12 lettres ; (e) autoclé par le clair en Beaufort (R11) ; (f) clé courante (sculpture, Carter, livre inconnu) ; (g) Hill 2x2 (R6) ; (h) clé à rétroaction à coefficients non inversibles (R14) ; (i) période 7 Beaufort + lettre omise (R19) | (a) MORTE E2 ; (b) MORTE E31 A, E45 (d) ; (c) MORTE (les 24 valeurs emploient 12 lettres, E41) ; (d) NON TESTABLE (3,6 bits par lettre, E41) ; (e) MORTE E5 (L 1-96), E20 (masque, L 1-12), E32 ; (f) MORTE pour les sources connues (E7, E13, E17, E29) ; livre inconnu : NON TESTABLE (la clé lue n'est pas de l'anglais, brief) ; (g) MORTE E14, E19, E30 ; (h) MORTE où testable (E80 P1) ; x = clair aux décalages hors 1-12 et 30-52 : NON TESTABLE (moins de 4 équations) ; (i) MORTE E30 (jeux à bloc 2 décalé) | clé des 73 lettres dans {B C D E G J K L O R T U}, K en tête : les fréquences du chiffré seraient l'anglais réfléchi autour de K. Déjà testé (W2-P2) : clé K dominante tuée (p = 5e-5), {GJKLO} non discernable (p = 0,19). K5 en profondeur : c + p de K5 concentré aux mêmes positions |
| C4 (distance 38) | même clé Vigenère std à 38 d'écart : période 19 ou 38, ou une composante de période 38 | (a) période 19/38 à tableaux fixes ; (b) alphabets libres p 19, 38 ; (c) deux clés {7,19}, {7,38} ; (d) transposition + période 19/38 | (a) MORTE E2 ; (b) QIII p 19 impossible (E44) ; alphabets mot-clé MORTE (E44) ; alphabet libre p 19 limité par le bruit (E44) ; p 38 en partie NON TESTABLE (E44) ; E3 : 19 et 38 restent OUVERTES pour des alphabets quelconques ; (c) MORTE E39 ; (d) MORTE E48 (paires désignées : 0 cohérent) | les 60 paires inconnues (i, i+38) auraient la même clé : contrainte linéaire entre lettres inconnues, invérifiable sans clair. K5 en profondeur : même clé aux mêmes positions |
| C2 (période 7 progressive) | clé de période 7 qui baisse de 3 par rangée | clé progressive w 7 ; modèle additif colonne + rangée | MORTE E5, E20, E78 ; DISSOUTE : le modèle général donne 14/24 contre 13,5 (p = 0,5). Ma forme exacte : 2,2e-4, mais pas et période choisis après coup (×25 pas, ×~25 périodes) | aucune |
| C5 (route w 7, 8/9) | clé, route de largeur 7, clé (périodes 2 et 25 ou 50, c + p std) ; et une lettre connue fausse (A en 31 ou L en 70) | E52/E54/E56 clé-T-clé | COUVERTE-T (morte où h >= 6, 33 % des structures) ; forme à une clé de période 50 : 5 vérifications (faible) | le système fixe 55 lettres : BERLINCLOCK suivi de MVYC, aucun E sur 31 lettres hors cribs : RÉFUTÉ par sa propre prédiction |
| E52 lot B | KRYPTOS puis std, clés 11 et 7, colonnes w 8 | E52 lot B (jeu de base, effB >= 6) | un seul système, mort par sa lecture | les 97 lettres fixées : illisible (-8,18) : RÉFUTÉ |
| E75 | deux clés libres + pas progressif + fenêtre de la sculpture, KRYPTOS c - p | E75 C4 | MORTE à >= 6 vérifications ; niveau 2 NON TESTABLE | aucune (comptes à queue lourde ; aucun système désigné) |
| E77 (parité 30-33) | masque puis autoclé par le clair de décalage 9 (EAST…EAST à 9) | E20, E72, E77 | MORTE en L 1-12 (test par chaînes, E20) ; places a, b MORTES L 1-6, NON DISCRIMINANT L 7-9 ; place c NON TESTABLE (un système planté n'y montre que 2 vérifications) | aucune ; et le fait se réduit pour l'essentiel à K?KKK (C3) |

## Partie 3. Familles jamais simulées (rapports de vraisemblance ; aucune attaque sur K4)
Écartées d'abord (K4 les rend impossibles comme dernier étage) : toute Playfair (5x5 : 25 lettres ; 6x6 : symboles
hors lettres ; jamais de digramme doublé), dont la Playfair sériée de période 7 ; quatre-carrés 5x5 et 6x6 ; bifide
5x5 ; bifide 6x6 (36 symboles, et un carré à lettres doublées n'est pas déchiffrable : amendement 1). Simulées :
22 familles (plan.md §3), 1e6 chiffrés par jeu et par famille, allers-retours 1 000/1 000 pour chacune.
Contrôle (b) : F7 de W3-P6 REPRODUIT (24,3 [18,5-31,9] contre 27 [24-30]). Période 7 Beaufort std de E41 : 2 380
[1 880-3 000] contre 3 900 : critère strict NON atteint ; les marges reproduisent E41 (S1 2,8 contre 3,0 ; S2 4,15
contre 4,19 ; JB 175 contre 180) ; l'écart est dans LR(JA), que E41 tire de ~12 événements (son propre IC ≈ 1 900-7 800).
Contrôle (c) : famille plantée reconnue (rang médian <= 5 sur 24) pour la période 7 Beaufort (1) et l'autoclé par
le clair en Beaufort (3) ; NON reconnue pour la bifide (24, ex aequo comptés au pire) et le Gromark (10). Critère
(3 sur 4) NON atteint : les statistiques voient les familles qui concentrent c + p, pas les familles à sortie plate.

LR contre le nul (IC 95 %) ; LR(J) = LR(S) [jeu W3-P6, contre NJ] × LR(JB) [jeu plan2, contre NU].
| famille | LR(S) | LR(JB) | LR fS3 | LR(J) | autre fait >= 20 | état |
|---|---|---|---|---|---|---|
| R1-R3 bifide 5x5 p 7/21/5 + Vig p 1-3 | < 2,9 | 0,8-0,9 | 0,9 | < 2,6 (borne) | fB 38-45 (IoC : avec F 1,0) | E66 A2 morte ; NON CONCLUANT (c) |
| R4 trifide p 7 | 0,96 | 2,4 | 1,1 | 2,3 | fB 37 (avec F 1,2) | E14, E19 ; NON CONCLUANT |
| R5 trifide p 21 | 5,8 | 1,1 | 0,9 | 6,3 | fB 42 (avec F 1,3) | E19 (p 2-20) ; p 21 non couverte ; NON CONCLUANT |
| R6 Hill 2x2 | 1,9 | 83 [80-86] | 17 | 160 [39-648] | fB 30 | MORTE E14, E19, E30 ; P(fPAR) = 0 (phase 0) |
| R7 Hill 3x3 | 1,9 | 31 | 17 | 59 [15-239] | | MORTE E14, E19 |
| R8 autoclé chiffré Vig L 1-12 | 9,6 [5,0-18] | 0,9 | 0,9 | 8,3 | | MORTE E5 |
| R9 autoclé chiffré Beau L 1-12 | 4,8 | 1,8 | 1,9 | 8,7 | | MORTE E5 |
| R10 autoclé clair Vig L 1-12 | 3,9 | 10,5 | 1,0 | 40 [15-110] | | MORTE E5 |
| R11 autoclé clair Beau L 1-12 | 2,9 | 48 [46-51] | 25 | 139 [44-440] | | MORTE E5, E20, E32 |
| R12 autoclé chiffré L 9/38/50 | < 2,9 | 1,2 | 1,5 | < 3,4 | | MORTE E5 |
| R13 autoclé clair L 9/38/50 | 0,96 | 57 [55-60] | 11 | 55 [8-396] | | MORTE E5 (L 1-96) |
| R14 rétroaction E80 F1 | 0,96 | 102 [99-106] | 33 | 98 [14-705] | | MORTE où testable (E80) ; reste NON TESTABLE (voir partie 4) |
| R15 Gromark alphabet mêlé | 1,9 | 3,5 | 2,5 | 6,7 | | MORTE E12, E21, E30 ; NON CONCLUANT (c) |
| R16 chiffres i.i.d. | 2,9 | 19 | 1,3 | 54 [17-171] | | MORTE E12 (fenêtre de 12 décalages) |
| R17 progressive p 3-16 | 0,96 | 9,3 | 4,7 | 8,9 | fC2 50 | MORTE E5 |
| R18 périodique p 2-26 + lettre omise | < 2,9 | 62 [59-64] | 59 | < 178 (borne) | | MORTE E30 (jeux décalés) |
| R19 p 7 Beaufort std + lettre omise | 2,9 | 171 [166-177] | 209 | 493 [157-1 560] | | MORTE E30 |
| R20 masque + autoclé chiffré + Gromark | 0,96 | 0,9 | 1,0 | 0,8 | | E62 morte sans autoclé ; avec autoclé NON DISCRIMINANTE ; NON CONCLUANT |
| R21 masque + clé anglaise + Gromark | < 2,9 | 0,8 | 1,0 | < 2,3 | | jamais testée exactement (clé anglaise libre) ; NON CONCLUANT |
| R22 colonnes, clé p 1-16, colonnes | 0,96 | 1,0 | 1,0 | 0,9 | fB 130 [128-132] ; avec F 1,03 | MORTE w <= 8 (E16) ; w 9-12 : non couverte ; NON CONCLUANT |
| réf. F7 (W3-P6) | 24 | 1,2 | 1,1 | 29 | fA 31 | MORTE E6 |
| réf. G1 p 7 std Beau (E41) | 1,9 | 175 | 209 | 337 [124-915] | | MORTE E2 |
Aucune famille ne fabrique l'événement joint : S et JB ensemble jamais observés (0 sur 1e6 par famille ; 0 sur 1e8
sous NU). Les LR(J) au-dessus de 100 sont portés par JB, donc par C3 seule (lecture de E41) ; aucune famille ne
dépasse 10 sur S, c'est-à-dire sur C1 avec un IoC plat.

## Partie 4. Seuil atteint ?
La règle déclarée (LR >= 100, borne basse >= 30, sur un fait ou sur l'événement joint) est franchie par :
R6, R11, R19, la référence G1 p 7 (toutes MORTES exactement) ; R22 sur fB seul, qui est un artefact du plan : fB
sans F mesure l'IoC ; avec F, comme dans W3-P6, LR = 1,03 (diag_F.txt, post hoc) ; R14 sur le fait JB seul (102).
R14 séparé (diag_R14.txt, post hoc) : x = chiffré (testable, MORT E80) 100 ; x = clair aux décalages hors 1-12 et
30-52 (NON TESTABLE par E80) 103 [100-107] ; b ≠ 0 103 ; b = 0 83. C'est la seule famille non morte au-dessus du
seuil, et seulement sur un fait. Hypothèse exacte : c = p + k std, k_i = a·k_(i-1) + b·p_(i-L) + e, a, b, e dans Z26,
L hors 1-12 et 30-52. Test exact sur K4 : IMPOSSIBLE, ce n'est pas une question de coût (moins de 4 équations entre
lettres connues, mesure de E80 ; programmes : work/W24-A/). Son mécanisme probable (non mesuré) : des coefficients non
inversibles mod 26 confinent la clé à une classe de parité, donc les 24 valeurs c + p ont toutes la même parité. Ce
n'est pas le motif de K4 : 8 de ses 24 valeurs c + p sont impaires (valeurs du brief). Pas de test proposé pour la
vague 26.

## Vu en passant, non retenu
- Une clé Vigenère std CONSTANTE sur les 24 positions donne S3 = 25 >= 22 : le clair connu a 25 paires égales
  modulo 13 (correction.txt). S3 seul ne distingue donc pas un Beaufort concentré d'un Vigenère presque constant ;
  c'est la faiblesse « au moins aussi extrême » déjà notée par E41. Ce n'est pas une statistique de K4.
- Hill 2x2 en phase 0 ne peut jamais donner fPAR (c30 = 4a et c31 = 4c sont pairs ; c32 et c33 pairs forceraient
  une matrice non inversible mod 2) : P = 0 sur 1e6. K4 exclut donc trivialement cette phase, déjà morte (E14).
- fA × fPAR sous NC : lift 2,6 [1,7-4,0], sous le critère déclaré ; probabilité par hasard non calculée ; ne pas bâtir dessus.

## Limites
Toutes les statistiques ont été choisies après avoir vu K4 (fC2 et fPAR fixées ici, dites). C5, E52 et E75 ne sont
pas simulables à 1e6 tirages : leur indépendance est jugée sur les données qu'ils lisent, pas mesurée. Contrôle (c)
à 2 sur 4 : les familles à sortie plate (bifide, trifide, Gromark, masques, double transposition) ne sont pas
reconnues : NON CONCLUANT pour elles, pas « mortes ». Contrôle (b) à moitié (voir plus haut). Une seule simulation
par famille, avec des clés tirées uniformément. Les diagnostics de R14 et R22 sont post hoc.
Non fait : F4 (colonnes inverses w 21, période 17-26) ; R22 aux largeurs 9-12 seules ; quatre-carrés à carrés libres
(non simulable : la sortie sort des 26 lettres).
