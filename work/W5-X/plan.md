# W5-X : plan déclaré AVANT tout calcul sur K4

## Test 1 : masque monoalphabétique quelconque + clé périodique + transposition simple

Hypothèse : clair -> masque m (une des 26! permutations de lettres) -> tableau à clé périodique (alphabet de chiffré standard
ou KRYPTOS) -> transposition (ou transposition d'abord, puis le reste). Les formes C-P, C+P, P-C se ramènent à la même
équation sur Z26 quand le masque est arbitraire (le masque absorbe le signe), donc seule compte l'alphabet du chiffré (2).
Équation pour la lettre connue q : idx(C[sigma(q)]) = m(P_q) + k[(index de clé) mod p].
Index de clé : la position claire q (substitution AVANT la transposition) ou la position chiffrée sigma(q) (APRÈS).
Chaque famille est prise avec sa permutation et son inverse (=> les deux ordres de composition).

Familles de transpositions sigma (exactes, ensemble dédoublonné) :
- F1 décimations affines sigma(i) = (a*i+b) mod 97, a = 1..96, b = 0..96.
- F2 mod 98 : 97 lettres + 1 case vide (le « ? ») en case chiffrée 0 ou 97 ; sigma(s) = (a*s+b) mod 98, a premier avec 98, b = 0..97 ;
  clé comptée sur les lettres ou sur les cases (comme W4-E, AddSlots).
- F3 mod 99 : 97 lettres + 2 cases vides, en cases chiffrées {0,98}, {0,1} ou {97,98} ; a premier avec 99, b = 0..98 ; idem.
- F4 rotations simples de grille (lecture par colonnes d'une grille de largeur w, ordre naturel/inverse, haut/bas), w = 2..48 (4 modes).
- F5 doubles rotations : composée de deux F4 (w1, w2 = 2..48, 16 modes).
- F6 colonnes, tous ordres de colonnes, largeurs 2..7, deux sens de lecture (haut-bas, bas-haut).
Périodes p = 1..48. Alphabets : standard, KRYPTOS. Deux modes d'index de clé.
Système = (sigma, mode d'index, alphabet, p). Cohérent = équations des 24 lettres compatibles (union-find pondéré sur Z26)
ET masque injectif sur les lettres claires d'une même composante. (On compte aussi la version sans injectivité, comme W3-M.)
Utilisation de la propriété : cohérent(p) => cohérent(multiples de p) ; incohérent(p) => incohérent(diviseurs de p).

Hasard : 200 chiffrés mélangés (permutation uniforme des 97 lettres), mêmes familles, mêmes comptages : moyenne, maximum, rang de K4.
Période « non testable » : plus de 20 % des systèmes cohérents sur les chiffrés mélangés en moyenne.
Clair partiel : pour chaque système cohérent des périodes testables, lettres claires que masque et clé déterminent
(les autres = '.'), note moyenne par quadgrammes sur les 4-grammes entièrement déterminés (work\W2-P4\quadgrams.txt).
Même passage sur 20 des chiffrés mélangés pour le niveau de bruit.
Témoin : clair de contrôle data/candidats_clair.json, 4 témoins plantés avec masque aléatoire, retrouvés par le même code
(système retrouvé cohérent + clair partiel correct). Verdict par période.

## Test 2 : Gromark base 10, amorces de Bean, deux alphabets libres

Modèle : clé k_0..k_96 en base 10, amorce de 5 chiffres k_0..k_4 puis k_n = k_{n-5} + k_{n-4} mod 10 (ACA, confirmé par le
tableau 6 de Bean : 26717 -> 26717 83885...). C_i = AC[(AP^-1(P_i) + k_i) mod 26], AP et AC deux permutations libres.
Les amorces : l'article de Bean (2021) donne la règle (équations clair/chiffré du graphe des 24 lettres, 1 040 amorces sur
99 999 après les inégalités/égalités simples, 39 après Gröbner) mais PAS la liste des 39 (dans le dépôt GitHub, non lu).
Je les recalcule : exigence pour chaque amorce non nulle de 5 chiffres, système exact sur le graphe biparti lettres claires /
lettres chiffrées : cohérence des cycles + injectivité dans chaque composante (+ test de placement des composantes sur Z26).
Contrôle : je dois retrouver 39 amorces dont 26717 et 84393.
Recherche : pour chaque amorce, recuit simulé sur (AP, AC) ; les 24 lettres connues sont en contrainte (pénalité très forte
=> dure) ; note = quadgrammes du clair entier de 97 lettres.
Puissance : >= 5 témoins plantés (amorce tirée parmi les 39, alphabets aléatoires, clair de contrôle) ; bruit : 20 chiffrés
dont les 73 lettres hors lettres connues sont mélangées (mêmes lettres connues : donc mêmes 39 amorces possibles).
Conclusion sur K4 seulement si les témoins sont retrouvés ET le bruit reste nettement sous les témoins ; sinon NON TESTABLE.

## Ajout (suite demandée) : amorce 98800 seule
Critère de détection : témoin retrouvé si, sur l'amorce 98800 seule, le meilleur clair recuit a >= 85/97 lettres justes
(note proche de -4,27). Seuil à atteindre : >= 5 témoins frais sur 6 (amorce vraie 98800, alphabets aléatoires).
Budget : recuit avec beaucoup plus de reprises (placements différents) et des itérations plus courtes, 1 amorce, 3 fils,
au plus une heure de calcul. Si seuil atteint : K4 sur 98800 et 20 chiffrés à 73 lettres mélangées, même budget.
Sinon : arrêt, amorce « non couverte ».
