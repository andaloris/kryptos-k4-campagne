# W20-B : plan (écrit AVANT tout calcul sur K4 et sur les mélanges)
DATE : Fri Dec 18 23:47:50     2026 (commande date). Avant ce plan n'ont tourné que : le solveur sur instances aléatoires contre force brute, et le tableau SANS texte (tableau_sans_texte.txt : tailles des ensembles de permutations, validation des colonnes à mot-clé).

## Hypothèse et portée
Fractionnement F (bifide 6x6 ou 7x7, trifide 3x3x3 ; 5x5 seulement en Q3 après F) + UNE transposition (Q1, Q2), puis F + clé périodique donnée par un MOT (Q3).
Positions 0-indexées ; mots connus : EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73 (work/W6-F/jeux.json, jeu de base). Texte K4 = C (97 lettres), + 20 mélanges M01-M20 de work/W13-K/textes_nul.txt (21 lignes « id TAB texte », K4 d'abord).
Solveur w20b.cs (C#, écrit pour W20-B ; le solveur w19a.cs n'est pas réutilisé). Nouveauté : recherche à compteurs de sous-boîtes (lettres déterminées sur un sous-ensemble d'axes) donc impasses vues avant les feuilles, valeurs interchangeables (nouvelle valeur <= plus grande utilisée + 1), classes ordonnées pour compléter les lettres au plus tôt, couplage parfait final. Deux niveaux de limite (20 000 puis 3 000 000 noeuds). Statut NON RÉSOLU compté À PART (jamais cohérent, jamais mort).

## Définitions exactes (pour recomptage)
Alphabets de rang A : STD = ABC...Z ; KA = KRYPTOSABCDEFGHIJLMNQUVWXZ.
Structures F : 420 = 210 x 2 sens. Blocs de période p (2..20), décalage off (0..p-1) : si off > 0 un premier bloc [0,off) puis des blocs de p lettres jusqu'au bout (le dernier peut être court) ; off = 0 : blocs de p ; « message entier » : un bloc de 97 (p=97). Ordre des structures : p croissant, off croissant, enc puis dec ; puis entier enc, dec. Libellé « p|off|enc ».
F sur un bloc de longueur Lb débutant en s : chiffres = [axe0 des Lb lettres] puis [axe1 ...] (puis [axe2 ...]) ; la lettre de sortie j est la lettre de la cellule (chiffres[D*j], ..., chiffres[D*j+D-1]). Bifide : D=2 (axe0 = ligne, axe1 = colonne), R = 6 ou 7 (ou 5) ; trifide : D=3, R=3.
Sens « enc » : Y = F(X). Sens « dec » : X = F(Y) (c'est F inverse appliquée à X). Égalités de coordonnées (une par k de 0 à D*Lb-1, i = k mod Lb, a = k div Lb, j = k div D, b = k mod D) :
 enc : (lettre de X en s+i, axe a) = (lettre de Y en s+j, axe b) ; dec : (lettre de X en s+j, axe b) = (lettre de Y en s+i, axe a) ; retenue seulement si la lettre de X à cette position est connue (24 positions, soit 48 égalités en bifide, 72 en trifide : TOUTES présentes).
Lettres requises dans le carré : toutes les lettres de Y (97 positions) + les lettres connues de X. Le carré est libre (alphabet mixte) ; deux lettres requises dans deux cellules distinctes ; R^D cellules.
- Q1 : clair P, F, transposition. D = F(P), puis C[T[j]] = D[j]. X = P (lettres connues aux positions 21-33, 63-73), Y[j] = C[T[j]] pour les 97 j.
- Q2 : clair P, transposition, F. Q[T[i]] = P[i], C = F(Q). X = Q : la lettre connue P[i] est à la position intermédiaire T[i] (q = T[i]) ; Y = C.
 Convention des fichiers de permutations (lignes « nom TAB drapeau TAB 97 entiers ») : T[i] = position d'arrivée de la lettre de position i.
- Q3 après F (étage 2) : D[j] = TAB[(A(C[j]) - k[j mod p]) mod 26] (forme 0) ou TAB[(k[j mod p] - A(C[j])) mod 26] (forme 1), puis X = P, Y = D. Lettres requises : lettres de D + connues ; 5x5 testé si <= 25 lettres requises.
- Q3 avant F (étage 3) : P'[i] = TAB[(A(P[i]) - k[i mod p]) mod 26] (forme 0) ou TAB[(k[i mod p] - A(P[i])) mod 26] (forme 1) aux positions connues, X = P', Y = C. Pas de 5x5 sauf si C a 25 lettres au plus (jamais ici : 26).
 k[r] = rang de la r-ième lettre du mot dans le tableau TAB (STD ou KA), r = 0..p-1, p = longueur du mot ; la position i est absolue (pas relative au bloc).
Ensembles T (chacun dédoublonné sur la permutation entière, premier nom gardé, SANS dédoublonnage entre ensembles : comptés dans chaque lot où ils figurent ; recouvrements dans tableau_sans_texte.txt) :
 RALL = route.txt, puis rail.txt, puis rot.txt (work/W15-R), 52 988 ; MC = colonnes à mot-clé des 132 mots de work/W4-K/mots.txt (construction de work/W19-C/plan.md ; validée contre w5c.txt : 440 de 440 identiques), 468 ; W5C = w5c.txt (194 240 lignes, 194 100 distinctes) coupé en W5CLO (décimations + colonnes de largeur 2 à 7 : 32 852) et W5C8 (largeur 8 : 161 248), ordre du fichier (déjà par largeur croissante).
Familles comptées : bif6, bif7, trif (Q1, Q2) ; + bif5 (Q3 après F). Une solution 6x6 vaut en 7x7 (7 cherché d'abord, puis 6, puis 5 : mort en 7 = mort en 6 et 5). Une cellule = (T ou mot, structure, famille [, tableau, forme, étage]).
Tests (appels d'union-find) : 840 par permutation et par texte (420 structures x {bifide, trifide}).

## Lots prévus (tests par texte ; attendu par hasard par texte au taux mesuré en W19-A, 1e-10 par test à égalités complètes)
Q1 et Q2 chacun : RALL 44 509 920 (4,5e-3) ; MC 393 120 (4e-5) ; W5CLO 27 595 680 (2,8e-3) ; W5C8 135 448 320 (1,4e-2). Total par lot Q : 207,9 M tests, soit 0,021 par texte et par lot Q.
Q3 : 6 720 tests par mot et par texte (2 tableaux x 2 formes x 2 étages x 420 x 2 types). 132 mots thématiques : 0,89 M tests (1e-4 attendu). Dictionnaire work/W9-L/mots.txt (814 315 mots, ordre du fichier par longueur croissante à partir de 4 lettres, 4 : 32 809 ; 5 : 48 129 ; 6 : 70 672 ...) aussi loin que 15 minutes par lot le permettent ; arrêt dit dans la fiche.
Textes : K4 + M01..M20 (21), jeu de base.
Régression : (1) T = identité (ensemble « ident », Q1 et Q2) = F seul : mort pour K4 et les mélanges (E14, E66). (2) Q3 avec toutes les clés de 1 à 3 lettres (mode keys:p) doit redonner les comptes de work/W19-A/res_A2a.tsv, res_A3a.tsv (p=1,2, 21 textes) et, pour p=3, les lignes de res_A2b_*, res_A3b_* (cellules non vides + échantillon de cellules vides). (3) Solveur contre force brute sur carrés 3x3 (bifide), 2x2x2, 3x3x3 petits, 2x2 : fait (brute_res.txt).
Témoins plantés (chiffreur_w20b.js, Node, écrit à part, rejette les sorties tombant sur une case vide du carré) : au moins 3 par lot (Q1, Q2, Q3 avant, Q3 après), dont des bords (p=20, message entier, rotation double, colonnes de largeur 8, mot de 8 lettres ou plus), AVANT K4, rejoués avec le programme final avant la fiche.

## Critères (recopiés du journal, vague 20)
Plan daté avant tout calcul sur K4 ; tableau sans texte ; témoins plantés par un chiffreur séparé, avant K4, rejoués avec le programme final ; régression ; K4 contre les 20 mélanges, jeu de base ; 3 fils au plus, pas de carte, lots de 15 minutes au plus ; ALERTE si K4 est cohérent là où aucun mélange ne l'est dans une cellule à égalités complètes, ET que le compte de K4 dépasse celui de tous les mélanges, ou si une lecture hors mots connus dépasse -5,2 ET le meilleur mélange de 0,3 ; un ex aequo compte pour le mélange.
Toute cellule cohérente de K4 est examinée : carré trouvé (lettres placées), unicité, reste du clair déterminé, score quadgrammes (work/W2-P4/quadgrams.txt ; anglais vers -4,2, hasard vers -8,3) si au moins 30 fenêtres de 4 lettres lisibles.
CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais (alors arrêt de tout, dit en première ligne). MORT si K4 n'est cohérent nulle part, ou seulement là où des mélanges le sont autant. Jamais un clair deviné présenté comme une solution.

## Calcul
3 fils au plus, priorité basse (BelowNormal), pas de carte graphique, chaque lot 15 minutes au plus (mesure d'abord sur 2 mélanges, lot coupé par famille ou par largeur sinon). Si le total w5c dépasse une heure : K4 et 5 mélanges seulement sur les largeurs restantes, dit dans la fiche. Ordre : RALL, MC, puis W5C, puis Q3.

## Amendements (datés)
(aucun pour l'instant)

### Amendement 1 (Sat Dec 19 00:08:44     2026) : après les témoins (20 sur 20 retrouvés), la régression et la passe K4 seule ; aucune portée retirée sauf le point 3
1. Horaire : plan 23:47:50 ; témoins plantés et rejoués 23:50-23:52 ; régression 23:53-00:12 ; passe K4 seule (texts=0, tous les lots Q1 et Q2) 00:04:12-00:08:06 : 0 cohérent, 0 non résolu.
2. Mesure : K4 seul = 183 s pour tous les lots w5c (Q1 + Q2) ; 21 textes donneraient environ 64 minutes pour w5c.
3. Règle du plan appliquée (w5c au-dessus d'une heure) : w5clo (décimations + largeurs 2 à 7) passe sur les 21 textes ; la largeur 8 (w5c8, 161 248 permutations) passe sur K4 et M01-M05 seulement (6 textes), pour Q1 et Q2, en deux tranches par lot (indices 0-80 623 et 80 624-161 247 de l'ensemble w5c8 dans l'ordre du fichier). Dit dans la fiche. RALL et MC : 21 textes.
4. Q3 : mesure 2 millions de tests par seconde environ ; 21 textes = environ 70 ms par mot : environ 12 000 mots par lot de 15 minutes. Plan Q3 : (a) 132 mots thématiques, 21 textes ; (b) dictionnaire par longueur croissante, tranche de 12 000 mots de 4 lettres sur 21 textes ; (c) extension K4 SEUL (la passe sur les mélanges n'est faite que sur les mots où K4 serait cohérent) pour les longueurs 4 à 7 dans la mesure de 15 minutes par lot.

### Amendement 2 (Sat Dec 19 02:10:07     2026) : fin de calcul ; correction et précisions, aucune portée retirée
- Correction de l'amendement 1 : la régression a duré 23:53-00:04 (et non 00:12). Lots T (21 textes ; largeur 8 : K4+M01-M05) 00:08:44-00:48:15 ; Q3 thématique 00:5x ; D1 (12 000 mots de 4 lettres, 21 textes) 00:50:36-01:04:13 ; extension K4 seul, longueurs 4 (reste) à 15, 01:04:13-01:43:12 (tout le dictionnaire de 4 à 15 lettres : 749 544 mots).
- Programme : les lots T ont tourné avec une version sans la sortie du carré (w20b_avant_carre.cs) ; la version finale (md5 w20b.exe 9a018f3e5e0540703f7e30c114a3ed0c) ajoute seulement la colonne « carré » aux listes et corrige le compte « tests » de Q3 (facteur 2 des formes). Témoins (20/20), régression, contrôle brute et passe K4 des lots T rejoués avec la version finale : mêmes comptes (rejeu_final.txt, horaire_final.txt).
- Calibrage de l'extension K4 seul : mélanges M01-M03 sur les 73 014 mots de 11 lettres (q3_calib11_M1a3), M01-M20 sur 4 000 d'entre eux (q3_calib11) ; verifie_carre.js (vérificateur indépendant) : tous les carrés rendus (K4 : 27 lignes ; mélanges : 12 + 7 + 1) satisfont les égalités.
