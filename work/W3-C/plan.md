# W3-C plan (ecrit AVANT calcul)

Note : results/W1-C.md existe deja (Hill, bifide, trifide, carres : DEAD). W3-C = re-implementation independante
(code different : elimination de Gauss exacte mod 2 et mod 13 pour Hill ; CSP maison pour tables/carres, pas de z3),
avec variantes en plus (alphabets mixtes std/KRYPTOS pour Hill, demi-digrammes connus pour les carres).
Les resultats seront compares a W1-C ; tout ecart sera signale.

Donnees : chiffre 97 lettres, indices 0-based : crib1 = 21..33 (EASTNORTHEAST), crib2 = 63..73 (BERLINCLOCK).
Hypothese commune : lettre claire i <-> lettre chiffree i (positionnel). Reste (97 = 2*48+1 = 3*32+1) : les cribs sont
loin des bords (positions 0,1,95,96) ; la compatibilite ne depend donc PAS du traitement du reste (clair / bourrage).
Pour dechiffrer un eventuel survivant : reste laisse en clair.

## T1 Hill mod 26 (exact)
C = M P (+ t), M inversible mod 26. Blocs de n=2 puis 3, phases 0..n-1, alphabets clair/chiffre in {std,KA}^2 (4 combos),
lineaire et affine. Ligne par ligne : systeme lineaire resolu mod 2 et mod 13 (Gauss), CRT. Compatible = consistant ET une
matrice inversible mod 2 et mod 13 existe (enumeration/echantillonnage borne, dit lequel).
Essais : n=2 : 4x2x2 = 16 ; n=3 : 4x3x2 = 24 ; total 40 systemes. Temoin : 1 faux chiffre plante par systeme (40), cle retrouvee
si solution unique ; on compte aussi les faux positifs sur les autres alignements.
(Le sens P = M' C est le meme ensemble de transformations affines : pas de variante supplementaire. Numerotation A=1 au lieu de
A=0 = cas affine.)

## T2 Digrammes a carres
Regle du rectangle (declaree). Deux-carres horizontal (H) et vertical (V) ; quatre-carres (carres clairs haut-gauche/bas-droite,
chiffres haut-droite/bas-gauche). Ordre de sortie des deux lettres chiffrees : 2 variantes. Phase des digrammes : 0 ou 1.
Taille 5x5 (25 cases) ou 6x6 (36 cases). Digrammes avec 1 ou 2 lettres claires connues (demi-digrammes inclus).
Quatre-carres : carres clairs std, KA, ou libres.
Modele : CSP exact (classes de coordonnees par union-find, injectivite par carre, capacite par ligne/colonne, couplage
lettres requises -> cases) avec retour arriere. Lettres requises par carre = lettres chiffrees du role + lettres claires connues
du role (pigeonhole 25 cases).
Essais : 2-carres 2x2x2x2 = 16 ; 4-carres 3x2x2x2 = 24 ; total 40 CSP + temoins (40 plantes) + 100 permutations aleatoires du
chiffre (cribs fixes) comme reference de hasard par variante (4000 CSP).

## T3 Bifide / trifide avec periode
Trifide 3x3x3 (26 lettres + 1 case vide), bifide 6x6 (26 lettres + 10 cases vides), bifide 5x5 (verif de coherence avec Bean :
doit etre impossible). Periodes 2..20, tous les decalages de bloc 0..p-1 (premier bloc court), + message entier (p=97),
deux sens (chiffrement / son inverse). Equations exactes : chiffre en coordonnees = chiffre des digits ; CSP sur tables.
Essais : 3 familles x (2 x (209 + 1)) = 1260 CSP. Temoins : 20 faux chiffres plantes par famille (p dans {2,5,8,13,20},
decalage 0 ou 1, deux sens), chaque temoin essaye sur les 420 configs par famille ; reference hasard : 20 permutations du chiffre.

## Hit
Un hit exigerait : cribs 24/24 justes ET 73 autres lettres lisibles (quadgrammes W2-P4). Toute cle compatible sera dechiffree
et rapportee telle quelle ; sinon curiosite avec probabilite.
