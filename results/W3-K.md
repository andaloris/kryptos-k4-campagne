# W3-K : clés de K1-K3 empilées, avec une transposition

**Hypothèse** (question de l'utilisateur) : K4 réutilise les méthodes des niveaux précédents en les empilant. 1 à 3 couches à clé connue, plus une transposition placée à n'importe quel rang de la pile.

**Portée exacte**
- Couches : clés PALIMPSEST, ABSCISSA, KRYPTOS, toutes phases ; Vigenère, Beaufort, Variante ; alphabet standard ou KRYPTOS : 150 couches possibles, prises 1, 2 ou 3 à la suite (répétitions permises).
- Transposition insérée après les m premières couches (m = 0 à k). Une couche avant la transposition suit la position du clair, une couche après suit celle du chiffré.
- Transpositions : aucune ; rotations de grille simples et doubles à la manière de K3, largeurs 2 à 48, 2 sens ; tous les ordres de colonnes en largeur 2 à 8, 2 sens de lecture ; colonnes par la clé PALIMPSEST ; chaque permutation et son inverse.

**Essais** : 202 376 transpositions distinctes × 13 567 800 empilements = 2,746 × 10¹² configurations, 630 s sur 3 fils.

**Témoins plantés : 2/2 retrouvés** (double rotation avec 3 couches dont une avant la transposition ; colonnes inverses largeur 6 avec 2 couches), sur un jeu réduit de 6 266 transpositions, même code.

**Meilleur résultat contre le hasard** : au mieux 8 lettres connues justes d'affilée sur 24. Attendu par hasard : 12,6 configurations à 8 lettres ; observé : 8. Aucun passage 24/24. La clé étant entièrement connue, une configuration passe par hasard avec une probabilité de 26⁻²⁴ : le test ne produit pas de bruit.

**Verdict** : MORT dans la portée.

**Limites** : trois mots-clés seulement ; transpositions limitées à la liste ci-dessus ; lien strict entre position et clé (pas de clé décalée par mot ni de nulles).

**Suites (spéculatives)** : même test à deux couches avec une liste élargie de mots de la sculpture ; empilements raisonnés à partir des procédés exacts de K1 à K3.

Code : `work/W3-K/stack.cs`, sorties `temoin_log.txt` et `k4_log.txt` (session principale).
