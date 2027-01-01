# W23-B : plan, Hill affine 2x2 puis 3x3 PLUS UNE transposition « routes, rail, rotations » (écrit le 2026-12-19 04:52:15, commande date, machine pc-utilisateur)
Écrit AVANT tout calcul sur K4 ou sur les mélanges. Déjà fait avant ce plan (aucun contact avec K4) : copies work/W23-B/h23.cs (de work/W15-H/h15.cs) et gen23.cs (de work/W15-R/gen15.cs) ;
gen23.exe export redonne 12 608 + 4 270 + 33 940 groupes nouveaux (export_log.txt) et des fichiers route.txt, rail.txt, rot.txt, w5c.txt octet pour octet identiques à ceux de work/W15-R/ ;
comptage de groupes sans texte (h23.exe groups) ; chiffreur23.js (écrit à part) a fabriqué 24 témoins ; rien n'a été résolu.

## Hypothèse et portée
Même modèle que E55 (work/W15-H/plan.md) : c = A.p + b sur blocs de m lettres (m = 2 puis 3), A inversible modulo 26, lettres converties par l'alphabet std ou KRYPTOS indépendamment côté clair (pa) et côté chiffré (ac) :
4 couples de tableaux ; m phases (premier bloc commençant en position 0..m-1) ; UNE transposition T tirée de la famille « routes de grille, rail, rotations de grille » de E54 (T et son inverse, voir gen15.cs).
Position 0-indexée : EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73 ; 24 lettres connues. Convention : T[i] = position DANS LE CHIFFRE de la lettre claire i (C[T[i]] = ...).
- h4a (« T2a » en 2x2, « T3a » en 3x3), T APRÈS Hill : Hill sur les blocs du CLAIR (positions s..s+m-1, s = phase + m.j), puis C[T[i]] = ac(h_i). Le bloc chiffré de la lettre claire connue q est (C[T[s]],..,C[T[s+m-1]]), s = q - ((q-phase) mod m).
- h4b (« T2b », « T3b »), T AVANT Hill : P'[T[i]] = P[i], Hill sur les blocs de P' (repère du chiffre) : la lettre q est en position k = T[q], bloc (C[s],..,C[s+m-1]), s = k - ((k-phase) mod m).
Résolu dans le sens du déchiffrement : D = A^-1, e = -D.b ; chaque lettre connue = UNE équation linéaire en (D,e) ; 24 équations, m^2+m inconnues (6 ou 12) : 18 vérifications en 2x2, 12 en 3x3. Cohérence exacte par Gauss mod 2 et mod 13 (solveur h15.cs, validé par selftest contre énumération naïve), puis existence d'un D inversible.
Cellule TESTABLE : v >= 6 vérifications (v = [(n-rang2) log2 + (n-rang13) log13]/log26). Équations sautées si un bloc déborde du texte (jamais pour les positions connues).
**Groupes** (définition exacte) : on lit les permutations de route.txt, rail.txt, rot.txt (nouvelles : ligne de 24 valeurs absente de W5-C) PLUS route_deja.txt, rail_deja.txt, rot_deja.txt (permutations dont la ligne de 24 valeurs est dans W5-C ; nécessaires pour h4a) dans cet ordre ; on groupe par SIGNATURE = valeurs de T aux positions UTILES du lot, le premier rencontré représente le groupe :
h4a m=2 : positions 20-34 et 62-74 ; h4a m=3 : 19-35 et 61-75 (correction de h15.cs, qui gardait 20-34/62-74 pour m=3) ; h4b : les 24 positions connues. Pour h4a on écarte (option excl=1) les groupes dont la signature est déjà dans W5-C (couverts par E55) ; pour h4b les fichiers « nouveaux » suffisent (même signature à 24 positions que le critère de E54).
Comptes mesurés SANS texte (h23.exe groups) : 50 818 est la somme des groupes par famille (12 608 + 4 270 + 33 940) ; 356 signatures sont communes à deux familles : 50 462 groupes DISTINCTS à 24 positions (h4b, m=2 ou 3). h4a : 50 682 groupes distincts (m=2) et 50 898 (m=3) après exclusion des signatures W5-C. Ces nombres font foi.
Phases : 2 (m=2) ou 3 (m=3). Cellule = (groupe, phase, couple de tableaux, jeu). Cellules par (texte, jeu) : T2a 50 682 x 8 = 405 456 ; T2b 50 462 x 8 = 403 696 ; T3a 50 898 x 12 = 610 776 ; T3b 50 462 x 12 = 605 544.
**Jeux** : 0 = base (24 lettres) ; 1-24 = une lettre connue retirée (lettre j-1 de EASTNORTHEASTBERLINCLOCK ; avec 23 équations, 17 puis 11 vérifications) ; le jeu 0-24 comme E55 H4/H5.

## Lots (dans cet ordre)
- R0 régression (avant tout calcul de lot) : (i) h23.exe en mode d'origine (sans perm=, GenAll), h4a et h4b, jeu 0, K4 et 20 mélanges : comptes identiques à work/W15-H/r_h4a_cnt.tsv et r_h4b_cnt.tsv (lignes jeu 0) ; (ii) idem nourri de w5c.txt (perm=w5c.txt) : 112 592 groupes, mêmes comptes ; (iii) mêmes témoins F1-F4 de work/W15-H/tw3/t_h4a_* : mêmes candidats ; (iv) gen23.exe : 12 608, 4 270, 33 940 (déjà fait : export_log.txt).
- T2a, T2b : m=2, K4 et 20 mélanges (M01-M20 de work/W13-K/textes_nul.txt = S1-S20 de E55) sur les jeux 0-24.
- T3a, T3b : m=3, K4 sur les jeux 0-24, mélanges sur le jeu 0 seulement (comme E55 H5).
- H6 (Hill 2x2 + autoclé par le clair, décalage 1-96) seulement si le temps le permet ; sinon « non fait ». Il sera déclaré par amendement daté avant tout calcul.
Essais : T2a 405 456 x 525 couples = 2,13e8 cellules ; T2b 2,12e8 ; T3a 610 776 x 45 = 2,7e7 ; T3b 2,7e7. Total ~4,7e8 systèmes linéaires.

## Attendu par hasard
Par cellule à 18 vérifications : 26^-18 ~ 1e-25 (2x2) ; à 12 vérifications 26^-12 ~ 1e-17 (3x3). Total attendu sur K4 (25 jeux) : < 1e-15 pour 2x2, < 1e-8 pour 3x3 : aucun faux positif attendu. Les cellules à rang déficient ont moins de vérifications : leur nombre exact est donné par les comptes (cnt.tsv, colonne « testables »).

## Critères (inchangés de E55, fixés d'avance)
1. Le test est exact. Cellule testable : v >= 6.
2. MORT d'un lot : K4 n'est cohérent (à D inversible) dans AUCUNE cellule testable.
3. ALERTE : K4 cohérent (D inversible) dans une cellule testable alors qu'AUCUN des 20 mélanges ne l'est (même lot, mêmes jeux) ; ou clair déchiffré dont la note hors mots connus (work/W2-P4/quadgrams.txt, fenêtres de 4 lettres dont au moins une n'est pas connue, >= 30 fenêtres) dépasse -5,2 et le meilleur mélange de plus de 0,3. Une alerte est rapportée telle quelle.
4. CANDIDAT seulement si les 24 lettres connues sont justes ET le reste se lit en anglais : arrêt immédiat.
5. Pour toute cellule cohérente de K4 à v >= 6 : déchiffrement complet et note de quadgrammes (anglais ~ -4,2 ; hasard ~ -8,3). NON DISCRIMINANT si K4 et les mélanges sont tous cohérents dans les cellules testables (n'arrive pas ici : attendu 0).
6. Témoins : 24 plantés par chiffreur23.js (T2a 7, T2b 7, T3a 5, T3b 5 : routes, rails dont 48 rails, rotations de largeur 2 et 48 et à deux étages, phases non nulles, tableaux différents des deux côtés). « Retrouvé » = la vraie cellule (groupe de la vraie T, phase, pa, ac) figure parmi les cohérentes ET le clair relu est exact aux positions fixées ; verif23.js (programme séparé) en juge. Rejoués avec le programme FINAL avant la fiche. Un témoin dont le groupe est exclu par construction (signature dans W5-C) est dit tel quel.
7. 3 fils, priorité basse, pas de carte graphique, chaque lot sous 15 minutes (mesure d'abord sur témoins ; E55 : ~0,73 s par (texte, jeu) pour 112 592 groupes, donc ~0,35 s ici en 2x2).

## Amendement 1 (2026-12-19 04:58:46, commande date) : déclaration de H6, AVANT tout calcul de H6 sur K4 ou sur les mélanges
État à cet instant : R0 faite (04:54), témoins T2/T3 rejoués (04:56, 24/24 retrouvés), lots T2a puis T2b de K4 lancés à 04:57 (en cours). H6 sera lancé après eux (3 fils au plus au total).
Programme : h6.cs/h6.exe = copie de h23.cs plus les lots h6a et h6b (h23.exe reste le programme final des lots T2/T3, empreinte md5 dans h23.exe.md5). Témoins : chiffreur6.js (écrit à part), verif6.js ; 6 témoins plantés (3 par lot : décalage 3, 6, 42 en h6a ; 2, 6, 40 en h6b ; signes et phases variés, tableaux différents des deux côtés) : 6/6 retrouvés dans leur vraie cellule (tw6/), dont 3 « au bord » non testables (v < 6).
Hypothèse : Hill 2x2 affine (m = 2) PLUS une autoclé par le CLAIR de décalage L = 1..96, signe sg = +1 ou -1 (indices dans l'alphabet du clair pa), 2 phases, 4 couples de tableaux : 1 536 cellules par (texte, jeu). Non couvert par E55 (autoclé par le chiffre seulement, H3).
- h6a (autoclé APRÈS Hill) : C_i = ac[h_i + sg*pa(P_(i-L))], h = Hill(clair). Déchiffrement : h_i = ac(C_i) - sg*pa(P_(i-L)) ; p = D.h_bloc + e. Une équation par lettre claire connue q si les DEUX lettres du bloc (s, s+1) ont leur source P_(s-L), P_(s+1-L) connue (parmi les 24 connues, jeu actif).
- h6b (autoclé AVANT Hill) : q_i = pa(P_i) + sg*pa(P_(i-L)), C = Hill(q). Déchiffrement : q = D.z + e, z = (C[s],C[s+1]). Une équation par lettre connue i dont P_(i-L) est connue : pa(P_i) + sg*pa(P_(i-L)) = D[r].z + e_r.
Inconnues : 6 (D, e). Vérifications = n - rang (n = nombre d'équations, fonction de L : au plus 24 - 2L pour L <= 6, au plus 11 pour L de 30 à 52). Testable : v >= 6, donc seulement L petit (voir cells : K4, jeu 0). Les cellules à v < 6 sont FAIBLES (non jugées). Jeux 0 à 24 (pas 25/26). K4 et 20 mélanges.
Critères : ceux du plan (MORT si K4 n'a aucune cellule testable cohérente à D inversible ; ALERTE si K4 en a une et aucun mélange ; note de quadgrammes si cellule testable cohérente : l'autoclé exige la lecture séquentielle du clair, à faire à la main si un tel cas apparaissait). Attendu par hasard par cellule testable : 26^-v <= 26^-6 = 3e-9 ; nombre de cellules testables par (texte, jeu 0) : voir les tableaux.
Essais : 1 536 x 525 couples = 8,1e5 systèmes par lot.
