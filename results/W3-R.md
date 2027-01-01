# W3-R - Clé périodique x transposition structurée (hors colonnes simples)

**Hypothèse** : clé périodique (p 1..16 ; C-P, C+P ; alphabets std, KRYPTOS ; indexée par le clair ou le chiffré) composée avec une transposition de 97 lettres : décimation, palissade, routes de grille, double rotation, Myszkowski, AMSCO.

**Portée réellement couverte** (plan : work/W3-R/plan.md ; code : r.cs) :
- (a) décimations, (b) palissades, (d) doubles rotations : intégralement déjà dans E6 (même ensemble de permutations, vérifié par recoupement), donc RETIRÉES de la portée (rejouées : 0 compatible).
- (c) routes (raster, spirales dedans/dehors, diagonales ; 4 coins ; largeurs 2-48 ; 2 masques de grille ; indexation lignes/colonnes) : 15 049 permutations distinctes, 14 187 nouvelles vs E6.
- (e) Myszkowski largeur 2-8 (552 211 motifs avec égalité, 2 sens) : 2 208 612 nouvelles.
- (f) AMSCO largeur 2-8 (tous ordres, départ 1 ou 2, 2 sens) : 369 648 nouvelles.
- Total : 2 592 447 permutations nouvelles (inverses comprises) x 128 = 3,3e8 configurations.

**Témoins plantés** : oui, 12/12 (2 par famille, T et inverse, 4 combinaisons alphabet/forme, les deux modèles) : permutation, clé et clair exacts retrouvés, rang 1 par note.

**Résultat K4** : 0 configuration compatible (0 aussi sur la partie E6 rejouée). Aucun candidat.

**Hasard** : 20 chiffrés mélangés : 0 compatible en moyenne (max 0). Cohérent : une compatibilité à 24 cribs est très improbable par hasard sur ces ensembles ; le balayage est donc aussi un test sans bruit.

**Verdict** : MORT dans la portée.

**Suites (spéculatives)** : (1) variantes de lecture non couvertes (routes sur grilles à cases vides au milieu, AMSCO largeur 9+, Myszkowski largeur 9+, mélanges de deux routes) ; (2) abandonner les transpositions « géométriques » simples et revenir à la piste du masque/clé non périodique.
