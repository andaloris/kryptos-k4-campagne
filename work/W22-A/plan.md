# W22-A plan : masque libre + autocle par le clair AP(L,s) + un troisieme etage
Ecrit le Sat 19/12/2026 03:42:00 (commande `date`), AVANT tout calcul sur K4 ou sur les melanges. Seul fichier present : ce plan
(+ consigne lue dans work/W22-V/). Tout changement ensuite = amendement date en fin de fichier.

## Hypothese (declaration du journal, vague 22)
Trois etages alignes (lettre i du clair en face de la lettre i du chiffre) : masque monoalphabetique LIBRE mu (une des 26!
permutations de rangs) + autocle par le clair AP(L,s) + un troisieme etage t. Tableau std ou KRYPTOS, le MEME partout ; A(x) = rang.
Positions i 0-indexees. Connus : Kn = {21..33} U {63..73} (EASTNORTHEAST, BERLINCLOCK ; 24 lettres, 13 lettres claires distinctes).
AP(L,s) ajoute s*A(P_(i-L)), s = +1 ou -1. Lisible seulement si P_i ET P_(i-L) sont connus (i, i-L dans Kn).
Decalages lus : L dans {1..12} U {30..52} = 35 valeurs (13..29 : aucune position utilisable). Les i < L (amorce) ne sont jamais utilises.
Positions utilisables UL(L) = {i in Kn : i-L in Kn}. Pour deux AP (L1,L2) : intersection. Pour AC(L2) : on exige en plus i >= L2.
Resultat de comptage : UL(L)= 22 (L=1) ... 1 (L=12) ; L=30..52 : 1,2,...,11 (L=40..42), ...,1 ; voir tableau_sans_texte.txt.

## Modeles (x = AP, y = troisieme etage ; les deux signes s1, s2 enumeres ; Chk/ChkM de w18 recopies)
- X2 (place P)  : mu(P_i) = D_i,  D_i = A(C_i) + s1 x_i + s2 y_i   (s1 = -s de la consigne ; les deux signes sont enumeres).
  COHERENT <=> lettre claire -> D est une fonction INJECTIVE sur les positions utilisables.
- X3 (place C)  : C_i = mu(E_i), E_i = A(P_i) + s1 x_i + s2 y_i. COHERENT <=> E -> lettre chiffree fonction injective (E_i=E_j <=> C_i=C_j).
- X4 (place M)  : mu(A(P_i) + s1 x_i) = A(C_i) + s2 y_i. COHERENT <=> premiere valeur -> seconde valeur fonction injective. AP = premier etage.
- X1 (masque d'abord, autocle sur le texte MASQUE) : y = mu(A(P)), A(C_i) = y_i + s y_(i-L) + s2 z_i, z = troisieme etage connu.
  Inconnues : y_l pour les lettres claires. Equations y_a + s y_b = r_i (a = P_i, b = P_(i-L), r_i = A(C_i) - s2 z_i), i dans UL(L).
  COHERENT <=> systeme lineaire mod 26 resoluble ET valeurs injectives sur les lettres impliquees.
  Methode du programme : foret couvrante (BFS) des lettres, y_noeud = sigma*y_racine + c (coefficients +-1, inversibles mod 26) ; chaque
  arete hors arbre donne alpha*y_racine = beta (alpha dans {0,+-2}) : masque des racines permises ; injectivite dans la composante
  (retrait des racines qui font collision) puis injectivite entre composantes (retour arriere sur les masques de valeurs).
  Reference separee (Node, naif22.js) : resolution mod 2 (GF(2)) et mod 13 (GF(13)) par elimination, variables libres enumerees avec retour
  arriere, comme demande par la consigne ; identite exigee des listes de cellules coherentes.
- Verifications (v) : P : |UL| - nb de lettres claires distinctes ; C : |UL| - nb de lettres chiffrees distinctes ; M : |UL| - nb de valeurs
  distinctes de f = A(P)+s1 x ; X1 : nb d'aretes - (noeuds - composantes) (aretes hors arbre) ; cle libre : nb de cycles (aretes - noeuds + composantes).
  L'injectivite s'ajoute sans etre comptee.

## Troisiemes etages t
- none (regression E20 pour X2 : masque + AP, lags 1-12 et 43 morts pour K4)
- AC(L2,s2) : y_i = A(C_(i-L2)), L2 1..96, i >= L2 ; DERNIER etage seulement : X2 (place P), X4 (place M), X1 ; pas en X3.
- AP2(L2,s2) : y_i = A(P_(i-L2)), L2 dans les 35 lags. P et C : paires NON ORDONNEES L1 < L2 (L1 = L2 exclu : meme flux) ; M : paires ORDONNEES
  (L1 avant le masque, L2 apres), L1 = L2 AUTORISE (flux de part et d'autre du masque : systeme distinct).
- PG(q,d) : d*floor(i/q) mod 26, q 2-26, d 1-25, dedoublonne sur les 24 positions (q croissant puis d croissant) : 575 formes (comme E62).
- RK : 17 430 fenetres distinctes de 97 lettres de work/W6-R/textes.txt (dedoublonnage sur le contenu, ordre des lignes) ; cle = A(fenetre[i]).
- GR : Gromark, 221 082 flux distincts (amorce 2 a 5 chiffres, 2 regles k[n]=k[n-L]+k[n-L+1] ou k[n]=k[n-1]+k[n-L] mod 10 ; ordre L, amorce,
  regle ; premiere occurrence gardee). Valeur ajoutee = le chiffre 0-9.
- cle periodique LIBRE de periode p 1..7 (X2 seulement) : A(C_i) - s x_i = mu(P_i) + k_(i mod p) (i absolu 0-indexe) ; test par cycles de work/W14-M/lib14.js
  (arete lettre-rang de poids Z_i, union-find a potentiel, puis injectivite du masque avec retour arriere sur les decalages de composantes).
  Alphabet par composante : les 4 variantes vig/beau/var coincident sous un masque libre.
Ordre des lots : X2, X3, X4 avec t = none, AC, AP2, PG ; puis RK, GR ; puis cle libre (X2) ; puis X1 (none, AC, PG, RK, GR).
Noms : A1 (X2 none) A2 (AC) A3 (AP2) A4 (PG) A5 (RK) A6 (GR) A7 (cle libre) ; B1 B3 B4 B5 B6 (X3 : none AP2 PG RK GR ; B2 n'existe pas) ;
C1 C2 C3 C4 C5 C6 (X4 : none AC AP2 PG RK GR) ; D1 D2 D4 D5 D6 (X1 : none AC PG RK GR).

## Nombre de cellules (cellule = (L1 ; flux y ; s1 ; s2 ; tableau), a verifier par le tableau sans texte)
none : 35 x 2 x 2 = 140 (P,C,M) ; AC : 35 x 96 x 8 = 26 880 (P, M) ; AP2 : P,C 595 x 8 = 4 760, M 35 x 35 x 8 = 9 800 ;
PG : 35 x 575 x 8 = 161 000 ; RK : 35 x 17 430 x 8 = 4 880 400 ; GR : 35 x 221 082 x 8 = 61 902 960 ;
cle libre : 35 x 2 x 2 x 7 = 980 (le signe de x seulement ; la cle absorbe tout le reste) ; X1 : none 35 x 2 x 2 = 140 (s, tableau ; pas de s2),
AC 26 880, PG 161 000, RK 4 880 400, GR 61 902 960.
Attendu par hasard : la moyenne MESUREE sur les 20 melanges (aucun calcul analytique : les cellules a 0-2 verifications sont coherentes presque
toujours, la probabilite de coherence a v verifications est de l'ordre de 26^-v).

## Criteres (recopies de la consigne / du journal)
- Test exact. Cellule TESTABLE si au plus 1 melange sur 20 y est coherent. MORT si K4 n'est coherent dans aucune cellule testable.
- NON DISCRIMINANT si K4 n'est coherent qu'a 0-2 verifications la ou les melanges le sont autant ; et NON DISCRIMINANT (jamais « mort ») pour
  les cellules coherentes a 0-2 verifications : le dire par lot avec l'histogramme des verifications.
- ALERTE si K4 est coherent dans une cellule a >= 6 verifications ou aucun melange ne l'est ; ou si le nombre de cellules coherentes de K4
  depasse celui de tous les melanges (ex aequo = le melange) ; ou si une lecture directe hors mots connus (>= 30 fenetres de 4 lettres, au moins
  une lettre non connue ; work/W2-P4/quadgrams.txt, moyenne log10, anglais ~ -4,2, hasard ~ -8,3) depasse -5,2 ET le meilleur melange de 0,3.
- CANDIDAT seulement si 24 lettres connues justes ET reste lisible en anglais : arret de tout, dit en premiere ligne.
- Lecture directe : decodage sequentiel avec la chaine AP (P_(i-L) doit etre connu ou deja decode) ; le masque n'est connu que sur les lettres vues ;
  X1 : lecture seulement si la solution du masque est unique.
- TSV par lot : texte, verifications, nombre de cellules coherentes (sorties res/<lot>_tsv.txt) ; liste des cellules K4 coherentes (v >= 3 ;
  les cellules a v <= 2 sont comptees par histogramme, trop nombreuses pour une liste).

## Regression (avant K4)
(a) w22.exe (copie de w18.cs, modes de w18 conserves) refait le lot E62/W18-A « L0 (P) AC seul » (attendu 108 coherents / 275 testables / 1) et
    « (P) {AC,RK} » (attendu 13 386 240 cellules, 9 568 203 testables, K4 coherent 3 725 091 dont 12 182 testables, melanges 3 695 619 a 3 755 901).
(b) t = none : masque + AP lags 1-12 et 43, places P, C, M, K4 (E20 : mort aux lags 1-12 et 43 testables).
## Temoins (avant K4, par chiffreur separe enc22.js : n'importe aucun code du solveur)
Au moins 3 par modele X1, X2, X3, X4 (en pratique 2 a 4 par lot), dont des bords : L=12, L=52, periode 7 (cle libre), amorce de 5 chiffres (GR),
derniere fenetre RK, q=26 (PG). Les temoins sont passes SEULS (un seul texte), sans melanges ni K4. « Retrouve » = la vraie cellule figure parmi
les cellules coherentes et la lecture relue est juste. Rejeu avec le programme FINAL avant la fiche.
## Calcul
3 fils, priorite basse, pas de GPU, lots <= 15 min (mesure d'abord sur les temoins, extrapolation x21). Avancement dans avancement_<lot>.txt.
Programmes (a ecrire) : w22.cs (C#), enc22.js (chiffreur), naif22.js (reference naive), tableau22.js (tableau sans texte).
## Amendements
(aucun a l'ecriture)

### Amendement Sat 19/12/2026 04:14 (apres les passes ; aucun critere modifie ; ecrit apres temoins, validation, regression et passes K4)
- Chronologie (commande date) : plan 03:42 ; w22.cs/w22ap.cs/enc22.js ecrits puis temoins (seuls, un texte) 03:47 ; mesure de duree sur temoin (GR plein, 1 texte : 3 s) ;
  validation vs naif22.js (valid22*.sh) ; regression (a) 03:54 ; premiere passe K4 (lots none) 03:57 ; passes completes 04:01-04:14.
- Correspondance des signes chiffreur -> solveur : X2 s1=-sA, s2=-sB ; X3 s1=sA, s2=sB ; X4 s1=sA, s2=-sB ; X1 s=sA, s2=sB ; cle libre s1=-sA.
- Positions utilisables : voir tableau_sans_texte.txt (22 positions a L=1, 1 a L=12 et L=30/52 ; max 11 a L=40-42). Dedoublonnage : RK sur le contenu (ordre des lignes),
  GR (L, amorce, regle ; premiere occurrence), PG (q puis d, sur les 24 positions), AP = ordre des 35 decalages ; paires AP2 L1<L2 en P et C.
- X1 : methode implantee = racine + arbre couvrant (exacte) au lieu de Gauss mod 2/13 ; la reference naive (Gauss mod 2 et mod 13) est dans naif22.js ; cas non resolus : 0.
- Alerte-compte : A1 (54 contre max 53) et A4 (60 564 contre 60 100) declenchent le critere « K4 depasse tous les melanges » (voir fiche).
