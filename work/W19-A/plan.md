# W19-A : plan (écrit AVANT tout calcul sur K4 ou sur les mélanges)
Horodatage machine (commande date) : voir ligne "DATE" en fin de ce paragraphe, écrite à la création du fichier.
DATE : Fri Dec 18 22:31:10     2026 (commande date, à l'écriture du plan ; aucun calcul sur K4 ni mélanges avant ce plan ; seuls le code et le chiffreur de témoins sont écrits ensuite).

## Hypothèse
Fractionnement F (bifide sur carré 5x5, 6x6, 7x7 ; trifide 3x3x3) + UN étage aligné (lettre i du clair en face de la lettre i du chiffré,
positions 0-indexées ; mots connus EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73). Texte K4 = C (97 lettres, jeu de base, work/W6-F/jeux.json).
Alphabets de rang A(x) : STD = ABCDEFGHIJKLMNOPQRSTUVWXYZ, KA = KRYPTOSABCDEFGHIJLMNQUVWXZ ; lettre de rang r = TAB[r].

## Définitions exactes (pour recomptage indépendant)
- Carré : table lettre -> cellule (c0..c_{D-1}) ; bifide D=2 (c0 = ligne, c1 = colonne), R = 5, 6 ou 7 ; trifide D=3 (c0,c1,c2), R = 3.
  Chaque lettre occupe une cellule, deux lettres distinctes deux cellules distinctes ; chaque valeur d'un axe est portée par au plus R^(D-1) lettres.
- Blocs (période n = p, décalage off) : si off > 0, un premier bloc [0,off) puis des blocs de p lettres jusqu'au bout (le dernier peut être court) ;
  off = 0 : blocs de p. Message entier : un seul bloc de 97. Périodes 2..20, off 0..p-1 : 209 structures + message entier = 210.
- F(X) bloc de longueur Lb commençant en s : digs = [axe0 des Lb lettres] puis [axe1 ...] (puis [axe2 ...] si trifide) ; la lettre de sortie j est la
  lettre de la cellule (digs[D*j], ..., digs[D*j+D-1]). Direction 'enc' : Y = F(X) ; direction 'dec' : Y = F^-1(X) (c.-à-d. X = F(Y)). Les deux sont testées.
- Égalités de coordonnées (une par k de 0 à D*Lb-1 ; i = k mod Lb, a = k div Lb, j = k div D, b = k mod D) :
  'enc' : (lettre du clair en s+i, axe a) = (lettre Y en s+j, axe b), si le clair en s+i est connu ET Y en s+j défini.
  'dec' : (lettre du clair en s+j, axe b) = (lettre Y en s+i, axe a), si clair en s+j connu ET Y en s+i défini.
  Ici "clair connu" = les 24 positions des mots connus (A1, A2 : lettre vraie ; A3 : lettre du clair déjà décalée P'). Y = D (A1, A2) ou C (A3).
- Test (même que E14/E19, W3-C csp.py) : union-find sur les noeuds (lettre, axe) ; deux lettres requises distinctes ne peuvent avoir tous leurs axes dans les
  mêmes classes ; recherche exacte par retour arrière : valeur 0..R-1 par classe, au plus R^(D-1) lettres par (axe, valeur), cellules entières distinctes,
  puis couplage parfait lettres requises -> cellules compatibles (lettres libres incluses). Lettres requises = lettres des positions de Y définies
  (A1, A2 : D ; A3 : C, 26 lettres) + lettres connues du clair ; si plus que R^D (25 pour 5x5) : mort (c'est le point nouveau 5x5).
  Limite de noeuds 200 000 -> statut INCONNU (compté "cohérent" pour ne rien exclure à tort). Test EXACT pour le modèle (égalités des cribs + placement
  des lettres vues) si INCONNU = 0 ; il est seulement NÉCESSAIRE pour une vraie solution complète (les 73 autres lettres du clair ne sont pas contraintes ici).
- A1 : D_i = TAB[(A(C_i) - s*A(C_{i-L})) mod 26] pour i >= L (inconnu pour i < L), L = 1..96, s = +1 ou -1, TAB in {STD, KA}. On teste Y = D.
- A2 : D_i = TAB[(A(C_i) - k[i mod p]) mod 26] (forme 0) ou TAB[(k[i mod p] - A(C_i)) mod 26] (forme 1), p = 1, 2, 3, clés 26^p énumérées. On teste Y = D.
  Cellule = (F, TAB, forme, p) ; cohérente si au moins une clé est cohérente ; on compte les clés cohérentes par texte.
- A3 : P'_i = TAB[(A(P_i) - k[i mod p]) mod 26] (forme 0) ou TAB[(k[i mod p] - A(P_i)) mod 26] (forme 1) aux positions connues, p = 1..3 ; on teste F(P') = C
  (Y = C). Pas de 5x5 (C a 26 lettres). Cellule = (F, TAB, forme, p), cohérente si au moins une clé l'est.
- Vérifications v : A1 : v = E ; A2, A3 : v = E - p ; E = nombre d'égalités générées (avant déduplication), structurel (indépendant du texte et de la clé).

## Cellules prévues
- L0 régression (D = C, pas d'étage) : 4 familles (bif5, bif6, bif7, trif) x 420 = 1 680 cellules par texte. Attendu : tout mort pour K4 (E14).
- L1 A1 : 4 x 420 x 96 L x 2 s x 2 TAB = 645 120 cellules par texte.
- L2 A2 p = 1, 2 : 4 x 420 x 2 x 2 x 2 = 13 440 cellules (702 clés chacune) ; L3 A2 p = 3 : 6 720 cellules (17 576 clés).
- L4 A3 p = 1, 2 : 3 x 420 x 2 x 2 x 2 = 10 080 ; L5 A3 p = 3 : 5 040 cellules (17 576 clés).
Textes : 21 (K4 + M01..M20 de work/W13-K/textes_nul.txt), jeu de base. Tableau sans texte (cellules, équations E par lot) : mode "struct" du programme, avant tout calcul sur texte.

## Critères (recopiés du journal)
Cellule TESTABLE = au plus 1 mélange sur 20 cohérent. ALERTE = K4 cohérent à v >= 8 là où aucun mélange ne l'est (cellule testable), ou lecture hors mots
connus (au moins 30 fenêtres de 4 lettres, quadgrammes work/W2-P4/quadgrams.txt) au-dessus de -5,2 ET de 0,3 au-dessus du meilleur mélange ; ex aequo = mélange.
CANDIDAT seulement si 24 lettres justes ET reste lisible. MORT si K4 n'est cohérent dans aucune cellule testable, ou seulement là où les mélanges le sont autant.
Puissance mesurée : pour chaque mélange m, nombre de cellules d'alerte qu'il produirait contre les 19 autres mélanges (même définition) ; comparé à K4 (contre les 20).
Lecture : un système cohérent n'a pas de table unique ; la lecture n'est tentée que si une ALERTE apparaît (sinon non faite, dit dans la fiche).

## Calcul
Programme C# work/W19-A/w19a.cs (csc.exe), 3 fils, priorité basse (BelowNormal). Chiffreur de témoins séparé : work/W19-A/chiffreur.js (Node).
Témoins : au moins 3 par lot (L0 : régression-témoins via A2/A3 sans clé ; bords : n = 20, L = 96 ou 90, p = 3, 5x5), AVANT K4, rejoués avec le programme final.
Lot > 15 min mesuré (sur 2 mélanges extrapolé à 21 textes) : découpé par famille en sous-lots. Si le total dépasse environ 2 h de calcul, abandon dans l'ordre :
A3 p=3, A2 p=3 (tranches finales), jamais A1 ni L0. Tout abandon = amendement daté, et dit dans la fiche.

## Amendements (datés)
(aucun pour l'instant)

### Amendement 1 (Fri Dec 18 23:10 2026, après tous les lots) : précisions de mise en oeuvre, aucune portée retirée
- Horaire réel : plan 22:31 ; témoins plantés (chiffreur.js, 17 témoins) et rejoués 22:35 ; L0 (K4 inclus) 22:35:47 ; mesure de durée sur M01-M02 22:35:51 (puis 22:41-22:42 pour A2/A3) ; A1 complet 22:36-22:41 ; A2a, A3a 22:42-22:43 ; A2b, A3b (p=3) en sous-lots par famille (>15 min au total, chacun < 9 min) 22:43-23:08. Témoins rejoués avec le programme final à 23:08.
- Cellules à E = 0 (L trop grand en A1 : 129 556 cellules sur 645 120) retirées du compte : 515 564 cellules A1 non vides.
- Cellule A2/A3 = (F, TAB, forme, p) ; p = 1 et p = 2 dans A2a/A3a (702 clés par couple), p = 3 dans A2b/A3b (17 576 clés).
- Aucun inconnu en A2/A3/L0 ; A1 : 1 160 statuts INCONNUS (limite de 200 000 noeuds) sur 10,8 millions de tests, comptés comme cohérents.
- Lecture hors mots connus : NON faite (aucune ALERTE de tranche haute n'a justifié un décodage, et un système cohérent n'a pas de table unique).
- analyse.js : alertes, testables ; testables.js : cellules cohérentes ET testables par texte (K4 contre 20, mélange contre 19) ; ajouté pour mesurer la puissance.
