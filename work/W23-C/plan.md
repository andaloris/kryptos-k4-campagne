# W23-C plan, ecrit AVANT tout calcul sur K4 ou sur les melanges : 2026-12-19 04:53:01 +0100 (commande date ; sources lues : consigne W23-V, JOURNAL W23-C, work/W17-A)
Copies dans work/W23-C/ (rien modifie ailleurs) : lib15.js md5 33c1e037fe9121aba1e2eea2a0c77616 et lib17.js md5 d5d69913eb679312400409057b069ddd (identiques a W17-A) ;
nouveaux fichiers : lib23.js (solveur etendu), run23.js, tableau23.js, chiffreur23.js (chiffreur de temoins, n'importe aucun solveur), temoins23.js, regression23.js, analyse23.js.
Deja tourne : rien sur K4 ni sur les melanges.

## Hypothese (prolongement de E57, lots A1..A4 : il y avait UN flux enumere ; ici le pas progressif s'AJOUTE)
Trois etages alignes (lettre i du clair en face de la lettre i du chiffre, meme tableau A = std ABCDEFGHIJKLMNOPQRSTUVWXYZ ou KRYPTOS KRYPTOSABCDEFGHIJLMNQUVWXZ) :
  d_i = k1[i mod p1] + k2[i mod p2] + d*floor(i/q) + s*t_i  (mod 26),  positions 0-indexees, k1 et k2 LIBRES (inconnues), d_i = A(C_i) + g*A(P_i), g = -1 (c-p) ou +1 (c+p) : 4 flux f = 2*alphabet + (g=+1), comme E57.
Couples (p1,p2) : les 250 de E57 (2 <= p1 <= p2 <= 26, ppcm > 24). q = p1 ou q = p2 (un seul cas si p1 = p2). d = 1..25 (le signe de d est couvert par d et 26-d). s = +1 ou -1.
Flux t_i (un lot chacun) :
  C1 {AC,G,V} : t_i = A(C_{i-L}), L = 1..96 ; equations = lettres connues i >= L seulement (comme E57 A1).
  C2 {AP,G,V} : t_i = A(P_{i-L}), L = 1..96 ; equation seulement si les lettres i ET i-L sont connues (comme E57 A2).
  C3 {G,G,V} : pas de flux t ; DEUX pas : d1*floor(i/p1) + d2*floor(i/p2), d1, d2 = 1..25 ; couples p1 < p2 seulement (p1 = p2 : les deux pas se confondent, d = d1+d2, deja E57 A3 ; les 2 couples (25,25) et (26,26) sont donc hors lot).
  C4 {G,RK,V} : t_i = R_w[i], R_w = l'une des 17 430 fenetres distinctes de 97 lettres de work/W6-R/textes.txt (construction de E53/E58 : lib15.loadWindows), dans le tableau du flux f.
  C5 {G,GR,V} : t_i = g_i, flux Gromark base 10 (amorces de 2 a 5 chiffres, deux regles, 221 082 flux distincts sur 97 termes, comme E57 A4), g_i (0..9) ajoute comme rang.
  C0 (regression seulement) : pas de flux t.
Jeux de lettres connues : base (24 lettres) obligatoire pour tous les lots ; les 24 jeux « une lettre retiree » (jeux 1-24 de W6-F/jeux.json ; une lettre retiree n'est ni equation ni source de clair) pour C1, C2, C3 si le temps le permet ; C4 et C5 : jeu de base seulement sauf mesure contraire (amendement). Jeux 25-26 (decalage) ignores.
Textes : work/W13-K/textes_nul.txt, K4 puis M01..M20 (21 textes).

## Definitions exactes (pour recomptage)
- Systeme = (couple (p1,p2), parametre de flux [L ; ou (d1,d2) ; ou fenetre w ; ou flux Gromark], q [C1,C2,C4,C5], d, signe s [C1,C2,C4,C5], flux f in 0..3). Chaque combinaison compte comme un systeme, pour K4 comme pour les melanges ; d n'est pas toujours determine par le test (cycles ne contenant que des multiples de 13) : chaque d compte quand meme (convention de E57 A3).
- Verifications d'un systeme = nombre de cycles fondamentaux du graphe biparti (noeud = rang de cle, arete = lettre connue utilisable) = n_equations - rang, calcule par lib15.prep. Dependent du couple, du jeu de lettres et (C1, C2) de L, pas de d ni de s. TESTABLE = 6 verifications ou plus. Coherent = chaque cycle a une somme alternee nulle mod 26 de b_j = d_j - s*t_j - d*floor(pos_j/q) (C3 : - d1*floor(pos_j/p1) - d2*floor(pos_j/p2)).
- Le test est exact (matrice d'incidence totalement unimodulaire). Les compteurs « coherents » par niveau de verifications (tous niveaux >= 1 pour C1-C3, >= 2 pour C4-C5 : le niveau 1 coute cher et n'entre dans aucun critere) sont rendus par texte.
- Ordre des flux et dedoublonnage : L croissant ; q = p1 puis q = p2 ; d croissant ; s = +1 puis -1 ; f = 0..3 (std c-p, std c+p, KRY c-p, KRY c+p). Fenetres : meme dedoublonnage que lib15.loadWindows (ordre des lignes de textes.txt, decalage croissant, premiere occurrence gardee). Gromark : meme ordre et dedoublonnage que lib17.loadGR (regle 1 puis 2, longueur d'amorce 2 a 5, amorce croissante, premiere occurrence gardee).
- Lecture directe (systeme coherent a >= 4 verifications, jeu de base) : clair relu aux positions ou la cle est fixee et le flux defini, note aux quadgrammes work/W2-P4/quadgrams.txt (log10(compte/total), plancher log10(0,01/total)) ; fenetres de 4 lettres dont au moins une hors des 24 positions connues.

## Methode de calcul
Noyau de lib15/lib17 (cycles) ; pour C1-C3 : sommes de cycles X_c (de D), Y_c (du flux t), Z_c (du pas), test de X_c - s*Y_c - d*Z_c = 0 pour tout c, avec sortie au premier echec. Pour C4-C5 : table de B_c(w) (somme du cycle c sur la fenetre ou le flux w) indexee par (B_0, B_1) ; un systeme (texte, f, q, d, s) fixe la cible A_c = X_c - d*Z_c et on exige B_c(w) = s*A_c pour tout c : on ne teste que les w du seau (B_0,B_1) voulu, puis on verifie les autres cycles. Meme resultat qu'un balayage naif (verifie sur temoins et par la regression d = 0 de C5 contre E57 A4).

## Regression R0 (avant K4 pour les autres lots)
(a) C1 avec d = 0 : comptes par (jeu, texte, niveau) identiques a work/W17-A/res/k4_A1_comptes.tsv (25 jeux, 21 textes). (b) C2 avec d = 0 vs k4_A2_comptes.tsv. (c) C0 (sans flux t, d = 1..25, q = p1 ou p2) vs k4_A3_comptes.tsv. (d) C5 avec d = 0 vs k4_A4_comptes.tsv (jeu de base) si le temps le permet. (e) C3 avec un des deux pas nul : comptes egaux a E57 A3 restreint aux couples p1 < p2 (rejoue par lib17.scanLot de la copie).

## Temoins (avant K4)
chiffreur23.js, fichier a part, n'importe ni lib15, ni lib17, ni lib23. Au moins 3 par lot (C1 a C5), dont au moins 2 testables, bords : q = p1 et q = p2, d = 25, L = 1 et L = 29 (C1), s = -1, forme c+p, tableau KRYPTOS, amorce de 5 chiffres (C5). Retrouve = le vrai systeme (couple, parametre, q, d, s, f) figure parmi les systemes coherents du temoin avec le nombre de verifications attendu, et la lecture directe redonne le clair aux positions fixees. Rejoues avec le programme FINAL avant la fiche.

## Tableau sans texte (avant K4)
Par lot : nombre de systemes, nombre de systemes testables (>= 6 verifications), nombre attendu par hasard de systemes coherents testables par texte (somme de 26^-verifications) : tableau23.js -> tableau_sans_texte.txt. Attendu par hasard indicatif (declaration) : 50 fois E57 par lot.

## Criteres (identiques a E57, inchanges)
MORT pour un lot si K4 n'a aucun systeme coherent a >= 6 verifications (jeu de base). ALERTE si K4 en a un la ou aucun des 20 melanges n'en a a ce niveau (un ex aequo compte pour le melange), ou si une lecture directe hors mots connus (>= 30 fenetres de 4 lettres) depasse -5,2 ET le meilleur melange de 0,3. CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : alors arret general et message en premiere ligne. Un clair devine n'est jamais une solution.
Verdicts : MORT, NON DISCRIMINANT (K4 sans systeme testable mais lots non separes du hasard / peu de systemes testables), CURIOSITE, CANDIDAT.
Calcul : 3 fils au plus, priorite basse, pas de carte graphique, chaque lot 15 minutes au plus, aucun fichier > 200 Mo.

## Amendements
(aucun)

### Amendement du 2026-12-19 04:57:25 +0100 (apres tableau sans texte, temoins, regression R0 ; AVANT tout passage K4 des lots)
Faits avant ce passage : tableau_sans_texte.txt (C1 546 800 systemes testables, attendu hasard 2,7e-4 par texte ; C2 46 400, 5,4e-5 ; C3 137 500, 6,1e-5 ; C4 3,83e8, 0,17 ; C5 4,86e9, 2,15 : l'ordre de grandeur de la declaration (1 pour la fenetre, 15 pour Gromark) etait trop haut, le calcul fait foi), temoins 5 lots x 4 (3 testables + 1 non testable par lot ; temoins23_out.txt), regression R0 (a)-(f) IDENTIQUE (regression23_out.txt ; (a) C1 vs E57 A1 25 jeux x 21 textes, (b) A2, (c) A3, (d) C5 vs A4, (e) C3 un pas nul, (f) C4 vs lib15.runCell naif).
Decisions de portee : C1, C2, C3 sur les 25 jeux (base + 24 lettre retiree) ; C4 et C5 : jeu de base seulement, sauf si le cout mesure laisse de la place (amendement ensuite). Niveau minimal compte : 1 pour C1-C3, 2 pour C4-C5. Lectures directes : tout systeme coherent a >= 4 verifications (jeu de base) est lu ; le fichier de lectures garde toutes les lignes de K4 et, pour les melanges, celles dont la lecture a >= 30 fenetres et une moyenne > -6,3 (taille des fichiers) ; un fichier a part (_meilleurs.tsv) donne le meilleur score de lecture >= 30 fenetres par texte, sur toutes les lectures faites. Aucun changement de critere.

### Amendement du 2026-12-19 04:59:34 +0100 (apres la premiere passe K4 de C1 a C5, jeu de base ; C1-C3 deja faits sur 25 jeux)
Premieres passes K4 : C1 C2 C3 C4 (04:57-04:58), C5 (04:58) sur le jeu de base ; le cout mesure est tres bas (C1 25 jeux : environ 1 min, C4 jeu de base < 1 min, C5 jeu de base environ 15 s). Decision : etendre C4 et C5 aux 24 jeux « une lettre retiree » (jeux 0-24, meme programme, meme portee que C1-C3) ; les sorties res/k4_C4_* et res/k4_C5_* de la passe 1 sont ecrasees par la passe 0-24 (le jeu de base redonne les memes comptes : deterministe ; copies de la passe 1 dans res/passe1/). Aucun changement de critere.
