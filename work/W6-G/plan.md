# W6-G : plan declare AVANT calcul (14/12/2026)

Conventions : indices a partir de 0 dans le code ; EAST 21-24, NORTHEAST 25-33, BERLIN 63-68, CLOCK 69-73
(= 22-34 et 64-74 en comptant a partir de 1). Position conservee : clair i en face du chiffre i.
8 flux = (alphabet du clair, alphabet du chiffre) dans {std, KRYPTOS}^2 x {C-P, C+P}, cle k = indice.
Une "erreur" = une des 24 lettres connues fausse ; "bloc 2 decale" = la lettre claire de BERLINCLOCK est a la
position de grille j+-1, le chiffre restant en j (comme W6-O).

## Test A : cle interrompue a mot-cle court (suite de F4)
Hypothese : la cle (mot de longueur L) repart a sa 1re lettre au debut de chaque mot du clair et boucle (indice mod L)
dans un mot plus long. Portee : L = 1..12 ; decoupages : (a) EAST|NORTHEAST avec le mot portant EAST commencant en
s = 1..22 (1-indexe), BERLIN et CLOCK mots separes ; (b) EASTNORTHEAST d'un seul mot commencant en s = 1..22 ;
8 flux. Essais : 2 x 22 x 12 x 8 = 4 224 systemes par variante. Critere : coherence exacte des lettres de cle
imposees (classes d'indice de cle), c = nombre de controles verifies. Variantes : base ; bloc 2 decale +-1 (sans effet
par construction : l'indice dans le mot ne depend pas de la position absolue, declare comme tel) ; une lettre connue
fausse (deficit <= 1 sur les classes = coherent apres retrait d'une des 24). Temoins : 3 (chiffreur Node a part).
Hasard : K4 contre 30 melanges de K4 (memes positions de lettres connues). Succes = coherent avec c eleve et clair lisible.

## Test B : cle periodique ecrite en colonnes, ordres de colonnes libres (suite de F2)
Hypothese : clair ecrit en lignes de largeur w ; mot-cle de longueur L repete, ecrit colonne par colonne, les colonnes
dans un ordre quelconque (permutation de 0..w-1 : colonne de rang 0 d'abord, etc.) ; chaque case chiffree avec la
lettre de cle de la meme case. Portee : w = 9..14 ; tous les ordres (separation-evaluation, abandon d'un ordre partiel
des qu'il contredit les lettres connues) ; L = 1..26 ; lecture dans la colonne de haut en bas ou de bas en haut ;
grille "pleine" (les cases vides comptent dans la cle) ou "tronquee" ; 8 flux. Largeurs <= 8 et ordre naturel : deja
faits (E16, D2), non refaits. Essais (systemes theoriques) : sum_w w! x 26 x 2 x 2 x 8 = 7,9e13 ; les noeuds visites sont
comptes et declares. Critere : feuille coherente (deficit 0) avec c = 24 - classes >= 4 ; on compte aussi les feuilles a
deficit 1 (une lettre connue fausse, c-1). Variantes : base+une fausse (meme parcours, tolerance 1), bloc 2 +1, -1.
Si > 30 minutes au total : reduire a w 9-12 (a dire). Temoins : >= 2, dont w = 14 avec un ordre voisin du dernier
enumere (enumeration par rang croissant, colonnes essayees par indice croissant : dernier = ordre decroissant).
Hasard : K4 contre 30 melanges (variante base). Limite connue : pour L grand (>= 20) c reste petit, test peu puissant.

## Test C : cle courante de la sculpture ecrite en colonnes (suite de F2)
Hypothese : meme grille ; la cle est une fenetre de texte connu (textes de work/W6-R/textes.txt, dont les formes inverses),
ecrite colonne par colonne, ordre naturel ou inverse des colonnes, lecture de haut en bas ou de bas en haut, grille
tronquee (cle de 97 lettres) ou pleine (cle de h*w lettres). Portee : w = 2..48 ; textes de >= 97 lettres (K1, 63
lettres, non teste) ; toutes fenetres distinctes a tout decalage ; 6 formes (Vig, Beaufort, Variante x std/KRYPTOS, meme
alphabet pour clair, chiffre et cle). Essais : (nb fenetres distinctes, ~1,7e4 par longueur) x 47 x 8 dispositions x 6 formes
~ 4e7 par chiffre et par variante, nombre exact ecrit par le programme. Critere : 24 lettres justes (test exact a cle
connue). Distribution du nombre de lettres justes, K4 contre 30 melanges. Variantes : base, bloc 2 +-1, une fausse (>= 23).
Temoins : >= 3 (Node a part), retrouves a 24/24 avant K4.

Arret : tout systeme a 24/24 (ou deficit 1 avec c eleve) est decrypte dans hit_*.txt, signale en premiere ligne, jamais
presente comme solution. Calcul : 4 fils, priorite BelowNormal, pas de GPU.
