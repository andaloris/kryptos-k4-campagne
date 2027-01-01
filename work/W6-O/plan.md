# W6-O — plan déclaré AVANT tout calcul (14/12/2026)

Piste de réflexion (hypothèses implicites, familles non couvertes). Deux petits diagnostics seulement, un cœur,
< 10 min chacun, programme work/W6-O/diag.js, sorties work/W6-O/diag_out.txt.

## Moteur commun
Union-find pondéré sur Z26 : chaque lettre connue i donne une équation « somme de deux inconnues = k_i » où k_i est la
clé implicite dans un des 8 flux : indice du clair dans {std, KRYPTOS} x indice du chiffré dans {std, KRYPTOS} x
forme {C-P, C+P} (P-C équivaut à C-P). Un système est cohérent si aucune équation ne contredit les autres.
c = nombre de contraintes indépendantes vérifiées (arêtes - (noeuds - composantes)) ; hasard ~ 26^-c par système.

## D1 — clé « ligne + colonne » (famille F1)
Hypothèse : K4 écrit en lignes de largeur w, la première lettre en colonne o ; k(i) = a[col] + b[ligne].
Portée : w = 2..48, o = 0..w-1, 8 flux. 9 400 systèmes.
Variantes d'erreur (famille F3) : bloc BERLINCLOCK décalé de -1 / +1 (une lettre omise ou ajoutée entre 35 et 63),
et « une lettre connue fausse » (24 retraits). Comptées à part.
Statistique : nombre de systèmes cohérents avec c >= 4, et c maximal, sur K4 contre 50 mélanges de K4 (mêmes positions).
Signalé : un système cohérent avec c >= 6 (hasard < 1e-8 par système, ~1e-4 pour la famille), ou un excès net sur les mélanges.

## D2 — clé périodique écrite dans la grille dans un autre sens que le clair (famille F2, « sandwich »)
Hypothèse : clair écrit en lignes de largeur w ; mot-clé de longueur L répété écrit en colonnes (4 parcours :
colonnes gauche->droite haut->bas, gauche->droite bas->haut, droite->gauche haut->bas, droite->gauche bas->haut),
chiffrement case à case. Équivaut à T^-1 o Vig o T ; E16 ne le couvre que pour les colonnes w <= 8.
Portée : w = 9..96 (2..8 rejouées pour contrôle), L = 1..26, 4 parcours, o = 0, 8 flux. Mêmes variantes d'erreur.
Statistique et seuil : comme D1.

## Témoins
Pour D1 et D2 : un chiffré planté (clair anglais de remplissage tiré de K3 + les 24 lettres connues à leur place),
clé aléatoire, configuration tirée au hasard ; le programme doit le déclarer cohérent avec c >= 6.
Un témoin manqué = diagnostic invalide, rien n'est conclu sur K4.

Ce ne sont PAS des tests de candidat : un système cohérent ne donne pas tout le clair (inconnues libres) ;
il serait ensuite déchiffré là où la clé est fixée et lu.

## D3 (ajout déclaré avant calcul, après D1-D2) — clé qui repart à chaque mot (famille F4)
Hypothèse : mot-clé (ou clé courante) qui repart à l'indice 0 au début de chaque mot du clair. Débuts de mots supposés :
NORTHEAST en 26, BERLIN en 64, CLOCK en 70 ; EAST commence en s inconnu (s = 1..22) ; variante « EASTNORTHEAST » un
seul mot. (a) 8 flux additifs : les clés implicites de même indice doivent être égales -> test exact.
(b) alphabets libres par indice : seule contrainte = injectivité par indice ; on compte les coïncidences « même clair,
même indice -> même chiffré » et on les compare au hasard (1/26 chacune). Programme work/W6-O/diag2.js, sortie diag2_out.txt.
Témoin : un chiffré planté avec clé repartant aux mots doit passer (a).
