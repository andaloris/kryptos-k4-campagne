# W25-T — plan déclaré AVANT toute simulation

Daté par la commande date : 2026-12-19 10:07:39 (horloge de la machine). Aucune simulation n'a tourné avant ce fichier.
Seuls calculs déjà faits sur K4 (par d'autres, publiés) : les valeurs des curiosités dans le brief et les plans
work/W3-P6/plan.md, work/W9-E/plan2.md. Je n'ajoute AUCUNE statistique nouvelle sur K4 hors de celles nommées ici,
qui sont toutes des reformulations des curiosités C1-C5 et des trois écarts non retenus (E52, E75, E77).

Positions 0-indexées. Clair connu : 21..33 = EASTNORTHEAST, 63..73 = BERLINCLOCK (24 lettres). Rang std : A = 0.

## 1. Faits élémentaires et statistiques (avec le fichier d'où vient la définition)
Faits sur le CHIFFRÉ seul :
- fA (C1, doublets) : A = max_r #{i in 0..95 : C_i = C_(i+1), i ≡ r mod 7} ; fait : A >= 5. K4 publié : 5 (r = 4).
  Source : work/W3-P6/plan.md. (Variante W9-E plan2 : S1 = P(m7 >= m | d), table Monte-Carlo, 200 000 tirages par
  d <= 15, 50 000 pour 16-30 ; extrême = S1 <= 0,00112 ; utilisée seulement pour le contrôle (b) et le JA de E41.)
- fB (C1, largeur 21) : B = somme sur les types (C_i, C_(i+21)), i 0..75, de (n - 1) ; fait : B >= 11. K4 : 11.
  Source : work/W3-P6/plan.md. (S2 de plan2 = somme de n(n-1)/2 ; K4 : 11 ; pour JA seulement.)
- F (plat) : IoC <= 0,040 (K4 0,0361). W3-P6. Toujours vrai sous les mélanges de K4.
- S (W3-P6) = fA ET fB ET F.
Faits sur les 24 COUPLES (clair connu, chiffré à la même position) :
- fS3 (C3) : S3 = nombre de paires égales parmi les 24 valeurs (C + P) mod 26 std ; fait : S3 >= 22. plan2.
- S3max (plan2) : max sur les 8 flux ; K4 22.
- fS4 (C4) : S4 = parmi les 9 paires (i, i+38), i = 25..33, nombre de paires de même clé Vigenère std C - P ;
  fait : S4 >= 2. S4b = [C_27 = C_65]. plan2.
- fS5 : S5 = nombre de positions connues où C = P ; fait : S5 >= 2. plan2 (n'est pas une curiosité ; il fait partie
  de JB).
- fS6 (sous-motif de C3, post hoc, plan2) : (C+P) égaux aux positions 28, 30, 31, 32.
- JB (plan2) = fS3 ET fS4 ET fS5.
- fC2 (C2 ; statistique fixée ICI, choisie APRÈS avoir vu K4) : k_i = (C_i - P_i) mod 26 aux 24 positions connues ;
  v_i = (k_i + 3·floor(i/7)) mod 26 (clé de période 7 qui baisse de 3 à chaque rangée de 7) ; C2 = somme sur
  r = 0..6 du plus grand nombre de positions connues i ≡ r (mod 7) de même v_i ; fait : C2 >= 13 (brief : 13 sur 24).
  Si K4 ne donne pas 13 avec cette indexation, amendement daté AVANT toute simulation (rangée comptée en 1-indexé).
- fPAR (écart E77 ; statistique fixée ICI, choisie APRÈS avoir vu K4) : PAR = nombre de rangs std pairs parmi
  C_30, C_31, C_32, C_33 (les lettres en face du second EAST) ; fait : PAR = 4 (brief : G, K, S, S).
Faits de RECHERCHE (non simulables à 1e6 tirages : chacun est le maximum d'une recherche de 1e8 à 1e10 systèmes) :
- C5 (E54/E56, route w 7, 8 conditions sur 9), E52 lot B (un système cohérent, illisible), E75 (excès à 2
  vérifications, KRYPTOS c-p). Traités par leur calibration publiée (brief) ; dépendance aux autres faits jugée par
  le recouvrement des données (quelles positions du chiffré et quels couples ils lisent : calcul structurel sur les
  permutations publiées, pas une statistique de K4). Aucune statistique de famille pour eux (déclaré).

## 2. Nuls (partie 1)
- NJ (nul joint, faits du chiffré ET des couples) : permutation uniforme des 97 lettres de K4. 1e8 tirages.
- NC (nul choisi pour les faits des couples) : permutation uniforme des 24 lettres chiffrées de K4 entre les 24
  positions connues, les 73 autres lettres en place. Justification : un fait de couple affirme une relation entre p et
  c ; NC garde la composition des 24 lettres chiffrées (lettres répétées, 9 rangs pairs sur 24) et ne teste que
  l'alignement. Les calibrations récentes (E70, E77) ont montré que des mélanges libres, qui cassent cette composition,
  surestiment les curiosités de couples. Plus conservateur que « lettres tirées uniformément ». 1e7 tirages.
- NU (lettres i.i.d. uniformes) : dénominateur P0 de plan2 et comparaison. 1e8 tirages.
Sortie : histogramme des 2^9 combinaisons des 9 indicateurs (fA, fB, F, fS3, fS4, fS5, fS6, fC2, fPAR) par nul ;
la matrice P(fi | fj) avec effectifs s'en déduit. Lift = P(fi et fj) / (P(fi) P(fj)), IC 95 % (Poisson).
Critère déclaré : deux faits sont « le même fait » si le lift >= 10 ; « dépendants » si l'IC 95 % du lift exclut
[0,5 ; 2] ; sinon indépendants. Nombre de faits indépendants = nombre de classes après fusion des « mêmes faits ».
Probabilité conjointe : comptage direct sous NJ si au moins un tirage, sinon produit des classes (dit).
Correction campagne : fourchette selon le nombre M de statistiques regardées (M de 20 à 1 000), et nombre attendu de
curiosités au niveau observé parmi M regards ; ce qui ne peut pas être corrigé est dit.

## 3. Familles jamais simulées (liste FERMÉE, partie 3)
Écartées d'abord, car K4 les rend impossibles comme DERNIER étage : Playfair 5x5 sous toutes ses formes (dont sérié
de période 7) et quatre-carrés / bifide 5x5 : sortie dans 25 lettres, K4 en a 26 ; Playfair 6x6 et quatre-carrés 6x6
à 36 cases (lettres + chiffres) : sortie hors des 26 lettres ; et toute Playfair ne produit jamais de digramme doublé
(E67). Hill (E14, E19), autoclés (E5), Gromark (E12, E21) sont morts exactement mais jamais SIMULÉS : simulés quand même
(la question est « fabriquent-ils les curiosités ? »).
Simulées (22 familles ; std = tableau standard ; Vig c = p + k ; Beau c = k - p) :
- R1 bifide 6x6, période 7 (carré : 26 lettres + 10 lettres tirées au hasard en double, pour une sortie en lettres)
- R2 bifide 6x6, période 21 ; R3 bifide 6x6, période 5
- R4 trifide 3x3x3 (26 lettres + un signe), période 7 ; tirage refait si la sortie contient le signe
- R5 trifide, période 21
- R6 Hill 2x2 inversible mod 26, std (la 97e lettre : affine) ; R7 Hill 3x3 (idem)
- R8 autoclé par le chiffré, std Vig, décalage L 1-12 ; R9 idem std Beau (k_i = C_(i-L))
- R10 autoclé par le clair, std Vig, L 1-12 ; R11 idem std Beau (k_i = P_(i-L))
- R12 autoclé par le chiffré, L dans {9, 38, 50}, forme Vig ou Beau au hasard ; R13 idem par le clair
- R14 clé à rétroaction (E80 F1) : k_i = a·k_(i-1) + b·x_(i-L) + e, a, b, e dans Z26, x = clair ou chiffré, L 1-96,
  c = p + k std
- R15 Gromark base 10, amorce de 5 chiffres, g_i = g_(i-5) + g_(i-4) mod 10, alphabet chiffré mêlé au hasard :
  c = M[(p + g) mod 26]
- R16 clé de chiffres i.i.d. 0-9, std Vig
- R17 clé progressive : p 3-16, k_i = a[i mod p] + s·floor(i/p), s 1-25, std, Vig ou Beau
- R18 clé périodique p 2-26, std, Vig ou Beau, + une lettre omise à la gravure en g 34-62 (98 lettres -> 97)
- R19 période 7 Beaufort std + une lettre omise (g 34-62)
- R20 masque (substitution au hasard sur le clair) + autoclé par le chiffré (L 1-96) + flux Gromark, std Vig
- R21 masque + clé courante anglaise (fenêtre du corpus) + flux Gromark, std Vig
- R22 clé entre deux transpositions : colonnes (largeur 5-12, ordre au hasard), clé périodique p 1-16 std Vig ou
  Beau, colonnes (largeur 5-12, ordre au hasard)
Références (contrôle (b)) : F7 de W3-P6 (période 7 puis colonnes largeur 7) ; G1 p7 std Beau de E41.
Chaque chiffreur a son déchiffreur ; 1 000 allers-retours par famille doivent redonner le clair avant usage.

## 4. Procédure de simulation (exactement celles des deux plans)
Pour chaque famille, deux jeux de 200 000 chiffrés de 97 lettres, clés aléatoires uniformes :
- Jeu W3-P6 (faits du chiffré) : clairs = fenêtres de 97 lettres de work/W2-P4/dl/pg*.txt, lettres seules en
  majuscules, 5 000 premières et 20 000 dernières lettres de chaque livre retirées, SANS lettres connues écrasées.
  Mesures : P(fA), P(fB), P(F), P(S). LR = P_fam / P_NJ (nul N1 de W3-P6 = mélanges de K4).
- Jeu plan2 (faits des couples) : clairs = fenêtres des mêmes livres, texte entre « *** START » et « *** END »,
  lettres seules, positions connues écrasées par EASTNORTHEAST / BERLINCLOCK ; clé « texte anglais » = autre fenêtre.
  Mesures : fS3, S3max, fS4, S4b, fS5, fS6, JB, fC2, fPAR, et aussi fA, fB, F, S sur les mêmes chiffrés.
  LR = P_fam / P_NU (P0 de plan2 = lettres uniformes).
- Événement joint : LR(J) = LR(S) [jeu W3-P6] x LR(JB) [jeu plan2] (hypothèse d'indépendance conditionnelle déclarée,
  comme E41) ; comptage direct de S et JB sur le jeu plan2 donné à côté.
- IC 95 % : log-normal, LR · exp(±1,96·sqrt(1/n_fam + 1/n_nul)) ; compte nul : borne 3/N.
Graines : générateur xorshift64* ; NJ 25011-25013 (3 fils), NC 25021-25023, NU 25031-25033 ; famille d'indice f :
jeu W3-P6 graine 600000 + f, jeu plan2 graine 700000 + f ; témoins du contrôle (c) 4242 ; allers-retours 9000 + f.
Table S1 : graine 777.

## 5. Contrôles AVANT les familles nouvelles (sorties en fichiers)
(a) K4 : A = 5, B = 11, S3 = 22 (et S1 = 0,00112, S2 = 11, S4 = 2, S5 = 2, S6 = 1, C2 = 13, PAR = 4).
(b) F7 (W3-P6) : 4e6 chiffrés, LR(S) contre NJ ; publié 27 (24-30) ; réussi si mon IC recouvre [24 ; 30].
    G1 p7 std Beau (E41) : 2e6 chiffrés, LR(JA) x LR(JB) contre NU ; publié 3 900 ; réussi si 3 900 est dans mon IC.
(c) Puissance : 20 chiffrés-témoins tirés de chacune de 4 familles (G1 p7 std Beau, R1 bifide p7, R11 autoclé clair
    Beau, R15 Gromark), traités comme K4 : pour chaque témoin o, score de chaque famille = P_F(S_o)·P_F(JB_o)
    (événements « au moins aussi extrême que o » ; IoC <= max(0,040 ; IoC_o) ; compte nul -> 0,5/N) ; rang de la
    famille plantée parmi les 24 (22 + 2 références). Réussi si rang médian <= 5 pour au moins 3 des 4. Sinon le
    verdict sur les familles non reconnues est « NON CONCLUANT », pas « mort ».

## 6. Seuil et critères
Seuil (W3-P6) : LR >= 100 avec borne basse >= 30, pour un fait ou pour l'événement joint, ET famille non morte dans
cette portée (entrée E citée) -> partie 4 (test exact seulement s'il tient en 15 min à 3 fils, témoins plantés, K4
contre les 20 mélanges de work/W13-K/textes_nul.txt). Sinon : BRUIT (ou NON CONCLUANT si (c) échoue).
Un LR élevé porté par un seul fait (C3 surtout) est dit comme tel : c'est C3 reformulée, pas une explication
conjointe (lecture de E41).

## 7. Calcul
3 fils au plus, priorité basse (Idle), pas de carte graphique, lots de 15 minutes au plus, 60 minutes en tout.
Programmes : work/W25-T/w25t.cs (C# 5, compilé par csc), analyse en node (work/W25-T/analyse.js). Toute sortie dans
work/W25-T/.

## Amendement 1 (2026-12-19 10:09:46), avant toute simulation (trouvé en écrivant les déchiffreurs)
- R1-R3 : un carré bifide 6x6 « à lettres doublées » n'est pas déchiffrable (le destinataire ne sait pas de quelle case
  vient une lettre doublée), et un 6x6 à 26 lettres + 10 chiffres sort des chiffres (probabilité qu'une sortie de 97
  évite les 10 cases : de l'ordre de (26/36)^97 ≈ 2e-14) : bifide 6x6 comme dernier étage = IMPOSSIBLE pour K4,
  écarté au même titre que Playfair. Remplacé par la seule forme bifide dont la sortie peut être K4 : bifide 5x5
  (I = J, carré au hasard), périodes 7 (R1), 21 (R2), 5 (R3), SUIVI d'une clé Vigenère std périodique de période 1-3
  au hasard (forme A2 de E66). Aller-retour comparé au clair avec J changé en I.
- R4-R5 (trifide) : le tirage refait en cas de signe dans la sortie refait clair ET clé (conditionnement sur une
  sortie en 26 lettres, comme K4).
- Indices des familles dans le programme : R1..R22 = 0..21 ; F7 (W3-P6) = 22 ; G1 p7 std Beau (E41) = 23.

## Amendement 2 (2026-12-19 10:14:52), après les nuls de la partie 1, avant toute simulation de famille
- Contrôle (c) : le rang d'une famille plantée exige la distribution de chaque famille ; il est donc calculé sur les
  mêmes passes que les familles (comme E41). Ordre tenu : (b) d'abord (familles 22 et 23 seules) ; puis passe des
  familles ; (c) est extrait et écrit dans controles_c.txt (node analyse.js controles) AVANT que le tableau des LR de
  K4 soit produit (node analyse.js).
- Ajout au tableau de la partie 1 (aucune statistique nouvelle, combinaisons des 9 faits déjà déclarés) : conjoint
  fS3 fS6 fPAR.

## Amendement 3 (2026-12-19 10:16:39), après le contrôle (b), avant la passe des familles R1-R22
- Contrôle (b), résultat (controle_b.txt) : F7 REPRODUIT (LR(S) 24,3 [18,5-31,9] contre 27 [24-30]). G1 p7 std Beau :
  produit 2 380 [1 880-3 000] contre 3 900 publié : critère strict (3 900 dans MON intervalle) NON atteint. Diagnostic
  avant de continuer : les marges reproduisent E41 (LR S1 2,79 contre 3,02 ; S2 4,15 contre 4,19 ; JB 175 [170-180]
  contre 180) ; l'écart est tout entier dans LR(JA), que E41 tire d'environ 12 événements (200 000 tirages) sur 28
  (P0, 1e7 tirages) : son propre IC 95 % vaut environ 21 x exp(±0,68) = 11-41, soit 1 900-7 800 pour le produit, qui
  contient le mien. Je juge le code validé (marges et F7) et je le dis comme un écart au critère, pas comme une réussite.
- Nombre de tirages par jeu porté de 200 000 à 1 000 000 pour R1-R22 (au moins 200 000 exigés ; meilleure résolution
  des LR ; coût mesuré : environ 6 s par famille simple). Rien d'autre ne change.

## Amendement 4 (2026-12-19 10:19:16), APRÈS lecture du tableau des familles (diagnostics post hoc, ne changent aucun verdict déclaré)
Le tableau (analyse.txt) donne « ATTEINT » selon la règle déclarée pour R6, R11, R14, R19, R22 et la référence G1 p7.
Diagnostics ajoutés, dits post hoc :
- fA et fB pris seuls ignorent F (IoC plat), que W3-P6 joint toujours à B (son nul rapporte nBF). Je donne aussi
  LR(fA et F) et LR(fB et F) tirés des mêmes histogrammes (aucun tirage nouveau). Le verdict déclaré reste écrit tel quel.
- R14 : je sépare, par deux familles diagnostiques (indices 24 et 25, même code, 1e6 tirages chacune), les tirages à
  b = 0 (clé sans rétroaction : suite linéaire k_i = a·k_(i-1) + e, donc périodique ou progressive, E2/E5) et à b ≠ 0.
- R22 : je sépare largeurs toutes deux <= 8 (E16) et au moins une >= 9 (indices 26 et 27), si LR(fB et F) >= 100.

## Amendement 5 (2026-12-19 10:21:43), diagnostic post hoc sur R14 (après diag_R14.txt : b ≠ 0 garde LR(JB) ≈ 100)
R22 n'est pas séparé : LR(fB et F) = 1,03 (diag_F.txt), le dépassement venait de l'IoC. R14 est séparé selon la
partie testable de E80 P1 : famille 26 = x chiffré (tous décalages ; testable) ; famille 27 = x clair avec L hors de
1-12 et 30-52 (moins de 4 équations : NON testable par E80). 1e6 tirages chacune, même code.
