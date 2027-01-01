# W7-H plan (écrit avant tout calcul sur K4), 14/12/2026

Hypothèse : la clé ou le système change entre les deux blocs connus. On teste chaque bloc SEUL (l'autre ignoré).
Bloc 1 = positions 21-33 (0-indexé), EASTNORTHEAST, n=13. Bloc 2 = positions 63-73, BERLINCLOCK, n=11.
A priori 0,3 %. Test faible : un bloc cohérent seul = CURIOSITÉ au plus.

Flux (8) : alphabet clair {std, KRYPTOS} x alphabet chiffré {std, KRYPTOS} x forme {k=C-P, k=C+P}.
Hasard : 200 mélanges de work/W6-F/melanges.txt (ligne 1 = K4), mêmes tests, mêmes paramètres.

Familles et essais par bloc (n=13 / n=11) :
a. clé périodique, 8 flux, p 1..n-2 : 88 / 72.
b. polyalphabétique périodique à alphabets libres, p 1..6 : 6 / 6.
c. autoclé, 8 flux. Par le chiffré, retard L 1..96 (contrainte seulement si i-L >= 0), c=0 ou c libre (compte 26) ;
   par le clair, L 1..n-2, c=0 ou c libre. Essais : 8x96x(1+26) + 8x(n-2)x(1+26). Seuil : c=0 >= 4 contraintes, c libre >= 5.
d. progressive, 8 flux : k = a[j mod p] + d*floor(j/p), j = i+phase (phase 0..p-1), et k = a[i mod p] + d*i ; d 1..25, p 1..6.
   8 x (21 x 25 + 6 x 25) = 5 400.
e. chiffres : plus petite fenêtre cyclique de Z26 des décalages, 8 flux ; critère fenêtre <= 10 : 8 essais.
f. Gromark base 10, 8 flux, 2 règles x L 2..6 : 80 ; décalages tous dans 0..9 et récurrence exacte (état = L premiers décalages).
g. alphabets mot-clé (29 064), 3 montages (même alphabet des deux côtés ; mot-clé côté clair + std chiffré ; l'inverse),
   p 1..5, formes C-P et C+P : 871 920.
Critère de cohérence : exacte (toutes les contraintes). Nombre de contraintes (nc) noté ; "strict" = nc >= 4.
Les alphabets de b et la fenêtre de e n'ont pas de nc (comptés stricts).

Témoins : pour chaque famille a..g, 3 faux chiffrés de 97 lettres (règle écrite dans le code de chiffrement, clair connu aux
mêmes positions, reste aléatoire) ; le code doit retrouver le groupe exact sur les deux blocs. Sortie : temoins_out.txt.

Critère : K4 cohérent là où < 2 % des mélanges le sont -> déchiffrer le voisinage (+-20 lettres), quadgrammes.
Sinon : MORT dans la portée ou, si cohérent mais commun chez les mélanges, rien. Aucun résultat ne peut être un HIT.
Correction : nombre de familles (7) x 2 blocs ; pas d'ajustement après coup.
