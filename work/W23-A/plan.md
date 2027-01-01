# W23-A plan : masque libre PUIS autocle sur le texte masque, PLUS un troisieme etage, test COMPLET par chaines
Ecrit le Sat Dec 19 04:33:34     2026 (commande `date`), AVANT tout calcul sur K4 ou sur les melanges. Deja present : tableau_sans_texte.txt (aucun texte, structure seule ; tableau23.js).
Tout changement ensuite = amendement date en fin de fichier, avant le calcul concerne.

## Hypothese et portee
Positions 0-indexees, lettre i du clair en face de la lettre i du chiffre. Connus : 21-33 (EASTNORTHEAST), 63-73 (BERLINCLOCK), 24 lettres, 13 lettres claires distinctes.
A(x) = rang dans le tableau (std ou KRYPTOS), LE MEME a tous les etages. y_i = mu(A(P_i)), mu injective (une des 26!). Autocle sur le texte masque :
A(C_i) = y_i + s*y_(i-L) + flux, i >= L, s = +1 ou -1, L = 1-96 (amorce i < L libre : pas d'equation). Flux (troisieme etage) = t connu a toutes les positions, signe e = +1 ou -1.
## Test par chaines (definition exacte, pour recomptage)
Pour chaque residu r = 0..L-1, la chaine i = r, r+L, r+2L,... Equation de la position i VALIDE ssi i >= L (et, pour AC(L2), i >= L2). Parcours : a = derniere position connue de la chaine
depuis la derniere coupure. Position i non valide : coupure (a = -1) ; si i est connue alors a = i. Position i valide : si a >= 0 on ajoute i a la liste de l'arete en cours ; si i est connue :
(si a >= 0 on ferme l'arete a -> i avec k = nombre de positions de la liste) puis a = i. Arete : y_u = K + sg*y_v, u = lettre claire en i (=b), v = lettre claire en a ;
sg = (-s)^k ; K = somme sur q = 1..k de (-s)^(k-q) * r_(a+qL) (soit K <- r_j - s*K, K = 0 au depart), r_j = A(C_j) moins le flux selon la place.
Places du flux (3e etage) : (a) apres l'autocle : A(C_i) = y_i + s y_(i-L) + e t_i, r_j = A(C_j) - e t_j, noeuds = lettres claires ;
(b) entre masque et autocle : w_i = y_i + e t_i, A(C_i) = w_i + s w_(i-L) ; r_j = A(C_j) ; arete sur w puis y_b = K + sg y_a + (sg e t_a - e t_b) ; noeuds = lettres claires ;
(c) avant le masque : y_i = mu(A(P_i) + e t_i mod 26) ; noeuds = valeurs (A(P_i) + e t_i) mod 26 aux positions connues (une valeur = un noeud, jusqu'a 24) ; r_j = A(C_j).
Resolution par composante : 26 valeurs de la racine, propagation, controle de toutes les aretes (cycles) et de l'injectivite dans la composante ; puis choix d'une valeur par composante a valeurs
toutes distinctes (retour arriere). COHERENT = existence. Verifications v = aretes - (noeuds touches - composantes). Cellule SANS arete : coherente a v = 0 (comptee en R0 et A, sautee en B et D : dit).
## Flux (ordre et dedoublonnage)
AC(L2) : t_i = A(C_(i-L2)) pour i >= L2, L2 = 1-96, place (a) seulement ; i < L2 : amorce libre, equation de i perdue, chaine coupee (cf. ci-dessus). e = +1,-1.
RK : fenetres de 97 lettres de work/W6-R/textes.txt (lignes dans l'ordre ; lettres A-Z du texte majuscule ; decalage o = 0.. ; dedoublonnage sur le contenu, premiere occurrence gardee) : 17 430 attendues ; t_i = A_tableau(fenetre[i]) ; places a, b, c.
GR : Gromark : longueur d'amorce 2 a 5, amorce 0..10^L-1 (chiffres, poids fort en tete), regle 1 : k[n] = k[n-L] + k[n-L+1] mod 10, regle 2 : k[n] = k[n-1] + k[n-L] mod 10, n = L..96 ;
ordre : L, amorce, regle ; dedoublonnage sur la chaine de 97 chiffres, premiere occurrence gardee : 221 082 attendus ; t_i = chiffre i ; places a, b, c.
V : cle periodique libre k_(i mod p), p = 1-8, place (a) : A(C_i) = y_i + s y_(i-L) + k_(i mod p). PG : + d*floor(i/p), d = 1-25 connu, meme p. Systeme lineaire : inconnues = y des 13 lettres + p cles ;
une ligne par arete (y_b - sg y_a + sum_q (-s)^(k-q) k_(j_q mod p) = K, K sur r_j = A(C_j) - d floor(j/p)) ; Gauss modulo 2 et modulo 13 ; COHERENT = soluble dans les DEUX ET aucune paire de lettres claires
forcee egale (modulo 2 ET modulo 13). v = lignes - rang modulo 13 (exces ; l'exces modulo 2 est rendu a part). Equivalent a l'elimination des inconnues libres de chaque position inconnue.
## Lots, cellules par texte, attendu
R0 regression (sans flux) : 384 cellules ; DOIT redonner x1_complet_cnt.tsv et x1_complet_cellules.tsv (K4 : 267 coherentes sur 384, aucune a L <= 12).
A : AC place a : 96 L2 x 2 e x 384 = 73 728. B : RK places a,b,c, L avec arete (49 decalages : 196 cellules (L,s,tab)) : 17 430 x 2 x 3 x 196 = 20 497 680. C : V 1 568 ; PG 39 200 (L avec arete).
D : GR places a,b,c : L 1-12 : 221 082 x 2 x 3 x 48 = 63 671 616 ; L 13-52 si le temps le permet : x 148 = 196 320 816. E (si le temps le permet) : R0 et A sur les jeux 1-24 de jeux.json.
Attendu par hasard : v structurels (tableau_sans_texte.txt) : v possible 11 a L=1 ... 2 a L=10-12, 0-1 a L >= 13 ; P(coherent a v verifications) de l'ordre de 26^-v ; la mesure = les 20 melanges.
Nombre de cellules coherentes a v >= 6 attendu par hasard sur K4 : < 1 par lot (a 6 verifications pleines 3e-9 par cellule).
## Criteres (de E62, inchanges)
Test exact. TESTABLE : au plus 1 melange sur 20 coherent dans la cellule. MORT : K4 coherent dans aucune cellule testable. NON DISCRIMINANT : K4 coherent seulement a 0-2 v la ou les melanges le sont autant.
ALERTE : K4 coherent a v >= 6 dans une cellule ou aucun melange ne l'est ; ou lecture directe (>= 30 fenetres de 4 lettres, quadgrams.txt) > -5,2 ET > meilleur melange + 0,3. Seulement SIGNALE : K4 a plus de cellules coherentes que tous les melanges (ex aequo = le melange).
CANDIDAT : 24 lettres connues justes ET le reste lisible en anglais : arret de tout, dit en premiere ligne.
## Temoins (avant K4) et controles
enc23.js (chiffreur ecrit a part, n'importe aucun code du solveur) : au moins 3 temoins par lot et par place dont L=1, L=12, L=52, amorce Gromark a 5 chiffres, p = 8. naif23.cs (Gauss sur TOUTES les positions, programme a part) : >= 200 cas au hasard
compares au solveur. Temoin retrouve = la vraie cellule parmi les coherentes avec v attendu (calcule par enc23.js / naif23). Rejeu avec le programme final avant la fiche.
## Calcul
w23.cs (C#), 3 fils au plus, priorite basse (BelowNormal), pas de carte graphique, lots <= 15 min (mesure sur temoin d'abord), sorties dans res/. Avancement : avancement_<lot>.txt.
## Amendements
(aucun a l'ecriture)

### Amendement Sat Dec 19 04:46:08     2026 (avant les calculs qu'il concerne : D L 13-52, lot E, calibrage)
- Chronologie reelle (commande date) : plan 04:33 ; tableau sans texte 04:32 ; w23.cs/enc23.js/naif23.cs ecrits puis R0 identique aux fichiers de W22-V (cnt et cellules, 04:36) ;
  temoins A/C 04:38, B 04:39, D 04:40 (une seule fenetre/un seul flux par temoin + replays de lot complet) ; naif 600 cas 04:39 ; premieres passes K4 : A 04:40, C 04:40, B 04:41, D L1-12 04:43-04:45.
- Lecture du lot D place c (K4 8 cellules a v=5, 130 a v=4 contre au plus 4 et 42 chez les melanges) : critere de comptage SIGNALE seulement. Calibrage ajoute (non prevu) : le meme lot sur 100 permutations
  aleatoires de K4 (graine 23) pour donner une probabilite de hasard a ce comptage ; ce calibrage ne change aucun critere.
- Ajout au solveur (apres les lots ci-dessus, sans changement de logique) : option rem=<k> (lettre connue k retiree) et lot R (sans flux) pour le lot E ; Tem imprime la lecture P. R0 rejoue avec ce programme : identique.

### Amendement Sat Dec 19 05:09:25     2026 (apres le calibrage 1, avant le calibrage 2)
- Calibrage 1 (permutations aleatoires de K4, 100, lot D L1-12 place c) : K4 a 138 cellules a v >= 4, les 100 permutations 0 a 91 (mediane 19) ; v=3 : K4 1191, max 1157 ; v >= 5 : K4 8, un nul a 8.
  Le comptage de K4 est donc au-dessus des permutations. Comme a L=9 les aretes (21,30),(22,31),(23,32),(24,33) ne dependent que des lettres chiffrees AUX POSITIONS CONNUES (k = 1),
  calibrage 2 ajoute : 100 textes qui GARDENT les 24 lettres chiffrees des positions connues et permutent les 73 autres (graine 2323), meme lot. Aucun critere modifie ; sert a dire si l'ecart vient des lettres du crib.
