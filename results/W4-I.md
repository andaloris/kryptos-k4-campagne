# W4-I : décodage des deux familles survivantes de W3-I (inverse x période 16), largeurs 21 et 25

**Hypothèse** : K4 appartient à l'une des deux familles (w21 : 30 lignes, 1,3e10 permutations ; w25 : 35 lignes, 9,2e13). Test : pour chaque ligne, recherche locale (échanges de colonnes libres de même type, perturbations, 20 redémarrages x 30 itérations) maximisant la note moyenne par quadgramme ; clé déduite des cribs.

**Portée** : heuristique, pas exhaustive. K4 : 65 lignes, 9,8e6 évaluations. Code : `work/W4-I/w4i.cs`, identique à `p1.exe decode` (témoin B de W2-P1 : mêmes notes -4,187/-4,229/-4,231 ; 600 comparaisons rapide/exacte sans écart).

**Témoins** (mode 1, KRYPTOS C-P, clé par le chiffré, p=16, ordre aléatoire) : 8 en w21, 8 en w25 (dont 3+3 « régime K4 », 16 clés toutes couvertes par les cribs ; w25t3 et w25t5 : recherche partielle).
- Détection : la vraie ligne sort à 24/24 avec une note de -3,97 à -4,28 dans les 16 témoins (16/16).
- Reconstruction exacte du clair : 1/16 seulement (w21c3). Les autres donnent 32 à 91 lettres justes sur 97, car des lignes voisines et des ordres de colonnes libres produisent des fragments tout aussi anglais. La note ne distingue donc pas la vraie ligne de ses voisines.
- Fausses lignes : médiane -4,4 à -5,9. Meilleures fausses lignes hors voisines : -4,3 à -4,7.

**K4** (aucune ligne n'a de clé inconnue) :
- w21 : meilleure note moyenne -6,674 (totale -627,4), 24/24 cribs, texte illisible. Toutes les lignes entre -6,77 et -6,67.
- w25 : meilleure -6,540 (totale -614,8), 24/24 cribs, texte illisible. Toutes entre -6,66 et -6,54.
- Repères : anglais -4,2, hasard -8,3, seuil -5,2. Aucun candidat.

**Verdict** : w21 MORT, w25 MORT, au sens heuristique (un recuit manqué n'est pas exclu, mais les témoins de même structure sont tous détectés à -4,3 ou mieux contre -6,5 à -6,7 pour K4). Les « survivants » de W3-I étaient du hasard.

**Suites (spéculatives)** : (1) largeurs 26-32, qui demandent un autre algorithme que le DFS par classes ; (2) pour les familles à clé entièrement déduite, un décodeur par énumération des seules classes <= 3e6.
