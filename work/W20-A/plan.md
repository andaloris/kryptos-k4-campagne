# W20-A plan : Playfair + UNE transposition ; Playfair + cle donnee par un MOT (declare AVANT tout calcul sur K4 ou sur les melanges M01-M20)
Date de ce plan (commande `date`) : Fri Dec 18 23:50:16     2026 (heure locale pc-utilisateur).
Calculs deja faits avant ce plan, SANS K4 ni melanges : tableau sans texte (tableau_sans_texte.tsv, controle naif_tableau.txt), validation de la famille MC
contre w5c (440/440), et CALIBRATION de vitesse et de faux positifs sur 8 textes S01-S08 = melanges du multi-ensemble de lettres de K4 par une graine a moi
(gen_calib.js, calib_textes.txt ; ce ne sont NI K4 NI les M01-M20 de W13-K).

## Hypothese et portee
Memes conventions que W19-B (work/W19-B/plan.md) : positions 0-indexees ; mots connus EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73 ; digrammes (2k+o, 2k+1+o), phase o = 0 ou 1
(phase 0 : lettre isolee en 96 ; phase 1 : en 0) ; regles Playfair droite/bas/rectangle (sens gauche/haut equivalent par retournement du carre) ; carre 6x6 (26 lettres + 10 cases libres,
toute sortie = lettre) ; 5x5 seulement si Playfair n'est pas le dernier etage ET que les lettres le permettent (P3A) ; lettre doublee dans un digramme (entree ou sortie) = impossible, la cle/cellule
est declaree incoherente. Test EXACT (solveur de W19-B recopie VERBATIM dans w20a.cs, budget 60 M noeuds par appel ; non resolu compte A PART, jamais coherent ni incoherent).
Convention des permutations : T[i] = position d'arrivee de la lettre de position i.
- P1 : clair -> Playfair -> transposition. D = Playfair(P) ; C[T[j]] = D[j], donc D[j] = C[T[j]] connu partout. Digramme (s,s+1) du clair connu (11 par phase) : (KN[s],KN[s+1]) -> (C[T[s]],C[T[s+1]]). 6x6 seulement (D a les 26 lettres de C).
- P2 : clair -> transposition -> Playfair. Q[T[i]] = P[i] ; C = Playfair(Q). Lettre de Q connue en u si u = T[i] avec i connu (24 positions). Digramme (s,s+1) de Q (s = o, o+2, ...) UTILISABLE si Q est connu en s ET en s+1 :
  (Q[s],Q[s+1]) -> (C[s],C[s+1]). m = nombre de digrammes utilisables par (T, phase) ; une cellule = (T, phase) ; on teste les cellules a m >= 6 ; 6x6 seulement (C a 26 lettres).
- P3 : cle periodique donnee par un mot w de longueur p : k[i mod p] = rang de la lettre de w dans le tableau tab (std ABC..Z ou KRYPTOS KRYPTOSABCDEFGHIJLMNQUVWXZ), i absolu 0-indexe ; arithmetique mod 26 sur les rangs de tab.
  P3A (apres Playfair) : D = C - k ou D = k - C ; test Playfair(P) = D ; carre 6x6 ou 5x5 (regle de capacite de W19-B : lettres des digrammes utilises + toutes les lettres D aux positions non isolees <= 25).
  P3B (avant Playfair) : P' = P + k ou k - P ; test Playfair(P') = C ; 6x6 ; digramme P' a lettre doublee : mot invalide pour la cellule.
  Systemes par mot : P3A 2 tab x 2 formes x 2 phases x 2 carres = 16 ; P3B 2 x 2 x 2 = 8 ; total 24 par mot et par texte.

## Familles de T (lecture dans l'ordre du fichier, dedoublonnage sur la permutation ENTIERE, premier nom garde ; pas de dedoublonnage entre lots)
- W5C : work/W15-R/w5c.txt (194 240 lues, 194 100 distinctes). RALL : route.txt, puis rail.txt, puis rot.txt concatenes puis dedoublonnes (53 268 lues, 52 988 distinctes). 
- MC : pour chacun des 132 mots de work/W4-K/mots.txt dans l'ordre : sens 0 puis sens 1, chacun (direct, inverse) ; ordre des colonnes = indices de 0..w-1 tries par (lettre, indice) ; colonne ord[0] lue en premiere ;
  grille ecrite par rangees de largeur w sur 97 lettres, colonne c de longueur 97/w + (c < 97 mod w) ; T direct[i] = debut(colonne i mod w) + rang, rang = i/w (sens 0) ou longueur-1-i/w (sens 1) ; inverse = T^-1 ; 528 engendrees, 468 distinctes.
  Valide contre w5c : 440 permutations des mots de 8 lettres au plus, 0 ecart (dumpmc, mc_validation.txt).
- ID : identite seule (regression).

## Lots, cellules prevues, nombre attendu par hasard (par texte ; voir calibration)
Tableau sans texte : tableau_sans_texte.tsv. P1 : 11 digrammes par cellule. P2 : distribution de m dans le tableau ; cellules testees (m >= 6) :
- P1-W5C 388 200 cellules ; P1-RALL 105 976 ; P1-MC 936. Attendu par hasard : mesure 0 cellule coherente sur 8 textes S x 495 112 cellules (taux < 1e-6 ; W19-B : 5e-7) : environ 0,25 par texte sur W5C+RALL+MC.
- P2-W5C 38 810 cellules (m6 4660, m7 17602, m8 11474, m9 1310, m10 3266, m11 498) ; P2-RALL 36 552 (m6..m12 : 6525, 6104, 5662, 7354, 5425, 5474, 8) ; P2-MC 257. Attendu par hasard (taux mesures sur S01-S08 par m) :
  m=6 ~ 10 % des cellules, m=7 ~ 3-8 %, m=8 ~ 0,4-2,5 %, m=9 ~ 0,02-0,03 %, m>=10 ~ 0. Soit par texte : W5C ~ 2290, RALL ~ 860, MC ~ 12, presque tout a m = 6-8. Le test discriminant est m >= 9 (attendu ~ 2 cellules par texte au total) ; m = 6-8 se lit contre les melanges.
- P3-THEM : 132 mots x 24 systemes = 3 168 systemes par texte (mots de 3 a 14 lettres). P3-DICT : mots de work/W9-L/mots.txt par longueur croissante a partir de 4 lettres (hors mots deja dans THEM), 24 systemes par mot, lots DICT:4-5, 6, 7, 8, 9, 10 ... aussi loin que possible ; vitesse mesuree
  environ 150 mots par seconde pour 21 textes, soit 90-130 k mots en 15 minutes ; chaque lot <= 15 min (delai de 870 s ; ce qui n'est pas fait est liste dans le log, mots_faits). Attendu par hasard : environ 1e-6 par test (5 cas sur 4,4 M tests de calibration) : ~ 0,1 cellule par texte et par lot de longueur.
Textes : work/W13-K/textes_nul.txt (21 lignes, K4 puis M01-M20), jeu de base seul. Melanges pris comme chiffre C.

## Criteres (recopies du journal, vague 20)
Plan date avant tout calcul sur K4 ; tableau sans texte ; temoins plantes par un chiffreur separe (chiffreur_w20a.js, Node ; solveur C#) avant K4, rejoues avec le programme final ; regression ; K4 contre les 20 melanges, jeu de base ; 3 fils au plus, pas de carte graphique,
lots de 15 minutes au plus ; ALERTE si K4 est coherent la ou aucun melange ne l'est dans une cellule a egalites ou digrammes complets (m = 11, ou le plus haut m atteint), ou si une lecture hors mots connus (>= 30 fenetres de 4 lettres lisibles, quadgrammes
work/W2-P4/quadgrams.txt, anglais ~ -4,2, hasard ~ -8,3) depasse -5,2 ET le meilleur melange de 0,3 ; un ex aequo compte pour le melange ; ALERTE aussi si le compte de K4 depasse celui de tous les melanges. CANDIDAT seulement si les 24 lettres connues sont justes ET le reste
lisible en anglais : alors arret et dit en premiere ligne. MORT si le compte de K4 reste dans la fourchette des melanges et qu'aucune lecture ne sort. Faux positifs : le verdict se lit contre les melanges.

## Temoins (avant K4 ; au moins 3 par lot ; dont un au bord : colonnes de largeur 8, rotation double, mot de 8 lettres ou plus, phase 1)
chiffreur_w20a.js (Node, bibliotheque lib_w20a.js reconstruisant les familles independamment) ; le chiffreur REJETTE les sorties de Playfair tombant sur une case libre (retirage des lettres inconnues du digramme, ou d'un autre carre si le digramme est entierement connu).
P1 : W5C 4 (largeur 8 phase 1 = bord ; largeur 13 inverse phase 0 ; largeur 12 sens 1 phase 1 ; decimation phase 0) ; RALL 4 (rot2 phase 1 = bord ; route ; rail ; rot1) ; MC 3 (mot de >= 9 lettres phase 1 = bord ; 5 lettres ; 14 lettres).
P2 : W5C 4 (largeur 8, m>=6 = bord ; m>=10 ; m>=8 ; decimation) ; RALL 4 (rot2 m>=9 = bord ; route ; rail ; rot1) ; MC 3 (mot >= 8 lettres = bord ; <= 6 ; m>=9).
P3-THEM 7 (P3A std C-k mot >= 8 phase 1 5x5 = bord ; kry k-C ; std k-C ; kry C-k 14 lettres 5x5 ; P3B std P+k mot >= 8 phase 1 = bord ; kry k-P ; std k-P) ; P3-DICT : 4 temoins par longueur traitee (2 P3A dont un 5x5 phase 1, 2 P3B).
Retrouve = la cellule vraie (T, phase) ou (mot, systeme) figure parmi les cellules coherentes du temoin ET le carre renvoye est revalide a part (verifie_w20a.js).

## Regression (avant K4)
(a) T = identite (famille ID) : P1 et P2 donnent Playfair seul, 6x6, deux phases : mort pour K4 et melanges (E14, E64 ; comparer a work/W19-B/reg_reg.tsv, lignes sq=6).
(b) P3 avec TOUTES les chaines de 1 a 3 lettres (ALL3, superensemble des mots de 3 lettres au plus) sur les 21 textes : doit redonner cellule par cellule les comptes de work/W19-B/run_b2.tsv (P3A = B2) et run_b3.tsv (P3B = B3) (K4 : 0 partout).
(c) controle naif Node du tableau sans texte (naif_w20a.js).

## Comptage (pour recomptage par la session principale)
Sorties par lot : *_cnt.tsv (P1/P2 : texte, m, cellules testees, coherentes, non resolues ; P3 : cellule x texte, suffixe uN = N appels non resolus) ; *_liste.txt (cellules coherentes de K4 et des temoins, avec carre) ; *_log.txt.
P1/P2 : une cellule est coherente pour un texte si le test exact des m digrammes est SAT ; cellules a m < 6 en P2 non testees.

## Amendements
(aucun a ce jour)

### Amendement 1 (Sat Dec 19 01:21:14     2026) -- apres les premieres passes K4, aucun critere ni portee change
1. Le lot P2-W5C (delai 870 s) a ete interrompu par le delai : T_faites = 114 428 sur 194 100 (prefixe exact : les permutations d'indice 0 a 114 427 dans l'ordre de lecture de w5c.txt ont ete faites pour les 21 textes). Reprise du reste (indices 114 428 a 194 099) en un second lot, k4_p2_W5C_b, avec w20a_b.exe (= w20a.cs + un 7e argument optionnel "indice de depart" pour p1/p2 ; aucune autre difference ; md5 dans md5_programme.txt). Les comptes des deux parties s'additionnent (analyse_w20a.js, prefixes joints par +).
2. Lots P3-DICT additionnels apres D10 : DICT:11-12, DICT:13-15, DICT:16-40 (tout le dictionnaire de 11 lettres et plus, sauf depassement du delai, dit alors dans la fiche). Meme methode.
3. Rejeu final : temoins et regressions rejoues avec w20a_b.exe (programme final) avant la fiche.
