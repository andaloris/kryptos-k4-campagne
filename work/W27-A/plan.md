# W27-A plan : masque libre + clé périodique libre + autoclé par le chiffré, sous lettre perdue ou ajoutée (g énuméré), puis fermeture par lecture
Écrit le 2026-12-19 à 12:12 +0100 (commande `date` : voir la ligne « Horloge » en fin de section 0), AVANT tout calcul sur K4 ou sur les mélanges.
Lus : consigne_W27-A.txt, K4_BRIEF.md (E50, E59, E70, E73, E74, E79, E84), JOURNAL.md (déclaration vague 27), work/W26-C/carte_v3.md (T1, T3, T4, a1, a2),
work/W14-M/plan.md + cells14.js + lib14.js, work/W17-C/plan.md + c4cells.js + lin26.js + c4run.js + c23lib.js, work/W22-C/plan.md + resout.js + chiffreur.js,
work/W24-C/plan.md (définition de g et dédoublonnage), work/W14-M/res/lot1_B.tsv, work/W17-C/res/c4_resume.txt.
Rien n'a tourné. Seuls fichiers présents dans work/W27-A/ avant ce plan : des COPIES non modifiées de lib14.js, cells14.js (W14-M), lin26.js, c4cells.js (W17-C).
Tout changement ensuite = amendement daté AJOUTÉ en fin de fichier, avant le calcul qu'il concerne.
Horloge : plan écrit à 12:10 (début de rédaction) ; l'heure exacte de la dernière modification du fichier est celle du système de fichiers.

## 0. Hypothèse et portée
Lettre i du clair en face de la lettre i du chiffré. Trois étages : masque monoalphabétique LIBRE (26!), clé périodique LIBRE de période p (1 à 12), autoclé par
le chiffré de décalage L (1 à 96) ; tableau std (ABC..Z) ou KRYPTOS (KRYPTOSABCDEFGHIJLMNQUVWXZ), A(x) = rang dans le tableau ; deux signes de l'autoclé ;
masque côté clair ou côté chiffré. Une lettre du chiffré est PERDUE (delta = +1, omise dans la gravure) ou AJOUTÉE (delta = -1, en trop) entre les mots connus.
Mots connus (positions gravées, 0-indexées) : EASTNORTHEAST 21-33, BERLINCLOCK 63-73 ; 24 couples (e[pos], clair). Jeu de base seul (pas de jeux à lettre retirée).
Lots : LOT A = E50 lot 1 (9 216 cellules (p, L, tableau, signe, côté) par configuration) ; LOT B = E59 C4 (O1 (V,AC,M) et O2 (AC,V,M, test nécessaire, p 1-12) : 4 608 cellules ;
O3 (AC,M,V), p 1-3, clés énumérées : 1 152 cellules, par configuration). Textes : K4 + M01-M20 (work/W13-K/textes_nul.txt ; vérifié identique à work/W6-F/melanges.txt par le programme).
Deux deltas (+1, -1) + delta 0 pour la régression. Pas de G, pas de flux autre que l'autoclé.

## 1. DÉFINITIONS EXACTES (pour le recomptage)
(1) Indice vrai x d'une position gravée pos : x = pos si pos <= 33 ; x = pos + delta si pos >= 63 (delta 0, +1, -1).
    La clé périodique se lit à l'indice vrai : rang = x mod p.
(2) g : delta +1 = indice VRAI de la lettre omise, g = 34..63 (30 valeurs) ; delta -1 = indice GRAVÉ de la lettre en trop, g = 34..62 (29 valeurs). Delta 0 : une seule configuration.
(3) Source de l'autoclé : à la position gravée pos (indice vrai x) la lecture est le chiffré VRAI à l'indice vrai z = x - L. z < 0 : équation retirée.
    Indice gravé lu : delta +1 : z < g -> e[z] ; z = g -> équation RETIRÉE ; z > g -> e[z-1].  delta -1 : z < g -> e[z] ; z >= g -> e[z+1].  delta 0 : e[z].
    La lettre de la position elle-même est e[pos] (le chiffré vrai en x est e[pos]).
(4) CONFIGURATION d'une lecture (delta, L) = vecteur des 24 indices gravés lus (-1 = retirée) ; les valeurs de g qui donnent le même vecteur forment UNE classe
    (dédoublonnage STRUCTUREL sur les indices, identique pour tous les textes) ; représentant = plus petit g de la classe. Résultat attendu (contrôle contre W24-C) :
    96 classes (delta 0), 444 (delta +1, max 13 par L), 404 (delta -1, max 12 par L).
(5) LOT A, cellule = (classe (L, g), p, tableau A, signe sg, côté) : flux X_e = md(A(e[pos]) - A(e[src])) si sg = '-' ; md(A(e[pos]) + A(e[src])) si sg = '+' (src = indice gravé de (3),
    équation retirée si src = -1). Côté clair (a) : noeud = lettre claire (0-25), poids w = X ; côté chiffré (b) : noeud = X, w = A(clair). Relation noeud_masque - kappa_rang = w (mod 26),
    rang = x mod p. Test exact de work/W14-M/lib14.js (union-find à potentiel, cycles bouclent, puis masque injectif avec retour arrière sur les décalages de composantes).
    Vérifications v = arêtes - noeuds + composantes (nombre de cycles contrôlés ; l'injectivité n'est PAS comptée). Ordres couverts : (M,V,AC) et (M,AC,V) [test nécessaire] par le côté (a) ;
    (V,M,AC) par le côté (b). Sous le décalage, (M,AC,V) reste couvert : k(x) - k(x-L) ne dépend que de x mod p.
(6) LOT B, mêmes classes (L, g) ; O1/O2 : A(P_i) = nu(C_i) - s nu(C_src) - k[x mod p], s = +1 ou -1, nu injectif sur les lettres chiffrées touchées, v = n - rang Z13 (n = équations non retirées) ;
    O3 : a_j = A(C_j) - k[j_vrai mod p], A(P_i) = nu(a_i) - s nu(a_src), la clé de la SOURCE se lit à l'indice vrai z = x - L (et non plus à (i - L + dl) : correction du codage ancien), k[0] = 0,
    26^(p-1) clés énumérées, cellule cohérente si une clé donne un système cohérent (comme work/W17-C/c4cells.js, mêmes budgets : 13^d13 <= 400 000 pour O1, <= 2 500 pour O3 ;
    au-delà : cohérence linéaire seule, comptée cohérente et signalée « non résolu »).
(7) Cohérent = test exact passé. Testable (consigne) = 6 vérifications ou plus. « Testable au sens E50/E59 » = au plus 1 mélange sur 20 cohérent dans la même cellule (même classe) : utilisé
    SEULEMENT pour choisir les cellules de la partie 2 et pour la régression.
(8) Essais = nombre de cellules (toutes classes) x 21 textes x 2 deltas.

## 2. Tableau sans texte, nombres attendus
Le tableau sans texte (nombre de classes, de cellules, de cellules testables à v structurel >= 6, attendu par hasard) sera écrit par amendement daté AVANT tout test de cohérence.
Attendu par hasard sur K4 à 6 vérifications ou plus : somme sur les cellules du côté (a) de 26^(-v_structurel) (v structurel = arêtes - noeuds - rangs + composantes, ne dépend d'aucun texte) ;
pour le côté (b) une borne supérieure (v <= arêtes - rangs touchés) ; puis mesure : moyenne des 20 mélanges.

## 3. Critères (consigne, recopiés)
Test exact ; testable = 6 vérifications ou plus ; MORT si K4 n'a rien de cohérent à 6 ou plus ET rien en dessous ; NON DISCRIMINANT si K4 n'est cohérent qu'en dessous de 6 comme les mélanges
(on ne dit pas « mort ») ; ALERTE si K4 a un système à 6 ou plus là où aucun mélange n'en a à ce niveau (un ex aequo compte pour le mélange) — précisé : soit v* le v maximal des systèmes
cohérents de K4 ; si v* >= 6 et qu'aucun mélange n'a de système cohérent à v >= v*, ALERTE ; sinon NON DISCRIMINANT ou CURIOSITÉ si K4 > mélanges sans ALERTE — ou si une lecture directe hors mots
connus (>= 30 fenêtres de 4 lettres ; anglais vers -4,2, hasard vers -8,3) dépasse -5,2 ET le meilleur mélange de 0,3.
CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : arrêt de tout, première ligne du rapport. Jamais un clair deviné présenté comme solution.
Rendus par lot : TSV « texte, vérifications, cohérents » (par delta) et liste des systèmes cohérents de K4 à 4 vérifications ou plus.

## 4. Ordre de travail (obligatoire)
1. Ce plan. 2. Tableau sans texte (amendement). 3. Code : lib27.js (classes, noyau lot A), lot1_27.js, c4_27.js ; chiffreur séparé enc27.js (n'importe aucun solveur) ; vérificateur séparé verif27.js.
4. Régression delta 0 contre work/W14-M/res/lot1_B.tsv, lot1_k4_coherentes_B.tsv et work/W17-C/res/c4_resume.txt, c4_cellules_K4.tsv. (La régression lit K4 et les mélanges au delta 0 : elle est faite APRÈS les témoins pour ce qui concerne le décompte de cohérence sur les textes réels ; les témoins d'abord.)
5. Témoins plantés (>= 3 par lot et par variante : delta +1 et -1, g = 34, g = 62 ou 63, un g qui fait tomber une lecture sur la lettre omise, un g ENTRE les sources lues par le second mot connu,
   L = 1 et L grand, p = 1 et p = 12, tableau KRYPTOS, signe -1, formes (M,V,AC), (V,M,AC), (M,AC,V), O1, O2, O3). 6. K4 + 20 mélanges, delta +1 puis -1 : lot A puis lot B.
7. Partie 2 (lecture, section 5). 8. Rejeu des témoins avec les programmes FINAUX avant la fiche. 9. Fiche results/W27-A.md (< 300 mots, wc -w).
Calcul : 3 fils au plus, priorité basse, pas de carte graphique, lots de 15 minutes au plus (mesure d'abord sur un témoin ; sinon découpe par textes avec reprise), aucun processus laissé en marche, aucun fichier > 200 Mo.

## 5. PARTIE 2 : fermeture par lecture (méthode de E73 : work/W22-C/resout.js), cellules concernées
Cellules : E50 lot 1 (27 : work/W14-M/res/lot1_k4_coherentes_B.tsv, lignes à <= 1 mélange cohérent), E59 C2 (63 : work/W17-C/res/c2_k4_testables.tsv), E59 C4 (2 : c4_cellules_K4.tsv),
puis les cellules cohérentes de K4 de la partie 1 qui sont « testables au sens E50/E59 » (<= 1 mélange sur 20 cohérent dans la même classe), si leur nombre le permet (sinon priorité aux v les plus grands, le reste dit « non fait », coût mesuré).
Pour chaque cellule : (i) ce que les 24 lettres fixent (équations n, v, composantes, combinaisons de décalages, noeuds libres du masque, rangs libres de la clé) ; (ii) lecture : recuit simulé sur tout ce qu'elles laissent libre,
24 lettres justes à chaque pas (vérifié), note = moyenne log10 des quadgrammes (work/W2-P4/quadgrams.txt, plancher log10(0,01/total)) sur les fenêtres de 4 lettres entièrement hors mots connus, lisibles
(source de l'autoclé définie) et, aux deltas non nuls, dans la zone 0-33 / 63-96 (34-62 non notées) ; BUDGET 200 000 pas (10 départs x 20 000), température T(it) = 0,6 x (0,01/0,6)^(it/20000), acceptation exp(delta_somme/(10 T)) ;
graine d'une cellule = (graine x 1000003 + numéro x 7919) mod 2^32 ; graines : témoins 2701, fausses 2702, K4 2703. Même budget partout.
(iii) Étalonnage PAR CELLULE (avant K4) : 3 TÉMOINS plantés dans la même cellule (chiffreur séparé enc27.js, clairs anglais de work/W4-G/clairs.txt aux bonnes positions, masque et clé au hasard, tableau/signe/côté/p/L de la cellule) ;
jusqu'à 6 cellules FAUSSES appariées = cellules cohérentes des mélanges de même côté et de même p, de L (ou L2 pour C2, même mode) le plus proche, tirées au hasard à égalité (tirage tirage27.js, graine 2702) ;
la même cellule sur les mélanges, quand elle y est cohérente, en fait partie d'office.
(iv) Verdict par cellule : T = plus basse note des témoins ; F = plus haute note des fausses ; S = note de K4. Si T - F >= 0,3 (le calcul a du pouvoir) : S >= T -> LISIBLE (ALERTE à examiner), sinon ILLISIBLE.
Si T - F < 0,3 : INDÉCIDABLE (le calcul ne sépare pas un vrai système de ses fausses ; si en plus S > F + 0,3, l'indécidable est signalé « K4 au-dessus des fausses »).
Aussi ALERTE (consigne) : >= 30 fenêtres, S > -5,2 et S > F + 0,3 (F = meilleur des mélanges/fausses). Nombre de fenêtres et de noeuds libres rendus pour chaque cellule.
E59 C4 (2 cellules) : même principe avec un moteur à pénalité (les équations ne sont plus un graphe) : amendement daté avant calcul.

## Amendements

### Amendement 1 (2026-12-19 12:12 +0100, `date` ; AVANT tout test de cohérence et toute lecture de texte) : tableau sans texte ; précisions
- Heure exacte du plan : fichier écrit à 12:10:45 (horloge de la machine) ; l'entête dit « 12:12 » par erreur de frappe : l'heure réelle est 12:10:45.
- Tableau sans texte (table27.js, res/tableau_sans_texte.txt, aucun texte lu, aucun test) : classes (L,g) = 96 (delta 0), 444 (+1, max 13 par L), 404 (-1, max 12 par L) : IDENTIQUES à work/W24-C.
  Lot A (cellules par texte) : 9 216 (delta 0), 42 624 (+1), 38 784 (-1). Lot B : O1/O2 4 608, 21 312, 19 392 ; O3 1 152, 5 328, 4 848.
  Testables structurels du lot A côté clair (v >= 6, exact) : 564, 5 084, 5 448 ; attendu par hasard sur K4 (somme 26^-v) : 3,5e-7, 3,6e-6, 3,5e-6 (aucune cellule cohérente à 6+ attendue du hasard, côté clair).
  Côté chiffré (borne) : 2 144, 16 996, 15 888 ; lot B bornes O1/O2 : 2 144, 16 996, 15 888 ; O3 : 804, 4 992, 4 488 ; le v réel est mesuré au passage (attendu par hasard = moyenne des 20 mélanges).
  Essais prévus : lot A (9 216 + 42 624 + 38 784) x 21 textes = 1,9e6 ; lot B : (4 608 + 21 312 + 19 392) O1 + (1 152 + 5 328 + 4 848) O3 (x 26^(p-1) clés), x 21 textes.
- Ordre des étapes précisé : après le code, (1) témoins plantés (testabilité mesurée sur les 20 mélanges seulement), (2) régression delta 0 contre les fichiers cités (lit K4 et les mélanges au delta 0, déjà
  publiés), (3) K4 + mélanges aux deltas +1 et -1. Aucun résultat K4 aux deltas non nuls avant (1) et (2).

### Amendement 2 (2026-12-19 12:27 +0100, `date` ; AVANT toute lecture (recuit) de K4 ou des mélanges de la partie 2) : ce qui a tourné, précisions de la partie 2
Fait depuis l'amendement 1, dans cet ordre (horloge machine) :
- 12:15 témoins plantés lots A et B (temoins27.js ; chiffreur enc27.js séparé, vérificateur verif27.js séparé) : 42/42 retrouvés (18 lot A + 24 lot B, deltas +1, -1 et 0 ; bords g = 34, 62/63, g sur la lettre omise, g entre
  les sources du 2e mot, L = 1 et 96, p = 1 et 12, KRYPTOS, signe -, ordres M,V,AC / V,M,AC / M,AC,V / O1 / O2 / O3) ; 23 testables (<= 1 mélange cohérent). Un défaut du vérificateur (clé O3 non normalisée) corrigé avant tout K4 décalé.
  Rejoués à 12:20 après l'ajout d'étages à enc27.js (AC1, AC2, AC3 pour C2) : 42/42.
- 12:16 régression lot A delta 0 : lot1_B.tsv et lot1_k4_coherentes_B.tsv de W14-M reproduits À L'IDENTIQUE (diff vide) ; régression lot B delta 0 (12:16-12:20) : c4_resume.txt de W17-C reproduit identique (tableaux O1, O3, 43 052 non résolus) et
  cellules K4 identiques (O1 p3 L24 v0 ; O3 p1 L71 v1). compare_old.js : l'ancien calcul (jeux 25-26) = le nouveau pour 51 valeurs de L sur 96 (classes dont le vecteur de sources est pos - L) ; 0 écart sur 102 816 cellules comparées par delta ;
  il ne couvre pas 393 classes sur 444 (delta +1) et 353 sur 404 (delta -1).
- 12:16 lot A aux deltas +1 et -1 (K4 + 20 mélanges) : v maximal de K4 = 2, aucune cellule à 6 vérifications ou plus, ni K4 ni mélanges ; K4 cohérent et <= 1 mélange cohérent : 208 cellules (+1), 128 (-1) -> entrées de la partie 2.
- 12:20 lot B delta +1 lancé (O1) puis arrêté et relancé en tranches de textes (une tranche > 15 min aurait été dépassée : 2,5 min par texte et par fil, soit 17 min pour 21 textes) : run_c4_all.sh, journal res/run_c4_slices.log.
Précisions de la partie 2 (aucun critère changé) :
(a) Lecture des cellules du lot A et de C2 par lis27.js (lecteur écrit sur tableaux de flux, port de resout.js) ; cellules par cells27.js. Sous delta non nul, la lecture d'une position n'est retenue que si sa source est la MÊME pour toutes
    les valeurs de g de la classe (la lecture vaut alors pour tout g de la classe) ; zone jugée 0-33 et 63-96. Contrôle d'entrée : chaque cellule de K4 de la liste doit être cohérente pour le lecteur avec le même v que le solveur
    (nombre d'écarts rendu dans res/p2_resume.txt).
(b) Témoins : 3 par cellule (clairs de work/W4-G/clairs.txt indices (n°+r) mod 5, h au hasard 34-62, g au hasard dans la classe) ; ordre M,V,AC (côté clair) ou V,M,AC (côté chiffré) ; C2 : M,AC3 (mode 0, trois termes) ou M,AC1,AC2 (mode 1, composition exacte).
(c) Fausses : jusqu'à 6, parmi les cellules cohérentes des 20 mélanges, ordre de préférence : la même cellule, puis |L' - L| (|L2' - L2| <= 4 pour C2, même mode) le plus petit, au hasard à égalité, une par (texte, L, tableau, signe).
(d) Cellules : 27 (E50 lot 1) + 63 (E59 C2) + 208 (delta +1) + 128 (delta -1) = 426 pour le lot A et C2 ; E59 C4 (2 cellules au delta 0, et celles du lot B aux deltas +-1 une fois calculées) par lis_c4.js
    (recuit à pénalité : objectif = somme des log10 quadgrammes - 15 x lettres connues fausses ; coups : échange de deux valeurs de nu, réparation dirigée d'une équation, changement d'une lettre de clé ; budget 200 000 pas ;
    seuls les états à 0 lettre connue fausse sont retenus ; mêmes témoins/fausses/verdicts). Les témoins et fausses C4 : enc27.js (V,AC,M ; AC,M,V) et cellules cohérentes des mélanges du même ordre et du même p, de L le plus proche.
(e) Un lot de partie 2 ne dépasse pas 15 minutes : tranches de cellules avec reprise (part2.js run w nw), 3 fils au plus au total (jamais en même temps que les tranches du lot B).

(Correction d heure : l amendement 2 a ete ecrit a 12:25 (commande date : 12:25:16) ; l entete dit 12:27 par erreur de frappe. Aucune lecture de K4 en partie 2 n avait eu lieu a cette heure.)

### Amendement 3 (2026-12-19 13:25 +0100, `date` ; AVANT toute lecture (recuit) de K4 ou des mélanges en partie 2 ; lot B terminé)
- Lot B (E59 C4) aux deltas +1 et -1 : fait en tranches de textes (run_c4_all.sh ; journal res/run_c4_slices.log : 12:24-12:49 delta +1, 12:49-13:13 delta -1 ; chaque tranche 5,6 à 6,6 min, 3 fils, priorité basse).
  Résultat du critère v : K4 v maximal 1 (O1) et 2 (O3), mélanges jusqu'à 2 (O1) et 4 (O3) ; aucune cellule à 6 vérifications ou plus pour K4 comme pour les mélanges ; K4 cohérent et <= 1 mélange cohérent :
  22 cellules O1 et 40 O3 (delta +1), 13 O1 et 20 O3 (delta -1), 1 O1 et 1 O3 (delta 0) = 97 cellules C4 pour la partie 2 (res/p2c4_cells.tsv).
- CORRECTION du lecteur C4 avant tout K4 : le premier lecteur C4 (recuit à pénalité sur nu libre, lis_c4.js version 1) n'a pas retrouvé un témoin O1 (équations non satisfaites : 0 état à 0 lettre fausse) ; il est REMPLACÉ
  par un recuit dans l'espace EXACT des solutions (équations réduites mod 13 et mod 2, paramètres libres = inconnues non pivots, injectivité de nu pénalisée de 12 par collision, états à 0 collision seuls retenus ;
  pour O3 la clé est tirée parmi les clés qui rendent le système linéairement cohérent). Version 2 : témoins O1 52/52 et 35/35 lettres justes ; O3 p1 L71 et O3 p2 L30 delta +1 : lettres justes non retrouvées (cellules sous-déterminées :
  3 et 14 équations) -> le calcul n'y a pas de pouvoir, ce que l'étalonnage par cellule (T - F < 0,3) doit dire INDÉCIDABLE. Même budget et mêmes règles que le lot A.
- Ordre de la partie 2 : (1) témoins et fausses de toutes les cellules (rôles temoin et fausse de part2.js / part2_c4.js), (2) seulement ensuite K4 (rôle K4), (3) verdicts. Lots de 15 minutes au plus : tranches par fil.

(Correction d heure : l amendement 3 a ete ecrit a 13:15 (commande date : 13:15:13) ; l entete dit 13:25 par erreur. Les temoins de la partie 2 ont demarre a 13:15:51 ; aucune lecture de K4 en partie 2 avant la fin des temoins et des fausses.)

### Amendement 4 (2026-12-19 13:35) : empreintes md5 des programmes FINAUX (res/md5_programmes.txt) ; témoins relancés 13:35 avec ces programmes : 42/42 trouvés, 23 testables. Lot B C4 : partie 2 lue seulement après témoins et fausses (13:22-13:33), K4 à 13:33-13:34. Verdict partie 2 : res/p2_verdict.tsv, res/p2c4_verdict.tsv.
