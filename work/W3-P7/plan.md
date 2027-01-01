# W3-P7 — Gromark généralisée, deux alphabets libres (plan déclaré AVANT calcul)

## Modèle
C_i = AC[(AP^-1(P_i) + k_i) mod 26], AP et AC permutations inconnues, k_i chiffre en base b (0..b-1), b = 12..26.
Beaufort (y = k - x) et variante (y = x - k) se ramènent à cette forme quand les deux alphabets sont libres
(renversement d'un alphabet), et une constante ajoutée à k est absorbée par AC : une seule forme suffit.
Récurrences (Fibonacci retardée, amorce de L chiffres aux positions 1..L) :
- R1 (ACA) : k_n = k_{n-L} + k_{n-L+1} mod b
- R2       : k_n = k_{n-1} + k_{n-L}   mod b
Les deux applications de fenêtre sont inversibles : l'énumération exhaustive des amorces couvre aussi toute clé
commençant à n'importe quel décalage du flux. L = 2.. tant que b^L <= 5e8 (b=26 : L<=6 ; b=12 : L<=8).

## Ce que les 24 lettres imposent (deux alphabets libres)
Graphe biparti lettres claires / lettres chiffrées, 24 arêtes (23 paires distinctes), 27 sommets, 5 composantes.
Contraintes indépendantes de tout alphabet : seulement 2 — k28 = k66 (R->P deux fois) et le cycle T,S/R,S :
k24 + k34 = k29 + k33 (mod 26). Plus l'injectivité (environ 30 paires de lettres qui ne doivent pas coïncider, survie ~0,3).
Taux de faux positifs attendu par amorce ~ 0,3/26^2 ~ 5e-4 (b=26 ; un peu différent pour b<26, mesuré).
=> Test NON discriminant : 1e8 amorces donnent ~5e4 « compatibles », et rien ne permet de les lire (alphabets
inconnus aux deux tiers). La recherche « deux alphabets totalement libres » est vide de sens ; je mesure seulement le taux.

## Portée réellement testée (restriction déclarée)
Un des deux alphabets dans la famille « mot-clé » (mot dédoublonné puis lettres restantes en ordre, façon KRYPTOS),
à l'endroit ou renversé ; l'autre alphabet totalement libre. Deux cas : AP = mot-clé (AC libre) ; AC = mot-clé (AP libre).
Mots : tous les mots distincts (>= 3 lettres) des textes du domaine public work/W2-P4/dl/pg*.txt + mots de data/sources.txt
(pas de /usr/share/dict dans WSL). Les composantes fixent 8 écarts relatifs côté clair (O,N,I vs E ; B vs H ; K vs A ;
S,L vs T ; C vs R) et 9 côté chiffré : chaque alphabet mot-clé donne un vecteur d'écarts, indexé par table de hachage.
Une amorce survit si (2 égalités) ET (son vecteur d'écarts existe dans la table) ET injectivité de l'autre alphabet.
Taux de faux positifs attendu ~ 5e-4 x (nb vecteurs distincts)/26^8 ~ 1e-9 par amorce : discriminant.

## Survivants
Pour chacun : alphabet mot-clé complet + alphabet libre partiellement résolu ; les lettres restantes de l'alphabet libre
sont assignées par recuit simulé pour maximiser le score quadgrammes (work/W2-P4/quadgrams.txt). Hit = 24/24 + anglais.

## Témoins
T1 : AP = alphabet d'un mot du dictionnaire, AC permutation aléatoire, b=17, L=6, R2, amorce aléatoire, clair anglais de
97 lettres avec les 24 lettres connues en place. T2 : AC mot-clé, AP aléatoire, b=23, L=5, R1. Le code doit les retrouver.
