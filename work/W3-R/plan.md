# W3-R - plan (écrit AVANT tout calcul sur K4)

Hypothèse : clé périodique (p 1..16 ; C-P et C+P ; alphabets std et KRYPTOS ; clé indexée par la position du clair
ou par celle du chiffré) composée avec UNE transposition structurée de 97 lettres, non « colonnes simples ».
Convention de p1.cs : T[i] = position dans le chiffré de la lettre claire i. Une permutation T et son inverse sont
testées (on teste l'ensemble clos par inversion, chaque élément en mode « T »).
Test : les 24 cribs imposent des valeurs de clé ; compatible si aucun résidu mod p ne reçoit deux valeurs.
Configurations par permutation : 4 (alphabet x forme) x 2 modèles x 16 périodes = 128.

## Familles et paramètres (brutes, avant dédoublonnage)
(a) décimation i -> (s + k.i) mod 97, k 2..96, s 0..96 : 95 x 97 = 9 215.
(b) palissade, 2..48 rails, tous les déphasages 0..2(r-1)-1 (couvre départ haut/bas) : 2 256.
(c) routes, largeur 2..48, deux masques de grille (case vide en fin de dernière ligne / en début de première ligne),
    indexation du texte par lignes OU par colonnes (l'écriture « par route puis lecture par lignes/colonnes » est
    l'inverse de ces cas, couverte par la clôture), 48 routes : 16 en raster (lignes/colonnes x 4 coins x simple/boustrophédon),
    16 spirales (4 coins x 2 rotations x vers l'intérieur/l'extérieur), 16 diagonales (4 coins x simple/zigzag x 2 phases) :
    47 x 2 x 2 x 48 = 9 024.
(d) double rotation K3 : w1, w2 dans 2..48, quart de tour dans 2 sens à chaque étage, cases vides sautées : 47x47x4 = 8 836.
(e) Myszkowski, largeur 2..8, tous les motifs d'égalité avec au moins une égalité (Fubini(w) - w! : 552 211 motifs),
    lecture des lignes de haut en bas ou de bas en haut : 1 104 422.
(f) AMSCO, largeur 2..8, tous les ordres de colonnes (46 232), départ par 1 ou 2, lecture haut-bas ou bas-haut : 184 928.
Total brut attendu : 1 318 681 permutations (avant dédoublonnage et clôture par inversion).

## Recoupement avec les exclusions
E6 (code/k4.c) a déjà testé, avec les mêmes périodes/formes/alphabets, T et inverse, les deux ordres de composition :
décimations affines (a x i + b mod 97, toutes), palissades 2-48 rails tous déphasages, rotations simples et doubles
rotations (w <= 48, 4 modes), boustrophédons lignes/colonnes (w <= 97). Je reconstruis cet ensemble E6 dans le programme ;
les permutations déjà dans E6 (en pratique (a), (b), (d) en entier et une part de (c)) sont retirées de la portée et
rejouées seulement à titre de vérification (comptées à part). La portée réelle est donc : permutations nouvelles vs E6.

## Contrôles
1. Témoin planté pour chaque famille (clair de contrôle de data/candidats_clair.json, clé périodique, T et inverse) :
   le programme doit retrouver permutation, clé et clair exact.
2. Hasard : même balayage sur 20 chiffrés aux lettres de K4 mélangées (cribs positionnels inchangés).
3. Candidat = 24/24 lettres connues justes ET moyenne quadgrammes > -5,2 (work/W2-P4/quadgrams.txt).
Code : work/W3-R/r.cs (C# 5, un fil, priorité basse), construit à partir de la sémantique de work/W2-P1/p1.cs.
