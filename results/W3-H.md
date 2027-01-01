# W3-H : Hill 4x4 résolu dans le sens du déchiffrement

**Hypothèse** : K4 = Hill 4x4, affine ou linéaire, lettre claire i ↔ lettre chiffrée i, seul ou avec une couche de type K1/K2 appliquée avant (interne) ou après (externe).

**Pourquoi maintenant** : W1-C avait laissé le Hill 4x4 affine « sous-déterminé » en n'utilisant que les blocs complets (16 équations pour 20 inconnues). Dans le sens du déchiffrement, X = D·Y + b, chaque lettre claire connue donne une équation sur une seule ligne de D, car son bloc chiffré est connu en entier. Les 24 lettres donnent donc 24 équations pour 20 inconnues (5 à 7 par ligne pour 5 inconnues) : le test devient discriminant.

**Portée exacte** : 4 phases de bloc ; alphabets standard ou KRYPTOS côté clair et côté chiffré ; affine et linéaire ; sans couche, ou couche Vigenère / Beaufort / Variante, alphabet standard ou KRYPTOS, clés PALIMPSEST, ABSCISSA, KRYPTOS, toutes phases de clé, externe ou interne. Résolution exacte par Gauss modulo 2 et modulo 13.

**Essais** : 9 632 systèmes sur K4.

**Témoins plantés : 3/3 retrouvés** (sans couche ; couche externe Beaufort KRYPTOS ABSCISSA ; couche interne Vigenère PALIMPSEST, linéaire). Clair exact, notes −4,28 à −4,31 par quadgramme, matrice inversible.

**Meilleur résultat contre le hasard** : 0 système cohérent sur K4. Sur 300 chiffrés mélangés : 0,007 système affine cohérent par chiffré en moyenne, 0 linéaire.

**Verdict** : MORT dans la portée. Lève le « sous-déterminé » de W1-C pour le Hill 4x4.

**Limites** : lien positionnel lettre à lettre (pas de transposition) ; couches limitées aux trois clés listées ; Hill 5x5 et plus reste sous-déterminé (25 inconnues ou plus pour 24 équations).

**Suites (spéculatives)** : Hill 4x4 après une transposition simple (décimation, colonnes étroites), avec le même solveur.

Code : `work/W3-H/hill4.js`, sortie `work/W3-H/hill4_log.txt` (17 s, session principale).
