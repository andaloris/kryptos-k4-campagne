# W22-C plan : fermeture des cellules « cohérentes mais non départagées »
Écrit le 2026-12-19 à 03:52 +0100 (commande `date` : 2026-12-19 03:51:35 +0100), AVANT toute recherche sur une cellule de K4.
Fait avant ce plan (rien sur K4) : lecture consigne, brief (E50, E66-E70), journal vague 22, verif_mv.js, plan W21-B ;
listage des cellules cohérentes des 20 mélanges avec work/W21-V/verif_mv.js (lecture seule, sorties dans fausses/) ;
écriture de resout.js, chiffreur.js, note_clair.js, evalue_temoins.js ; témoins F1 (36) chiffrés et résolus : 34/36
retrouvés à 2 lettres près, les 2 autres à 3 et 4 lettres près (temoins/bilan_temoins.txt). Un bogue (indices du tableau
KRYPTOS lus comme lettres standard dans la note) a été trouvé sur le premier témoin et corrigé avant ces résultats.

## Famille F1 (216 cellules) : masque libre + clé périodique libre (p 6-7) + flux connu (E70, E50 lot 2)
Définitions : celles de verif_mv.js (types a-d, signe, indice x = i ou i + delta pour i >= 63, rang x mod p).
Méthode (resout.js) : pour une cellule, graphe des 24 relations m[noeud] - k[r] = w ; composantes (potentiels mod 26) ;
contrôle d'entrée = cycles bouclent + masque injectif pour au moins une combinaison de décalages des composantes
(composante 0 fixée : symétrie globale). Toutes les combinaisons injectives sont énumérées exactement. Ce qui reste libre :
la combinaison (si plusieurs composantes) et les valeurs du masque sur les noeuds non touchés par les mots connus
(8 à 12 en pratique) ; la clé est entièrement fixée par la combinaison (tous les rangs sont touchés pour p <= 13).
Recuit simulé sur (combinaison, permutation des valeurs libres) ; les 24 lettres connues sont justes par construction
(vérifié à chaque amélioration).
NOTE (définition exacte) : moyenne de log10(compte/total) des quadgrammes de work/W2-P4/quadgrams.txt (plancher
log10(0,01/total)) sur les fenêtres de 4 positions consécutives entièrement hors 21-33 et 63-73 (0-indexé) ET dans la zone
jugée : delta 0 : 0-96 (64 fenêtres) ; delta +1 / -1 : 0-33 et 63-96 seulement (37 fenêtres ; 34-62 rendus sous les
deux lectures, non notés). Pour RK delta +1, l'indice 97 sort parfois de la source : position non lue, fenêtre sautée.
BUDGET (identique pour témoins, fausses et K4) : 200 000 évaluations de la note par cellule = 10 départs x 20 000 pas ;
pas = échange de deux valeurs libres (92 %) ou changement de combinaison (8 %, si plusieurs) ; température
T(it) = 0,6 x (0,01/0,6)^(it/20000), acceptation exp(Δsomme / (10 T)) ; graine de cellule = (graine x 1000003 + ligne x 7919)
mod 2^32 ; graines : témoins 101, fausses 202, K4 303. Mesuré : environ 1 s par cellule.
Programmes : node work/W22-C/resout.js <cellules> <GR|RK> <delta> <textes> 200000 <graine> <sortie.tsv>.

## Étalonnage (avant K4)
(a) Témoins vrais : chiffreur.js (séparé), graine 22031 : types b et d (les seuls des cellules de K4) x delta 0, +1, -1 x
(4 Gromark + 2 fenêtres), p 6 et 7, tableau et signe au hasard ; 36 témoins, recherche sur la vraie cellule. Résultat
déjà obtenu (ci-dessus) : zone des témoins vrais = notes -3,88 à -4,25. Rejoués avec le programme final avant la fiche.
(b) Cellules fausses : cellules cohérentes des mélanges M01-M20 (verif_mv.js en mode liste), restreintes aux types et
périodes présents dans la liste de K4 du même groupe (GR0 : b ; GR+1 : b,d ; GR-1 : d ; RK0 : b ; RK+1 : b ; RK-1 : b,d ;
p 6-7), tirées au hasard (graine 7) : régime delta 0 : 160 GR + 60 RK = 220 ; régime delta +-1 : 80 GR+1, 80 GR-1, 30 RK+1,
30 RK-1 = 220 (ou toutes si moins). Même budget. Distribution de la meilleure note par régime : min, médiane, max, 99e centile.
(c) SEUIL : ALERTE si une cellule de K4 dépasse la MEILLEURE cellule fausse de son régime de 0,3 ET atteint la zone des
témoins vrais (note >= -4,25, borne basse des témoins) ; sinon FERMÉE dans la limite de la puissance mesurée en (a).
Toute cellule de K4 au-dessus du 99e centile des fausses de son régime : budget x 10 (2 000 000), clair relu, et 50
fausses du même régime (les 50 meilleures) rejouées à budget x 10 pour dire combien atteignent ce niveau.
Contrôle d'entrée : chaque cellule de K4 des six listes doit être cohérente pour resout.js (budget 0) ; un écart = arrêt.

## Famille F2 (19 cellules, ensuite, si le temps le permet)
Bifide/trifide + clé-mot (E68, 17 cellules) et Playfair + clé-mot (E67, 2 cellules) : recherche des cases libres du carré.
Plan détaillé à écrire en amendement daté AVANT tout calcul F2 sur K4 (méthode, budget, témoins, fausses).

## Critères
CANDIDAT seulement si 24 lettres justes ET reste lisible en anglais : arrêt de tout, première ligne du rapport.
Calcul : 3 fils au plus, priorité basse (os.setPriority), pas de carte graphique, lots < 15 min, sorties en fichiers.

## Amendements

### Amendement 1 (2026-12-19 03:56:27 +0100) : étalonnage F1 fait, AVANT la recherche sur les cellules de K4 ; aucun critère changé
- Contrôle d'entrée (rule 4) fait à 03:52 avec resout.js budget 0 : les 216 cellules de K4 des six listes sont cohérentes
  pour mon test (126 + 41 + 24 + 16 + 6 + 3 ; k4/controle_*.tsv) ; noeuds libres du masque 4 à 9 pour la plupart.
- Témoins vrais (graine 101, budget 200 000) : 36/36 donnent un clair lisible ; 34 à 2 lettres près au plus, T21dz 69/73,
  T10bp 41/44 ; notes -4,249 à -3,880 (médiane -4,041). Zone des témoins : >= -4,25.
- Cellules fausses (graine 202, même budget ; fausses/tirage_*.tsv, res_*.tsv) : régime delta 0 (220) : min -8,502,
  médiane -7,836, 99e centile -7,117, max -7,049 ; régime delta +-1 (220) : min -8,584, médiane -7,648, 99e centile -6,733,
  max -6,576 (analyse_f1_etalonnage.txt).
- Seuils qui en découlent : ALERTE delta 0 si note > -6,749 ET >= -4,25 ; ALERTE delta +-1 si note > -6,276 ET >= -4,25.
  Budget x 10 pour toute cellule de K4 > -7,117 (delta 0) ou > -6,733 (delta +-1).

### Amendement 2 (2026-12-19 04:01:11 +0100) : famille F2, bifide / trifide + clé-mot (E68), AVANT tout calcul F2 sur K4
- Programme resout_f2.js (en-tête) : pour chaque coordonnée de X, sa source (position de Y, axe) d'après la définition de
  work/W20-B/plan.md ; les lettres connues de X donnent les égalités (48 ou 72) ; classes par union-find ; contrôle
  d'entrée = carré exact trouvé par retour arrière (26 lettres, cellules distinctes) ET carré W20-B conforme à mes égalités ;
  recuit simulé sur les valeurs des classes (changer une classe 45 %, échanger deux classes 40 %, déplacer une lettre libre
  15 %), égalités vraies par construction. Une sortie sur une case vide = '?' ; fenêtre contenant '?' = plancher. Même
  note (64 fenêtres, delta 0), même budget 200 000 évaluations (10 départs x 20 000, chaque départ = nouveau carré exact
  aléatoire), même température. Graines : témoins 111, fausses 222, K4 333. « vides » = nombre de '?' du meilleur clair
  (un vrai système en a 0).
- Témoins (chiffreur_f2.js à part, graine 5511, clairs anglais, carré cherché pour n'avoir aucune case vide) : 30, six par
  groupe (bif6 apresF, bif7 apresF, bif6 avantF, bif7 avantF, trif avantF ; les groupes de K4) : 26 à 71-73/73, F10 64/73
  (-4,44), F07 54/73 (-4,77, encore lisible), F30 56/73 (-5,71) ; notes -3,95 à -5,71 (f2/bilan_tem_brut.txt).
- Fausses : les 21 cellules cohérentes des mélanges listées par W20-B (q3_D1, q3_calib11, q3_calib11_M1a3, q3_them ;
  f2/fausses_bt.tsv) : min -8,692, médiane -8,426, max -7,856. Moins de 200 : il n'en existe pas plus sans relancer E68
  sur les mélanges (environ 3e-5 cellule par mot et par texte) ; dit dans la fiche.
- Seuil F2 : ALERTE si une cellule de K4 dépasse -7,556 (max des fausses + 0,3) ET atteint -5,71 (plus basse note de
  témoin) ; sinon FERMÉE. Les 27 lignes K4 de work/W20-B/q3_E_tous.hits.tsv (17 cellules ; bif6 et bif7 comptés à part).
- Playfair + clé-mot (E67, 2 cellules) : à traiter ensuite si le temps le permet, amendement séparé avant calcul.

### Amendement 3 (2026-12-19 04:13:58 +0100) : Playfair + clé-mot (E67, 2 cellules), AVANT tout calcul Playfair sur K4 ; F2 bifide/trifide fait
- F2 bifide/trifide (04:01-04:06) : K4 27 lignes, toutes cohérentes pour mon test et carré W20-B conforme ; meilleure
  -7,773 (FRUCTESCENCE, trifide, 1 case vide) ; fausses max -7,856 ; règle 6 : K4 x10 = -7,773, les 21 fausses x10 :
  max -7,856, aucune au niveau de K4. Pas d'ALERTE (seuil -7,556 et -5,71). Témoins F1 rejoués avec le programme final
  (identiques, temoins/final/) ; 12/12 témoins RK retrouvés aussi par verif_mv.js (vérification indépendante).
- Programme resout_pf.js (en-tête) : définitions E67/W20-A (6x6, 10 cases vides, phase, lettre isolée non lue, règles
  droite/bas/rectangle) ; recuit sur le carré (échange de deux cases), objectif = somme des log10 - 20 x lettres connues
  fausses (les 24, y compris celles des digrammes à moitié connus), T de 50 à 0,5 sur 2 000 000 pas par départ ; seuls les
  états à 24/24 sont retenus. Réglage (lambda, T, pas) fait sur 4 témoins seulement (dit). BUDGET Playfair = 10 000 000
  évaluations (5 départs), différent de F1/F2 parce que l'espace (36! carrés, contraintes non linéaires) l'exige ; le même
  pour témoins, fausses et K4. Note : 63 fenêtres (lettre isolée exclue). D_double = digrammes D doubles aux positions
  inconnues (impossible pour un vrai Playfair) : rapporté.
- Témoins (chiffreur_pf.js à part, graine 7713) : 8/8 retrouvés à 24/24, clairs lisibles 60-72/72, notes -3,96 à -4,86.
- Fausses : faute de cellules cohérentes listées sur les mélanges (W20-A ne liste que K4 ; une seule cellule de
  calibrage S01, qui a 2 digrammes D doubles et où 24/24 n'est pas atteint), 40 cellules à BRUIT planté (mots connus en
  place, reste tiré selon les fréquences de l'anglais, carré au hasard) : 35 atteignent 24/24 ; notes min -7,118, médiane
  -6,475, max -5,679. Ces fausses ont par construction un carré sans case vide : modèle nul plutôt favorable aux fausses.
- Seuil Playfair : ALERTE si une cellule de K4 dépasse -5,379 (max des fausses + 0,3) ET atteint -4,86 ; sinon FERMÉE.

### Amendement 4 (2026-12-19 04:14:58 +0100) : fin ; précision de définition, aucun critère changé
- PRÉCISION (budget) : dans les trois programmes, le budget compte les PAS proposés, y compris ceux rejetés sans évaluation
  (collision du carré en F2, échange de deux cases vides en Playfair, tirage identique en F1). Le même compte vaut pour
  témoins, fausses et K4 ; en F2 la plupart des pas sur K4 et les fausses sont des collisions (espace très contraint).
- Playfair K4 (04:14) : les 2 cellules ont chacune 2 digrammes D doubles hors mots connus (MULTIPEL : 45-46 VV, 77-78 VV ;
  SPHERIER : 12-13 QQ, 16-17 KK ; doubles_pf.js, contrôle exact indépendant) : impossible pour un Playfair, MORTES ; le
  recuit n'atteint d'ailleurs jamais 24/24 (2 lettres fausses au mieux).
- Horaire : plan 03:51:35 ; témoins F1 03:51 ; fausses F1 03:52-03:56 ; première recherche K4 F1 03:56:27 ; règle 6 F1
  03:57-04:00 ; témoins et fausses F2 04:00 ; K4 F2 04:01:27 ; témoins Playfair 04:03-04:09 ; fausses 04:06-04:13 ; K4 04:14.
- md5 des programmes finals : md5_programmes.txt (resout.js, resout_f2.js ; resout_pf.js modifié ensuite seulement pour ses
  valeurs par défaut et le mode PF_TEST, avant les passes à 10 000 000).
