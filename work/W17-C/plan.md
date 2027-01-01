# W17-C plan : masque libre + deux autres étages (suite directe de W14-M / E50)
Écrit le Fri 18/12/2026 20:16:17 (horloge de la machine, commande `date`), AVANT tout calcul sur K4 ou sur les mélanges.
Rien de ce plan n'a encore tourné. Les seuls fichiers présents dans work/W17-C/ sont des COPIES de work/W14-M/ (lib14.js,
cells14.js, enc14.js, verif_noyau.js) ; seule modification : le chargeur de textes lit work/W13-K/textes_nul.txt (K4 puis M01-M20,
colonne 2) au lieu de work/W6-F/melanges.txt (vérifié identique ligne à ligne, 21 textes).
Tout changement ensuite = amendement daté en fin de fichier.

## Hypothèse (déclarée par la session principale)
Trois étages alignés (lettre i du clair en face de la lettre i du chiffré) : un masque monoalphabétique LIBRE (une des 26!
permutations) plus deux autres étages. Tableau standard ou KRYPTOS (A = indice de lettre dans ce tableau, 0-25).
Jeu de base : positions 0-indexées 21-33 EASTNORTHEAST et 63-73 BERLINCLOCK, 24 lettres, 13 lettres claires distinctes.
Flux qui restent DISTINCTS sous un masque libre : Vigenère, Beaufort et Variante se confondent (-mu est un autre masque libre, E50).
Restent distincts : le tableau (std / KRYPTOS, qui change l'indice A), le côté du masque (clair ou chiffré, quand l'ordre le permet),
et pour un flux avec signe (autoclé, texte courant) les signes relatifs entre termes (le signe global est absorbé par le masque).

## Critères (fixés par la session principale, recopiés tels quels)
- Test de cohérence exacte (clé cohérente sur ses cycles, puis masque = fonction injective).
- TESTABLE : au sens de E50 (au plus 1 mélange sur 20 cohérent dans la cellule) ; donne en plus, quand il existe, le nombre de
  vérifications, et signale les cellules à 6 vérifications ou plus.
- MORT pour un lot si K4 n'est cohérent dans aucune cellule testable du jeu de base, ou seulement dans des cellules à 0-2
  vérifications où les mélanges le sont autant.
- ALERTE si K4 est cohérent dans une cellule à 8 vérifications ou plus où aucun des 20 mélanges ne l'est ; ou si une lecture directe
  hors mots connus (au moins 30 fenêtres de 4 lettres dont une au moins n'est pas une lettre connue ; quadgrammes
  work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total)) dépasse -5,2 ET le meilleur mélange de 0,3.
- Un ex aequo avec un mélange compte comme « un mélange fait autant ».
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : alors arrêt de tout, dit en première
  ligne du rapport. Jamais un clair deviné présenté comme solution.
Conventions de lecture reprises de W14-M : cellule TESTABLE = au plus 1 mélange sur 20 y est cohérent ; MORTE = testable et K4
incohérent ; rang de K4 = 1 + nombre de mélanges STRICTEMENT plus cohérents (les égalités favorisent K4) par nombre de cellules
cohérentes. Mélanges = work/W13-K/textes_nul.txt lignes M01-M20 (D recalculé sur le texte mélangé, mêmes fenêtres / mêmes positions).
Vérifications d'un système à masque, deux mesures :
 (i) mesure de E50 (cycles de clé) : v = arêtes - rang du système linéaire des équations, rang pris sur Z13 (noeuds masque touchés +
     rangs de clé ; pour une clé périodique unique c'est exactement arêtes - noeuds + composantes de lib14.js) ; l'injectivité du
     masque s'ajoute SANS être comptée dans v (elle ajoute du pouvoir, mesuré par les mélanges) ;
 (ii) pour les lots où le masque se lit sur un flux D connu (C2, C3, C5) : v = valeurs affectées - lettres claires distinctes
     (égalités imposées) ; plus l'injectivité.

## Lot C1 : masque + DEUX clés périodiques libres, même tableau
Modèle : M(p_i) relié à c_i par k1[i mod p1] + k2[i mod p2] (indices dans le tableau A). Côté clair (a) : mu(P_i) = A(C_i) + k1 + k2
(noeud = lettre claire, w = A(C_i)) ; côté chiffré (b) : mu(C_i) = A(P_i) + k1 + k2 (noeud = lettre chiffrée, w = A(P_i)). Les signes de
k1, k2 sont absorbés (clés libres). Une seule forme par (tableau, côté) : 4 flux.
Couples (p1 < p2, aucune ne divise l'autre, ppcm > 12, p1 + p2 <= 12) : 9 couples
{2,7} {2,9} {3,5} {3,7} {3,8} {4,5} {4,7} {5,6} {5,7} (ppcm 14 18 15 21 24 20 28 30 35). Cellule = (couple, tableau, côté) : 36
cellules par texte et par jeu. Les 9 couples seront dits testables ou non selon la mesure des mélanges, pas à priori.
Solveur exact : jauge k1[0] = 0 ; recherche en profondeur sur k1[1..p1-1] (26 valeurs chacun) ; à chaque profondeur j le noyau
exact de lib14.js (union-find + injectivité) est appelé sur les équations de rang de clé1 <= j avec w' = w + k1[r1], clé 2 libre
(kappa = k2) : un sous-système incohérent élague. Cohérent = une feuille passe. C'est exact (clé 1 énumérée, le reste exact).
Vérifications v = 24 - rang Z13 (colonnes : noeuds masque + p1 + p2 rangs). Essais comptés = appels du noyau.
Jeux : base obligatoire ; les 26 autres jeux de W6-F (24 retirés, 2 décalés) car le lot dure moins d'une minute (à confirmer
par mesure sur les 20 mélanges seulement ; sinon base seule, amendement). 
Lecture directe : si une cellule est cohérente pour K4 ET testable, tenter la lecture (clé fixée seulement si le système la détermine).

## Lot C2 : masque + DEUX autoclés par le chiffré en derniers étages
Modèle demandé : D_i = A(C_i) + s1 A(C_{i-L1}) + s2 A(C_{i-L2}), 1 <= L1 < L2 <= 96, (s1,s2) dans {+1,-1}^2 (4 combinaisons ;
le signe global est absorbé par le masque), 2 tableaux, i >= L2. Test : (lettre claire connue) -> D est une fonction injective sur les
positions connues i >= L2. Cellule = (L1, L2, s1, s2, tableau) : 4 560 x 4 x 2 = 36 480 par texte et par jeu. v = (positions connues
i >= L2) - (lettres claires distinctes parmi elles). Essais : 36 480 x 27 jeux x 21 textes = 20 683 440.
Variante C2b (rapportée à part) : composition EXACTE de deux étages autoclé (chacun a pour clé sa propre sortie) :
 C_i = z_i + s2 C_{i-L2} ; z_i = y_i + s1 z_{i-L1} => y_i = C_i - s2 C_{i-L2} - s1 C_{i-L1} + s1 s2 C_{i-L1-L2}, i >= L1 + L2 (opérateur
 (1 - s1 S^L1)(1 - s2 S^L2), même cellule en échangeant les rôles de L1, L2). Même test, mêmes 36 480 cellules. Le modèle demandé à trois
 termes correspond à C_i = y_i + s1 C_{i-L1} + s2 C_{i-L2} (deux autoclés lues sur le chiffré final) ; les deux sont comptés.

## Lot C3 : masque + autoclé par le chiffré + texte de la sculpture
D_i = A(C_i) + s1 A(C_{i-L}) + s2 A(t_i) pour i >= L, t = une des 17 430 fenêtres distinctes de 97 lettres de work/W6-R/textes.txt
(42 lignes, directes et |rev), L de 1 à 96, 4 combinaisons de signes, 2 tableaux (le même pour t et pour C). Ordre des étages :
M, RK, AC (l'autoclé est le dernier : mu(P) = C_i - s C_{i-L} - s2 t_i). Même test (fonction injective). Cellule = (fenêtre, L, s1, s2,
tableau) : 17 430 x 96 x 4 x 2 = 13 386 240 par texte ; x 21 textes = 281 111 040 essais (jeu de base seul ; > 1 minute).
Non couverts (dits tels) : les ordres M,AC,RK ; RK,M,AC ; etc. (le texte courant s'ajoute alors à deux positions, ou le masque porte sur
P + t) ; seulement l'ordre qui donne la formule demandée.

## Lot C4 : les trois ordres de {M, V, AC} que E50 n'a PAS faits
Notation : AC = autoclé dont la clé est la propre sortie de l'étage, y_i = x_i + s y_{i-L} (i >= L ; pour i < L l'amorce est libre :
les équations d'amorce ne sont pas utilisées). V = clé périodique libre p (V/B/Var confondus par le masque). nu = mu^-1.
- (V, AC, M) : x = P + k ; y_i = x_i + s y_{i-L} ; C = mu(y). Alors y_i = nu(C_i) et, pour i >= L connu :
  A(P_i) = nu(C_i) - s nu(C_{i-L}) - k[i mod p]. Inconnues : nu aux lettres chiffrées distinctes de S = {C_i, C_{i-L}} et k[0..p-1]
  (jauge : décalage de nu). Équations : au plus 24. v = n - rang Z13. Injectivité de nu en plus.
- (AC, V, M) : y = AC(P) ; x = y + k ; C = mu(x). A(P_i) = nu(C_i) - k_i - s (nu(C_{i-L}) - k_{i-L}) = nu(C_i) - s nu(C_{i-L}) - k'_i avec
  k'_i = k_i - s k_{i-L} périodique de période p : le test de (V, AC, M) avec k' LIBRE contient ce cas (nécessaire, non suffisant).
- (AC, M, V) : y = AC(P) ; z = mu(y) ; C = z + k. Alors y_j = nu(C_j - k_j) et A(P_i) = nu(a_i) - s nu(a_{i-L}) avec a_j = C_j - k_{j mod p}
  (indices dans le tableau). Inconnues : nu aux valeurs a distinctes ; clé énumérée (jauge k[0] = 0, 26^(p-1) clés) ; v = n - rang Z13.
Décompte avant test (script c4_struct.js, qui ne lit que l'IDENTITÉ des lettres chiffrées aux positions i et i-L, sans comparer aucune valeur
claire : aucun test de cohérence) : pour chaque ordre, p, L, s : n équations, inconnues, rang Z13, v. RÈGLE : un ordre est lancé
seulement s'il existe une cellule (p, L, s) de K4 avec v >= 6 ; alors le test exact (cohérence puis injectivité de nu) est fait sur les
cellules à v >= 6 de K4 ET les mêmes cellules pour les 20 mélanges ; sinon l'ordre est « NON TESTABLE » avec le décompte (maximum de v,
nombre de cellules à v >= 1, 3, 6). Ce décompte sera exécuté après l'écriture de ce plan ; il lit K4 (structure seule).
Portée du décompte : (V,AC,M) et (AC,V,M) : p 1-12, L 1-96, 2 signes ; (AC,M,V) : p 1-3 (26^(p-1) <= 676 clés), L 1-96, 2 signes.
Pour p >= 4 l'ordre (AC,M,V) n'est pas décompté (hors portée, dit tel).

## Lot C5 (seulement si le temps le permet) : masque + deux fenêtres du texte de la sculpture
D_i = A(C_i) + s1 A(t1_i) + s2 A(t2_i), fenêtres t1 != t2 prises parmi les fenêtres distinctes de 97 lettres des clairs et chiffrés de
K1, K2, K3 pris SEULS (ids pt:K1.., pt:K2eng, pt:K2cor, pt:K3, ct:K1, ct:K2, ct:K3, directs et |rev ; pas les concaténations K123),
paires non ordonnées, 4 signes, 2 tableaux, jeu de base. Test : fonction injective. Si non fait : « non fait ».

## Témoins plantés (avant K4)
Chiffreur séparé enc17.js (n'importe rien du solveur ; indices par T.indexOf ; autre code que lib14/cells14). Clairs work/W4-G/clairs.txt
(cribs aux bonnes positions). Au moins 3 témoins par lot lancé, dont au moins 2 TESTABLES (testabilité mesurée sur les 20 mélanges
seulement, jamais sur K4), paramètres au bord de la portée (grand p1+p2 ; L2 grand ; etc.). « Retrouvé » = cellule cohérente ET masque /
clair relus exacts sur les lettres fixées (ou, pour C1, mask et clés du témoin satisfaisant le système trouvé). Rejeu avec le programme
FINAL avant la fiche. Noyau C1 vérifié contre une énumération naïve de toutes les clés sur de petits cas (verif_naif17.js), C2/C3 contre
une vérification directe par dictionnaire.
## Régression
(1) c1 réduit à p1 = 1 sur le flux X = C doit redonner E20 (M1, p 1-5) : K4 incohérent ; cellule par cellule identique à regText de W14-M,
pour K4 et les 20 mélanges, 27 jeux. (2) c1 avec p1 = 1 sur X = D_L (autoclé en dernier) doit redonner chaque cellule de E50 lot 1
(res/lot1_B.tsv et lot1_k4_coherentes_B.tsv de W14-M : 27 cellules cohérentes de K4 sur le jeu de base) : comparaison de TOUTES les
9 216 cellules x 21 textes. (3) C2 réduit à une seule autoclé retrouve « masque + autoclé par le chiffré » de E20.
## Calcul
3 fils au plus, priorité basse, pas de GPU, durées mesurées sur les mélanges seulement avant tout lancement sur K4 ; tout lot > 15 min :
portée réduite par amendement daté. Avancement dans avancement_<nom>.txt.
## Amendements
(aucun à l'écriture)

### Amendement 18/12/2026 20:27 (avant tout test de coherence sur K4 ; ce qui a tourne depuis l'ecriture du plan)
- Tourne depuis le plan, SANS test de coherence sur K4 : verif_naif17.js (noyau C1 vs enumeration naive, 1 500 cas, 0 desaccord) ; regression17.js
  (c1 reduit a p1 = 1 : X = C identique a cells14.regText, 27 216 cellules, 0 ecart ; X = D_L identique a cells14.lot1Text, 5 225 472
  cellules, 0 ecart ; K4 coherent dans 5 010 cellules du jeu de base, les memes que lot1_k4_coherentes_B.tsv, dont les 27 testables de E50) ;
  temoins17.js (C1 7/7, C2 7/7, C3 5/5 ; testabilite mesuree sur M01-M20 seulement) ; verif_lin17.js (moteur lineaire C4 vs enumeration
  brute, 1 500 cas, 0 desaccord) ; temoins_c4.js (O1 4/4, O2 3/3, O3 4/4 ; 9 testables) ; c4_struct.js (decompte structurel, lit K4 et les 20
  melanges mais ne teste aucune coherence).
- Decompte C4 (res/c4_struct.txt, regle du plan appliquee) : K4 a des cellules a v >= 6 : O1/O2 31 cellules (p,L,s) sur 2 304 (melanges 0 a 62), v max 8 ;
  O3 13 161 systemes (p<=3, cles enumerees) sur 269 952, v max 13 (melanges 11 739 a 27 490). Les DEUX ordres sont donc lances.
- Conventions C4 : cellule O1 = (p 1-12, L 1-96, s, tableau) ; O3 = (p 1-3, L, s, tableau), coherente si UNE des 26^(p-1) cles donne un systeme
  coherent ; les cellules O3 sont aussi comptees sur la seule sous-famille des systemes a v >= 6 (« O3 v>=6 »). Moteur : lin26.decide (CRT GF(13) x GF(2),
  injectivite exacte par enumeration des solutions mod 13 et equations de parite) ; budget 13^d13 <= 400 000 ; au-dela : coherence lineaire seule,
  comptee coherente et signalee « non resolue ». O2 = test necessaire (k' libre) fait avec O1, rapporte avec O1. Jeu de base seulement pour C4
  (les 24 jeux a une lettre retiree et les deux decales : C4 > 1 minute pour O3).
- Alerte lecture directe : non applicable a C4 (le clair n'est pas fixe) sauf cellule candidate ; a C1 (cle non determinee) idem ; pour C2, C3, C5 la lecture
  directe du clair partiel par le masque est implementee (c23lib.js) et appliquee aux cellules ou K4 est coherent et testable.

### Amendement 18/12/2026 20:32 : budget d'enumeration de l'ordre O3
Premier lancement de c4run.js (budget 13^d13 <= 400 000 pour O1 et O3) arrete a la main apres 3 minutes AVANT toute ecriture de resultat
(0 fichier res/c4_text_*.json ; aucun resultat K4 vu) : l'enumeration des cles O3 de L 30-50 coutait ~3 s par cellule (estimation 35 min). Nouveau budget pour
O3 seulement : 13^d13 <= 2 500 (d13 <= 3) ; au-dela, coherence lineaire seule, comptee coherente et signalee « non resolue » (necessaire,
non suffisant). O1 inchange (400 000). Les temoins C4 seront rejoues avec ce programme final.

### Amendement 18/12/2026 20:44 (fin des calculs ; aucun resultat n'a modifie un critere)
- Lancements faits dans cet ordre apres le plan : verifications / temoins / regressions (voir amendement precedent), decompte C4, C4 (O1, O3), C1, C2, C3 (bench sur melanges seuls : 0,1 s pour 40 fenetres,
  puis run 3 fils, 20 tranches, < 1 min), C5 (non demande dans l'obligatoire, fait car 17,1 M cellules en 1 min ; 2 070 fenetres, 2 141 415 paires).
- Ajout d'une statistique d'equite « rang leave-one-out » (pour un melange t, la cellule est testable si au plus 1 des 19 AUTRES melanges y est coherent) parce que
  le rang « dans les cellules testables » du plan est biaise en faveur de K4 (les melanges sont comptes seulement dans des cellules ou eux-memes sont les seuls coherents).
  Ajoutee a c2run.js APRES un premier passage de c2run.js sur K4 (les comptes n'ont pas change), presente des le debut dans c3run.js et c5run.js.
  Elle ne change aucun critere TESTABLE / MORT / ALERTE.
- Regression 3 ajoutee (reg_c2_17.js) : test de fonction injective a une seule autocle == W14-M p=1 cote clair, 8 064 cellules, 0 ecart.
- Temoins rejoues avec les programmes FINAUX : rejeu/ (temoins17 19/19, temoins_c4 11/11, temoins_c5 4/4, regression17, verif_lin17, verif_naif17, reg_c2_17).
