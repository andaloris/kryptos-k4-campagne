# W24-C plan, écrit AVANT tout calcul sur K4 ou sur les mélanges : 2026-12-19 05:36:00 +0100 (heure machine, commande date)
Lus : consigne_W24-C.txt, K4_BRIEF.md (E59, E62, E70, E74), JOURNAL.md (vague 24), work/W22-B/plan.md (définition D1, g, configurations), work/W18-A/plan.md et w18.cs (E62), work/W21-B/plan.md (PG décalé, E70). Rien n'a tourné ; seul fichier présent dans work/W24-C/ : ce plan.

## Hypothèse et portée (déclarée au journal, vague 24 ; définition de W22-B/plan.md reprise)
Le texte gravé e (97 lettres) diffère du vrai chiffré c par UNE lettre entre les mots connus ; les 24 couples (chiffré, clair) = (e[pos], clair) ne changent pas
(EASTNORTHEAST 21-33, BERLINCLOCK 63-73 du texte gravé, 0-indexé). Indice vrai x : x = pos (pos <= 33), x = pos + delta (pos >= 63).
delta = +1 : lettre omise, vrai chiffré de 98 lettres, g = indice vrai de la lettre manquante, 34..63 (30 valeurs) ; c[z] = e[z] si z < g, inconnue si z = g, e[z-1] si z > g.
delta = -1 : lettre en trop à l'indice gravé g, 34..62 (29 valeurs) ; vrai chiffré de 96 lettres ; c[z] = e[z] si z < g, e[z+1] si z >= g.
delta = 0 : une seule configuration (régression : redonne E62).
Systèmes : ceux de E62 (W18-A) : masque monoalphabétique LIBRE (26!) + DEUX flux énumérés parmi AC (autoclé par le chiffré, lag L 1-96), RK (17 430 fenêtres de 97 lettres
de work/W6-R/textes.txt), GR (221 082 flux Gromark, amorces 2-5 chiffres, 2 règles), PG (clé progressive d*floor(x/q) mod 26, q 2-26, d 1-25) ; masque en premier (P),
en dernier (C) ou entre les deux flux (M) ; 2 tableaux (std, KRYPTOS) ; tous les signes ; positions 0-indexées ; textes K4 + M01-M20 (work/W13-K/textes_nul.txt).
Places (identiques à w18.cs) : (P) mu(P_i) = A(C_i) + s1 x_i + s2 y_i ; (C) C_i = mu(A(P_i) + s1 x_i + s2 y_i) ; (M) mu(A(P_i) + s1 x_i) = A(C_i) + s2 y_i.
AC n'existe qu'en dernier étage : (P) en x ou y, (M) en y seulement ; jamais en (C).

## DÉFINITIONS EXACTES (pour le recomptage)
(1) Indice vrai x = pos si pos <= 33, pos + delta si pos >= 63. Tout ce qui dépend de la position se lit à x : RK_w[x], GR[x], PG[x] = d*floor(x/q) mod 26.
    Aucun flux de position ne dépend de g (donc lots sans autoclé : un seul alignement par delta, g ne joue pas).
(2) Source gravée d'une lecture AC(L) à la position vraie x : z = x - L ; z < 0 : équation retirée ; delta +1 : z < g -> e[z], z = g -> équation RETIRÉE, z > g -> e[z-1] ;
    delta -1 : z < g -> e[z], z >= g -> e[z+1]. Valeur s*A(lettre lue), s = +1 ou -1 ; lag L = 1..96. (convention de W22-B.)
(3) CONFIGURATION d'un flux AC(L) = vecteur des 24 indices gravés lus (-1 = retirée), dédoublonné sur g (DÉDOUBLONNAGE STRUCTUREL sur les indices, pas sur les lettres du texte ;
    identique pour tous les textes) ; représentant = plus petit g de la classe. Pour {AC,AC} : classes jointes (couple de vecteurs distincts quand g varie, pour chaque couple L1 < L2).
    Pour {AC, flux de position} : un flux de position est le même pour tous les g, donc configurations = celles de AC(L) seul.
(4) Catalogues : RK et GR comme W18-A (17 430 ; 221 082), indexés à l'indice vrai (x > 96 : non lu, jamais dans les 24 positions). PG : dédoublonné sur les 24 valeurs aux indices VRAIS
    (q croissant puis d croissant), comme W21-B (600 formes au delta -1, 575 au delta +1 d'après W21-B ; mesurées à nouveau par le tableau sans texte).
(5) Cellule = (flux x, flux y, s1, s2, tableau, configuration). Comptage des vérifications v : positions utilisables - valeurs distinctes du côté départ (P : lettres claires ;
    C : lettres chiffrées (valeurs E) ; M : valeurs f), exactement comme W18-A ; coherent compté une fois par cellule ; testable = v >= 6 ; « testable au sens E62 » = au plus 1
    mélange sur 20 cohérent dans la cellule. Pour {x,y} même famille : paire non ordonnée (P, C) ou ordonnée (M) de flux distincts, comme E62.
(6) Test exact : fonction injective (P : lettre claire -> D ; C : E -> lettre chiffrée ; M : f -> g, partitions identiques) ; rencontre au milieu / jointure de partitions pour les lots
    sans AC ; énumération directe (avec sortie au premier échec) pour les lots avec AC ; mêmes noyaux que w18.cs.
(7) Lecture directe (K4, cellules cohérentes testables) : sur les indices vrais ; au delta non nul les positions gravées 34..62 ne sont pas lues ; fenêtres de 4 lettres fixées dont une au
    moins hors des 24 connues, >= 30 fenêtres ; score = moyenne des log10 de quadgrammes (work/W2-P4/quadgrams.txt) ; g représentatif = plus petit g de la classe.
(8) Essais = nombre de cellules (toutes configurations) x 21 textes x 2 deltas ; donné par le tableau sans texte.

## Lots, dans l'ordre
R0 : régression delta = 0 AVANT tout : mon programme w24.exe redonne E62 (work/W18-A/res/*_resume.txt, K4 + 20 mélanges, jeu de base) sur les lots rejoués :
     comptes de cellules, K4 cohérent, mélanges (min-moy-max), histogrammes de v, par texte. Aussi W21-B/res_d1c_j25 et _j26 (lots sans AC décalés, E70) comme contrôle croisé.
L1 : lots SANS autoclé de E62 (les 27 lots, y compris les 11 à clé progressive, non recomptés après E70) + 2070 fenêtres, delta = +1 et -1 ; deux alignements de plus par lot.
     NB : E70 a déjà passé ces 27 lots (résultat : K4 cohérent nulle part) ; L1 en est un recomptage indépendant, en particulier des 11 lots à clé progressive.
L2 : lots AVEC autoclé par le chiffré, delta = +1 et -1, g énuméré. Ordre : {AC,AC} (= E59 C2 trois termes, P, 4 560 couples ; absent de E62 mais présent dans E59),
     {AC,RK} (P ; = E59 C3 = W18-A L0_P_ACRK), puis {AC,GR} (P), {AC,PG} (P), (M) RK puis AC, GR puis AC, PG puis AC, AC seul (P).
L3 : E59 C3 = {AC,RK} (P) est déjà dans L2 ; le reste de L3 (autres ordres de C3) : NON FAIT sauf temps restant.
Non prévus : jeux à une lettre retirée (24), primers > 5 chiffres, composition exacte de deux autoclés (E59 C2b), trois flux.

## Nombre de systèmes, attendu par hasard
Tableau SANS texte (amendement daté, avant les témoins et avant K4) : par lot et par delta, nombre de cellules, de configurations, de cellules testables (v >= 6).
Attendu par hasard = moyenne mesurée sur les 20 mélanges (E62 : 0 à 2 cellules cohérentes par lot sans AC ; avec autoclé des centaines de milliers de cellules à 0-3 vérifications,
aucune à 6+). Pour K4 : lecture CONTRE les mélanges, pas contre zéro.

## Critères (recopiés de la consigne)
- Test exact ; système testable = 6 vérifications ou plus ; MORT si K4 n'a aucun système cohérent à 6 ou plus.
- ALERTE si K4 a un système cohérent à 6+ là où aucun mélange n'en a à ce niveau, ou si une lecture directe hors mots connus (>= 30 fenêtres) dépasse -5,2 ET le meilleur mélange de 0,3. Ex aequo = pour le mélange.
- NON DISCRIMINANT si K4 n'est cohérent que à v < 6 comme les mélanges ; CURIOSITÉ si K4 > mélanges sans passer ALERTE.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : arrêt de tout, dit en première ligne. Jamais un clair deviné présenté comme solution.
- Rendus par lot : TSV « texte, vérifications, systèmes cohérents » et liste des systèmes cohérents de K4 à 4 vérifications ou plus.

## Méthode et ordre (obligatoire)
1. Ce plan. 2. Code : w24.cs (copie étendue de w18.cs : delta, indices vrais, configurations AC), enc24.js (chiffreur de témoins, écrit à part, n'importe aucun solveur, calcule lui-même
v attendu), compar24.js (comparaison à E62/E70 et vérificateur de témoins). 3. Tableau sans texte. 4. Régression R0. 5. Témoins plantés (>= 3 par lot, delta +1 et -1, g = 34, g = 62/63,
L = 1, L = 96, forme c+p, tableau KRYPTOS, signe -1). 6. K4 + 20 mélanges : d'abord lots sans AC, puis AC. 7. Rejeu des témoins avec le programme final. 8. Fiche results/W24-C.md (< 300 mots).
Calcul : 3 fils au plus, priorité basse (BelowNormal), pas de carte graphique, lots de 15 minutes au plus (mesure d'abord ; sinon découpage par L ou par mélanges, >= 5 mélanges, dit).

## Amendements
(aucun)

### Amendement du 2026-12-19 05:40:11 +0100 (AVANT toute passe sur K4 ou les mélanges ; sans texte)
Fait depuis le plan : w24.cs (copie étendue de work/W18-A/w18.cs ; w24.exe compilé), et le TABLEAU SANS TEXTE : tableau_delta0.txt, tableau_delta1.txt, tableau_delta-1.txt (mode « w24.exe table », aucun test de cohérence ; les textes sont seulement chargés en mémoire).
Systèmes (cellules) par texte, 35 lots (27 sans AC + 7 avec AC + {AC,AC}), par delta : delta 0 : 9,150e11 ; delta +1 : 9,163e11 ; delta -1 : 9,163e11. Lots avec AC (cellules, toutes configurations) :
 {AC,RK} P : 1,3386e7 (delta 0), 6,191e7 (+1), 5,633e7 (-1) ; {AC,GR} P : 1,698e8, 7,853e8, 7,145e8 ; {AC,PG} P : 4,416e5, 2,042e6, 1,939e6 ; (M) RK puis AC = {AC,RK} ; GR puis AC = {AC,GR} ; PG puis AC = {AC,PG} (mêmes nombres) ;
 {AC,AC} P : 36 480, 285 648, 258 240 ; AC seul : 384, 1 776, 1 616. Configurations AC (somme sur les 96 lags) : 96 (delta 0), 444 (+1, max 13 par lag), 404 (-1, max 12 par lag). Catalogue PG : 575 (delta 0), 575 (+1), 600 (-1) (dédoublonné sur les valeurs aux indices vrais).
Testables en (P) (v possible >= 6, sans texte : positions utilisables - lettres claires distinctes) : lots sans AC : toutes les cellules (v = 11) ; avec AC : configurations (L,g) à v >= 6 : 26 de 96 (delta 0), 265 de 444 (+1), 257 de 404 (-1) ; (C) et (M) : v dépend du texte ou du flux, mesuré au passage.
Total essais prévus (toutes cellules, 35 lots) : 3 deltas x 9,16e11 x 21 textes = 5,8e13 (dont 1,9e13 en delta 0 pour la régression si tout est rejoué ; la régression ne rejoue que les lots utiles).
Attendu par hasard : moyenne mesurée sur les 20 mélanges au même lot (référence E62/E70 : 0 à 2 cellules cohérentes par lot sans AC ; avec AC des centaines de milliers de cellules à 0-3 vérifications, 0 à 6+).
Aucun changement de portée ni de critère. Durées de E62 (delta 0, 3 fils) : tous les lots sans AC < 5 s, {AC,GR} 51 s ; avec configurations x4,6 : environ 4 min par delta. Aucun lot ne devrait dépasser 15 min ; mesure faite avant.
Prochaine étape : régression R0 (delta 0, lots rejoués), puis chiffreur de témoins enc24.js (écrit à part) et témoins, puis K4 au delta non nul.

### Amendement du 2026-12-19 05:44:47 +0100 (avant les passes K4 / mélanges aux deltas +1 et -1)
Fait depuis l'amendement précédent, SANS K4 décalé :
- Régression R0 (delta 0, K4 + 20 mélanges, jeu de base) : 34 lots rejoués (27 sans AC + RK/RK 2 070 + AC seul, {AC,RK}, {AC,GR}, {AC,PG}, RK/GR/PG puis AC) : IDENTIQUES à work/W18-A/res/*_resume.txt (compar24.js : cellules, testables, mortes, K4 cohérent, mélanges min-moy-max, histogrammes de v, comptes par texte, lecture directe) ; 0 écart. Sortie : reg0/. {AC,AC} (absent de E62) : identique à E59 C2 mode 0 (work/W17-C/res/c2_resume.txt : 36 480 cellules, 18 636 testables, K4 cohérent 17 565 dont 46 testables, mélanges 17 533-17 568, LOO 29-39,9-48).
- Témoins : enc24.js (chiffreur écrit à part, n'importe pas w24.cs ; calcule lui-même v attendu) : 245 témoins (3 par famille de lot et par delta +1, -1 : g = 34, g = 63 ou 62, g = 48 ; AC : lags 1, 96, 33 ; {AC,AC} : (1,2), (95,96), (21,40) ; 2 tableaux, tous les signes ; PG q=26 d=25 ; amorces GR de 2 à 5 chiffres ; RK : dernière fenêtre ; + 35 au delta 0). Rejoués par w24.exe wit (temoins_t1_stdout.txt) et vérifiés par verif24.js (séparé : v attendu égal, configuration du g représentatif identique au g planté recalculée à part, lecture exacte quand g représentant = g planté) : 245/245. Contrôle négatif : 62 témoins décalés rejoués au delta 0 : 49 sur 62 introuvables (temoins_neg_stdout.txt).
- À rejouer avec le programme FINAL avant la fiche (w24.exe md5 : voir fin de plan).
Ordre des passes K4 + 20 mélanges : delta +1 puis -1 : lots sans AC (run24.sh noac) puis AC ({AC,AC}, AC seul, {AC,RK}, {AC,PG}, RK/PG puis AC, puis {AC,GR} et GR puis AC) par run_k4_24.sh. Aucune portée réduite : tous les lots au delta 0 durent moins d'une minute.
f8e4486b9a5180060727fe72fb872f87 *w24.exe

### Amendement du 2026-12-19 06:05:51 +0100 : fin des passes
Passes K4 + 20 mélanges, deltas +1 puis -1 (run_k4_24.sh, 05:45 - 06:04) : 72 passes (36 lots x 2 deltas) ; aucune portée réduite, aucun lot > 5 min (le plus long : {GR puis AC}, 264 s). Régression : reg0/ ; K4 décalé : res_dp1/ (delta +1), res_dm1/ (delta -1) ; synthèse : synthese24.tsv ; liste des cellules K4 à v >= 4 : k4_v4_liste.tsv (26) ; TSV « texte, vérifications, systèmes cohérents » : res_*/<lot>_tsv.tsv.
Rejeu final des témoins avec w24.exe (md5 identique, f8e4486b...) : temoins_final_stdout.txt, 245/245 (verif24.js). Aucun critère modifié. Rien laissé en marche.
Le lot L2 est fait ; L3 (E59 C3 = {AC,RK}) est inclus dans L2 ; autres ordres de C3 NON FAIT.
