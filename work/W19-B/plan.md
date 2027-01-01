# W19-B plan : Playfair + UN étage aligné (déclaré AVANT tout calcul sur K4 ou les mélanges)
Date de ce plan (commande `date`) : Fri Dec 18 22:30 2026 (heure locale pc-utilisateur).

## Hypothèse et portée
K4 = Playfair composé avec UN étage aligné (lettre i du clair en face de la lettre i du chiffré, positions 0-indexées).
Mots connus : EASTNORTHEAST en 21-33 ; BERLINCLOCK en 63-73. 24 lettres.
Digrammes (2k+o, 2k+1+o), phase o = 0 ou 1. Phase 0 : 6 digrammes dans le bloc 1 (22-23 ... 32-33) + 5 dans le bloc 2 (64-65 ... 72-73) = 11.
Phase 1 : 6 (21-22 ... 31-32) + 5 (63-64 ... 71-72) = 11. Lettre isolée : position 96 (o=0) ou 0 (o=1), jamais utilisée.
Règles Playfair (chiffrement P -> sortie) : même ligne : case à droite (mod n) ; même colonne : case en dessous (mod n) ;
rectangle : (a,b) -> (case ligne de a / colonne de b, case ligne de b / colonne de a). Carré n x n, n = 6 (26 lettres + 10 cases de
remplissage, cases libres) ou n = 5 (25 des 26 lettres, la lettre absente est libre).
Sens : un seul sens (droite/bas). Le sens gauche/haut s'obtient en retournant le carré (r,c) -> (-r,-c) mod n : la règle
du rectangle est invariante, droite/bas devient gauche/haut ; carré entièrement inconnu donc existence équivalente (aucune perte).
Symétrie de translation sur le tore (r,c)->(r+u,c+v) : conserve les règles ; le solveur fixe la première lettre placée en case 0.

Étages (D = texte intermédiaire = sortie de Playfair pour B1/B2, P' = entrée de Playfair pour B3) :
- B1 Playfair puis autoclé par le chiffré. Tableau T (std ABC...Z ou KRYPTOS KRYPTOSABCDEFGHIJLMNQUVWXZ), A(x)= rang dans T.
  A(D_i) = A(C_i) - s.A(C_{i-L}) mod 26, s = +1 ou -1, L = 1..96 ; D connu pour i >= L seulement. Test : Playfair(P)=D sur les
  digrammes dont les deux positions sont dans les mots connus ET >= L. Carré 6x6 ou 5x5.
- B2 Playfair puis clé périodique p = 1,2,3 (26^p clés énumérées, clé k[i mod p], i absolu 0-indexé). Formes D = C - k et D = k - C
  (rangs dans T, mod 26), T std ou KRYPTOS. On teste Playfair(P)=D. Carré 6x6 ou 5x5.
- B3 clé périodique p = 1,2,3 AVANT Playfair : P'_i = T[A(P_i)+k[i mod p]] (forme P+k) ou T[k[i mod p]-A(P_i)] (forme k-P),
  T std ou KRYPTOS ; on teste Playfair(P') = C. 6x6 seulement (le chiffré final a 26 lettres, E14).
  CONVENTION lettres doublées : si P' a deux lettres égales dans un digramme utilisé (P'_i = P'_{i+1}), la clé est déclarée NON VALIDE
  pour cette cellule (Playfair standard ne sait pas chiffrer ce digramme) : clé incohérente. Même règle pour D (sortie) : c=d impossible.
Point nouveau : carré 5x5 pour B1/B2 (Playfair pas dernier étage). Règle de capacité 5x5 : l'union des lettres des digrammes utilisés
(clair P et D) et de TOUTES les lettres D connues aux positions non isolées doit compter <= 25 lettres distinctes (B1 : D_i, i >= L ;
B2 : toutes les 96 positions non isolées). Plus rigoureux que « positions utilisées » seules (toute lettre D connue est une sortie
de Playfair donc une lettre du carré).

## Cellules (prévues)
- B1 : 2 tableaux x 2 s x 96 L x 2 phases x 2 carrés (6, 5) = 1536 cellules. Digrammes utilisables : variable avec L (<=11) ; zéro pour L > 72 environ
  (cellule non testable, dite).
- B2 : p(3) x 2 formes x 2 tableaux x 2 phases x 2 carrés = 48 cellules ; clés par (forme,tableau,phase,carré) : 26+676+17576 = 18278 ;
  292 448 clés par texte ; 11 digrammes chacune.
- B3 : p(3) x 2 formes x 2 tableaux x 2 phases = 24 cellules ; 146 224 clés par texte ; 11 digrammes.
Une cellule B2/B3 est cohérente pour un texte si AU MOINS UNE clé l'est (on compte aussi le nombre de clés cohérentes).

## Test EXACT
Filtre NÉCESSAIRE rapide (par clé/cellule) : a != b (clair ou P') ; c != d ; a != c ; b != d ; fonctionnalité (même entrée -> même sortie) ;
injectivité (même sortie -> même entrée) ; réciprocité (a,b)->(c,d) et (b,a)->(e,f) => (e,f)=(d,c) ; capacité : lettres distinctes <= n*n.
Puis recherche EXACTE du carré par retour arrière (variables : cases des lettres ; propagation : deux entrées placées => sorties forcées ;
choix de la contrainte à branchement minimal ; budget de 60 000 000 nœuds par appel (amendé : voir fin de fichier)). Exacte = verdict SAT/UNSAT sur les contraintes
de digramme complètement connues (les digrammes partiellement connus ne sont pas utilisés : nécessaire pour l'hypothèse complète, pas suffisant).
Si le budget saute : cellule/clé « NON RÉSOLUE » comptée à part, jamais comme incohérente. Tout SAT renvoie un carré, revérifié à part (verifie.js).

## Tests, critères (recopiés du journal, vague 19)
Plan daté avant tout calcul sur K4 ; tableau sans texte ; témoins plantés par un chiffreur séparé (chiffreur.js, Node ; solveur en C#), avant K4,
rejoués avec le programme final ; régression (D = C : Playfair 6x6 seul, deux phases, mort pour K4 : E14) ; K4 contre les 20 mélanges de
work/W13-K/textes_nul.txt, jeu de base ; 3 fils au plus, pas de carte, lots de 15 minutes au plus ; cellule testable = au plus 1 mélange sur 20
cohérent (les non résolus comptés cohérents pour ce critère, conservateur) ; ALERTE = K4 cohérent dans une cellule testable où aucun mélange ne l'est
et qui porte >= 8 contraintes de digramme ; ou lecture hors mots connus (>= 30 fenêtres de 4 lettres, quadgrammes work/W2-P4/quadgrams.txt)
> -5,2 ET > meilleur mélange + 0,3 ; un ex aequo compte pour le mélange. CANDIDAT seulement si 24 lettres justes ET reste lisible : alors arrêt.
MORT si K4 n'est cohérent dans aucune cellule testable, ou seulement là où les mélanges le sont autant.
Mélanges : texte M01..M20 pris comme chiffré C (mêmes positions de mots connus).

## Témoins (>= 3 par lot, avant K4)
B1 : (std,+1,L=5,ph0,6x6) ; (KRYPTOS,-1,L=40,ph1,6x6) ; bord (KRYPTOS,-1,L=64,ph1,5x5) ; (std,+1,L=30,ph0,5x5).
B2 : (std,C-k,p=1,ph0,6x6) ; (KRYPTOS,k-C,p=2,ph1,6x6) ; bord (std,C-k,p=3,ph1,5x5) ; (KRYPTOS,k-C,p=3,ph0,6x6).
B3 : (std,P+k,p=1,ph0) ; (KRYPTOS,k-P,p=2,ph1) ; bord (std,P+k,p=3,ph1) ; (KRYPTOS,k-P,p=3,ph0).
Régression positive : Playfair seul planté (D=C) aux deux phases, 6x6.
Le témoin doit être cohérent dans sa cellule vraie, avec sa vraie clé listée pour B2/B3, carré revérifié.

## Fichiers (work/W19-B/)
pf.cs (solveur + lots, C#), chiffreur.js (témoins, Node), verifie.js (revérification des carrés), analyse.js (tableau des comptes), tableau.tsv, b1.tsv b2.tsv b3.tsv (comptes par texte),
cohK4.txt (cellules où K4 cohérent), reg.tsv, journal.txt.

## Amendements
(aucun à ce jour)

### Amendement 1 (Fri Dec 18 22:40, avant tout calcul sur K4 ou mélanges ; fait pendant la mise au point sur témoins)
- Budget du solveur porté de 2 000 000 à 60 000 000 nœuds par appel (2 M ne suffisait pas à PROUVER l'insatisfiabilité de certaines instances lâches : mesuré sur témoins, 25 M à 84 M nœuds).
  Une instance qui dépasse 60 M reste « NON RÉSOLUE », comptée à part (jamais incohérente).
- Heuristique de choix de contrainte : ajout d'un poids de fréquence des lettres (n'affecte pas l'exactitude).
- Les témoins : le chiffreur refuse (rejette et retire au sort) toute sortie de Playfair tombant sur une case de remplissage (le chiffré K4 n'a que des lettres) :
  modèle = carré 6x6 dont les sorties sont toujours des lettres. Le solveur impose la même chose (les 26 lettres sont placées dans des cases distinctes, sorties = lettres connues).
- Contrôle indépendant du solveur : crosscheck.js (force brute sur carré 3x3, 1500 instances dont 752 SAT : 0 divergence).
- Cellules à 0 digramme (B1, L > ~72) : cohérentes d'office pour tout texte, donc non testables ; elles ne sont pas listées dans le fichier de listes.
