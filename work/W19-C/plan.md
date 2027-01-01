# W19-C : plan (écrit avant tout calcul sur K4 et sur les mélanges ; seuls ont tourné des calculs SANS texte : validation des colonnes à mot-clé, tableau de structures)

## Hypothèse et portée
Une clé périodique LIBRE placée ENTRE deux transpositions (T1, clé, T2), hors du cas déjà couvert par E16 (deux colonnes de largeur 2-8, tous ordres, clé avant/entre/après : rien).
Modèle : Q[T1[i]] = P[i] ; clé sur Q indexée par la position intermédiaire j ; C[T2[j]] = S(Q[j]). Convention des fichiers : T[i] = position d'arrivée de la lettre de position i (positions comptées à partir de 0).
Pour chaque lettre connue i (jeu de base work/W6-F/jeux.json : positions 21-33 EASTNORTHEAST, 63-73 BERLINCLOCK ; 24 lettres) : e_i = A(C[T2[T1[i]]]) -/+ A(P[i]) doit être CONSTANT sur chaque rang T1[i] mod p, p = 1 à 16.
FLUX (numérotation du programme) : f = 2 x tableau + signe ; tableau 0 = std ABC...Z, 1 = KRYPTOS KRYPTOSABCDEFGHIJLMNQUVWXZ ; signe 0 : A(C) - A(P), signe 1 : A(C) + A(P). A(x) = rang dans le tableau.
v = 24 - nombre de rangs touchés (= nombre d'égalités indépendantes ; test par chaînage : pour chaque rang, les lettres connues sont prises dans l'ordre croissant de i et chaque lettre est comparée à la précédente du même rang).
Système = (T1, T2, flux, p). TESTABLE si v >= 6 : pour p <= 16 on a 24 lettres dans au plus 16 rangs, donc v >= 8 PARTOUT (tous les systèmes sont testables ; v va de 8 à 23).
Lecture directe d'un système cohérent : clé k[r] connue aux rangs touchés ; lettre claire de la position i fixée si le rang T1[i] mod p est touché : A(P) = c - e (signe 0) ou e - c (signe 1), c = A(C[T2[T1[i]]]) ;
score = moyenne du log10 des quadgrammes (work/W2-P4/quadgrams.txt, plancher log10(0,01/total)) sur les fenêtres de 4 lettres fixées dont une au moins n'est pas une lettre connue ; au moins 30 fenêtres, sinon pas de score.

## Familles et définitions exactes (pour recomptage par la session principale)
Fichiers de permutations (lignes « nom TAB drapeau TAB 97 entiers ») lus dans l'ordre du fichier, chaque permutation ENTIÈRE dédoublonnée (première occurrence gardée), SANS regrouper sur les 24 positions :
- ROUTE = work/W15-R/route.txt (14 760 lues, 14 760 distinctes) ; RAIL = rail.txt (4 506 / 4 506) ; ROT = rot.txt (34 002 / 34 002) ; ROT1 = lignes de rot.txt dont le nom commence par « rot1_ » (280, rotations simples) ; ROT2 = « rot2_ » (33 722, doubles).
- RALL = ROUTE puis RAIL puis ROT, concaténés dans cet ordre et dédoublonnés sur la permutation entière : 52 988 (280 doublons entre fichiers).
- MC = transpositions par colonnes dont l'ordre vient d'un mot-clé de work/W4-K/mots.txt (132 mots tous distincts, lignes lues dans l'ordre, majuscules). Largeur w = longueur du mot (3 à 14). Ordre de lecture des colonnes
  ord = indices de colonnes 0..w-1 triés par (lettre du mot, indice) : ex aequo de gauche à droite ; la colonne ord[0] est lue en premier. Grille écrite par rangées de largeur w sur 97 lettres, colonne c de longueur 97/w + (c < 97 mod w ? 1 : 0).
  T[i] (direct) = début de la colonne (i mod w) + rang dans la colonne, où début = somme des longueurs des colonnes lues avant ; sens 0 : rang = i / w (haut en bas), sens 1 : rang = longueur - 1 - i / w (bas en haut) ; inverse = T^-1.
  Quatre permutations par mot, dans l'ordre : (sens 0 direct, sens 0 inverse, sens 1 direct, sens 1 inverse) ; dédoublonnage sur la permutation entière : 468 distinctes (528 engendrées). « Grande » = engendrée par un mot de 9 lettres ou plus (88 permutations, 22 mots) ; « petite » sinon (380).
  VALIDATION contre work/W15-R/w5c.txt (valmc_log.txt) : les 110 mots de 8 lettres au plus donnent 440 permutations identiques aux lignes « colonnes_w=W_ordre=<ord>_sens=S_direct/inverse » (0 écart).
Lots (T1 = première transposition, appliquée au clair ; couples ordonnés ; pas de dédoublonnage de couples entre lots : une même permutation peut être dans deux familles, elle y compte deux fois) :
- K1 : MC x MC, au moins une des deux « grande » (E16 couvre le reste) : 468^2 - 380^2 = 74 624 couples.
- K2 : (T1 dans MC, T2 dans RALL) puis (T1 dans RALL, T2 dans MC) : 2 x 24 798 384 = 49 596 768 couples.
- K3 : RAIL x RAIL, RAIL x ROUTE, ROUTE x RAIL, ROUTE x ROUTE (ROUTE et RAIL = ensembles par fichier, pas RALL) : 20 304 036 + 66 508 560 + 66 508 560 + 217 857 600 = 371 178 756 couples.
- K4 (coût tient, voir mesure) : K4a = ROT1 x RALL puis (RALL moins ROT1) x ROT1 [« rotations simples x tout » ; les couples avec MC sont déjà dans K2, ceux avec rail/route comme T1 et T2 simples tous dans K4a] : 29 594 880 couples ;
  K4b = RAIL x ROT2 puis ROT2 x RAIL [« rail x rotations doubles et l'inverse »] : 303 902 664 couples. Non couverts : ROUTE x ROT, ROT x ROT autres que ceux avec ROT1, ROT2 x ROUTE.
Total prévu : 7,6e8 couples, 4,9e10 systèmes (couples x 4 flux x 16 périodes) par texte. Tableau sans texte : struct_K*_struct.tsv (lot, job, p, v, systèmes), tableau_par_v.txt (lot, v, systèmes, attendu), tableau_par_p.txt.
Systèmes par lot : K1 4 775 936 ; K2 3 174 193 152 ; K3 23 755 440 384 ; K4a 1 894 072 320 ; K4b 19 449 770 496.
NOMBRE ATTENDU PAR HASARD par texte (somme des 26^-v sur les systèmes) : K1 3,9e-7 ; K2 2,5e-4 ; K3 2,3e-3 ; K4a 1,5e-4 ; K4b 1,0e-3. Par niveau v : tableau_par_v.txt (v = 8 domine : K3 2,2e-3, K4b 9,3e-4 ; v >= 9 : moins de 1,4e-4 par lot).
(Cet attendu suppose les lignes de e indépendantes ; les familles sont structurées, des coïncidences groupées sont possibles : le verdict se lit contre les mélanges.)

## Textes et jeu
K4 + 20 mélanges = work/W13-K/textes_nul.txt (21 lignes id TAB texte : K4 puis M01-M20), jeu de base seul (pas de jeu « une lettre retirée »). Lecture des textes dans l'ordre du fichier.

## Programmes (tous dans work/W19-C/)
w19c.cs / w19c.exe (C#, solveur ; chaînage de paires avec sortie anticipée ; 3 fils, priorité BelowNormal, pas de carte graphique) ; chiffreur_w19c.js (Node, CHIFFREUR de témoins, écrit à part, ne lit ni le solveur ni le générateur C#,
reconstruit les familles à partir des fichiers de permutations et des mots) ; naif_w19c.js (Node, test NAÏF par dictionnaire de rangs, reconstruit MC et les ensembles indépendamment) ; verif_*.js (comparaisons).

## Critères (recopiés du journal, vague 19)
Test exact de cohérence ; cellule testable = au plus 1 mélange sur 20 cohérent (ou 6 vérifications ou plus pour une clé libre : ici v >= 8 partout).
MORT si K4 n'a aucun système cohérent à v >= 8 qu'aucun mélange n'égale et si ses comptes à v >= 6 restent dans la fourchette des mélanges.
ALERTE sinon, ou si une lecture hors mots connus (au moins 30 fenêtres de 4 lettres, quadgrammes work/W2-P4/quadgrams.txt, anglais vers -4,2, hasard vers -8,3) dépasse -5,2 ET le meilleur mélange de 0,3. Un ex aequo avec un mélange compte pour le mélange.
CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : alors arrêt de tout et dit en première ligne du rapport. Jamais un clair deviné présenté comme une solution.
Lots : 15 minutes au plus à 3 fils pour K4 + 20 mélanges ; mesure d'abord sur les mélanges seuls ; ce qui dépasse n'est PAS fait (ou nombre de mélanges réduit pour ce lot, dit dans la fiche).
Sorties par lot : TSV de comptes (texte, lot, flux, p, v, nombre cohérent ; v >= 1 équivaut ici à v >= 8) et liste des systèmes cohérents avec leur lecture (hits.tsv).

## Témoins et régression (avant K4)
Témoins : chiffreur à part (Node), au moins 3 par lot, tous testables, dont un au bord (p = 16, mot de 14 lettres) ; rejoués avec le programme final avant la fiche. « Retrouvé » = système (T1, T2, flux, p) cohérent ET clair relu exact sur les lettres fixées.
Régression : (a) T1 = identité puis T2 = identité sur les colonnes de w5c.txt (dédoublonnées sur la permutation entière), p <= 16 : K4 n'a aucun système cohérent à v >= 6 (E6, E48) ; (b) test rapide contre test naïf (JS) : comptes identiques sur échantillons de chaque lot.
Une fois lancés, K4 et mélanges : un seul passage par lot ; aucun programme laissé en marche ; aucun fichier de plus de 200 Mo (hitcap 3000 lectures par texte et par fil).
Fri Dec 18 22:32:10     2026

## Amendement daté 1 (avant tout passage de K4 et des mélanges) : ce qui a tourné depuis le plan, aucun critère ni portée changés
1. Solveur optimisé (test par masque de 4 flux sur chaque paire du chaînage, tables OKS/OKK) : version v1 conservée dans w19c_v1.cs (plus lente, 300 ns par couple et texte), version finale w19c.cs (md5 de w19c.exe : voir rejeu_temoins.txt, début 000b746e).
   Validée contre le test NAÏF Node (naif_w19c.js, dictionnaire de rangs, ensembles reconstruits indépendamment) avec un jeu de lettres connues « de test » (jeux_test.json : lettres A ou B) et 4 textes à 2-4 lettres, pour que beaucoup de systèmes soient cohérents :
   K1 entier (126 systèmes cohérents) puis tranches de K2 (2 jobs), K3 (jobs 0 et 3), K4a (2 jobs), K4b (2 jobs) : comptes IDENTIQUES (empreintes md5 des fichiers de comptes triés, 9 comparaisons, de 316 à 2 470 systèmes cohérents chacune).
2. Témoins (chiffreur_w19c.js, Node, graine 19) : 17 témoins (K1 4, K2 3, K3 4, K4a 3, K4b 3), tous testables (v de 10 à 22), dont les bords p = 16 (K1 : mots de 14 lettres x 14 lettres) : 17 retrouvés sur 17 avec le programme final, lettres fixées exactes (aucune fausse) : rejeu_temoins.txt.
3. Régression (a) : T1 = identité x w5c (194 100 permutations distinctes sur 194 240 lues) puis w5c x identité, K4 + 20 mélanges, p <= 16 : 0 système cohérent pour tous les textes (reg_a_*, reg_b_*), conforme à E6/E48 ;
   contrôle positif : 3 + 3 témoins de régression (reg_temoins_w19c.js) retrouvés 6/6. (b) naïf vs rapide : voir 1.
4. Mesure sur les 20 mélanges seuls : tranche route x route (600 T1 sur 14 760 x 14 760 T2) : 20 mélanges en 13 s à 3 fils, soit 1,5 microseconde par couple pour 20 textes : K3 environ 9 min, K4b environ 7 min, K2 1 min, K4a 1 min, K1 3 s avec K4 et les 20 mélanges.
   DÉCISION : tous les lots tiennent dans les 15 minutes, K4 inclus ; AUCUNE réduction du nombre de mélanges ni de la portée.
Fri Dec 18 22:48:41     2026

## Amendement daté 2 (fin de calcul ; aucun changement de critère ni de portée)
Passe K4 + 20 mélanges (work/W13-K/textes_nul.txt), jeu de base, programme w19c.exe (md5 000b746e52bb66f4c03dfc51f87c7fba ; w19c.cs 9aa6ca9a2f10937e91aa1d24b0ca892c), lots lancés par lancer_lots.sh (horaire_lots.txt) :
K1 22:48:41-22:48:44 ; K2 -22:49:53 ; K3 -22:58:14 (500 s) ; K4a -22:58:55 ; K4b -23:05:41 (406 s). Tous les lots K1, K2, K3, K4a, K4b sont FAITS, aucun réduit.
Résultat : 0 système cohérent, pour K4 comme pour chacun des 20 mélanges, dans les cinq lots (k4_<lot>_cnt.tsv réduits à l'en-tête ; k4_<lot>_hits.tsv vides ; analyse_w19c.txt). Attendu par hasard : 3,9e-7 + 2,5e-4 + 2,3e-3 + 1,5e-4 + 1,0e-3 = 3,7e-3 par texte.
Aucune lecture à scorer (aucun système cohérent) : critère de lecture non déclenché. Verdict : MORT dans la portée.
Fri Dec 18 23:06:01     2026
