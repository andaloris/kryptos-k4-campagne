# W3-A : transposition par colonnes, largeur 17, exhaustif

**Hypothèse** : K4 = clé périodique (p ≤ 16 ; C−P et C+P ; alphabets standard et KRYPTOS ; clé suivant le clair ou le chiffré) composée avec une transposition par colonnes de largeur 17, tous les ordres, 2 sens de lecture, T et son inverse. Suite directe de W2-P1 (largeurs 12 à 16).

**Portée exacte** : largeur 17 complète (17! ordres par sens et par mode). La largeur 18, déclarée au départ, a été RETIRÉE le 13/12 : une vingtaine d'heures de calcul pour un test qui ne discrimine plus.

**Méthode** : `p1.exe` de W2-P1, inchangé (séparation-évaluation validée contre l'énumération naïve, témoins A et B retrouvés).

**Essais** : 3,6 × 10¹¹ nœuds. Mode T : 4 080 tâches par sens. Mode inverse : recherche par classes.

**Résultat**
- Mode T, sens 0 : 8 520 compatibles. Mode T, sens 1 : 7 822. Mode inverse : 0 dans les deux sens.
- Déchiffrement de tous les compatibles des largeurs 12 à 17 : 16 516 lignes, 0 incohérence.
- Meilleure note : −6,595 par quadgramme (anglais ≈ −4,2 ; hasard ≈ −8,3). Aucun texte lisible.

**Meilleur résultat contre le hasard** : les 16 342 compatibles de la largeur 17 sont presque tous en période 15 ou 16, là où 24 lettres connues ne contraignent presque plus la clé. C'est le niveau attendu par hasard ; aucun ne se détache.

**Verdict** : MORT pour la largeur 17.

**Enseignement** : à partir de la largeur 17, l'exhaustif ne sert plus à exclure par cohérence seule, il produit une liste à noter. Pour les largeurs supérieures, il faut une recherche guidée par la note (recuit) dont la puissance est mesurée sur témoins.

Fichiers : `work/W2-P1/run/` (points de reprise, compatibles, `summary.txt`), `work/W2-P1/decode17_log.txt`.
