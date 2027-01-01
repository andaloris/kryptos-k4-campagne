# W7-M plan (écrit avant tout calcul sur K4), 2026-12-14
Hypothèse : la clé de K4 se lit sur la sculpture case contre case. La lettre de clé de la case (r,c) de K4 dans le panneau
chiffré gravé (28 rangées x 32 colonnes, rangées calées à gauche ou à droite) est la lettre d'un panneau source à
(r+dr, c+dc), ou en miroir (r+dr, 31-c+dc).
Grille : grille.txt (validée Wikipedia = Elonka/Gwyn = data/sources.txt, voir sources.md et grille_verif.txt).
Portée :
 - Sources (6) : tableau haut (rangées 1-14), tableau bas (15-28), panneau K1+K2 (1-14 du chiffré), panneau K3+K4 (15-28),
   chiffré entier 28 rangées, tableau entier 28 rangées. r = rangée dans la grille de 28 (K4 en rangées 25-28).
 - dr -27..27 (55), dc -31..31 (63), miroir oui/non (2), calage gauche/droite (2) : 6*55*63*2*2 = 83 160 configurations.
 - Flux : alphabet clair (std, KRYPTOS) x alphabet chiffré (std, KRYPTOS) x forme (k=C-P, k=C+P, k=P-C) x alphabet de lecture
   de la lettre de clé (std, KRYPTOS) = 24 flux. (Les 8 flux du mandat plus P-C et l'alphabet de la clé : comptés.)
 - Essais nominaux : 83 160 x 24 = 1 995 840 (beaucoup ont une couverture partielle ou nulle).
 - Case hors grille source, '?' ou blanc = position non couverte.
Test : lettres connues justes parmi les 24 couvertes (hasard ~1/26 par lettre). Seuils : >=10 curiosité (avec probabilité
binomiale + comparaison aux mélanges) ; >=22 candidat : déchiffrer 97 lettres, quadgrammes (W2-P4).
Hasard : même balayage sur 30 mélanges de W6-F/melanges.txt (lignes 2-31), mêmes positions de cribs.
Témoins : 3 faux chiffrés 97 lettres (sans miroir, miroir, autre panneau), clair connu aux 24 positions, générés par un
code séparé (temoins.js) ; balayage doit les retrouver à 24/24 à la bonne configuration.
Pas d'ajustement après coup sans compter les essais en plus.
