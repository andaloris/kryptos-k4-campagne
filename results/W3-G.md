# W3-G : recuit simulé sur carte graphique, colonnes larges

**Hypothèse** : K4 = clé périodique (p = 1 à 16 ; C−P et C+P ; alphabets standard et KRYPTOS ; clé suivant le clair ou le chiffré) composée avec une transposition par colonnes en mode T, largeurs 17 à 22, 2 sens de lecture.

**Méthode** : recuit sur l'ordre des colonnes, 32 768 chaînes × 6 000 pas par configuration, noyau OpenCL sur la Radeon RX 6700 XT (environ 4 × 10⁷ évaluations par seconde, soit à peu près 6 fois le processeur entier). La clé est déduite des lettres connues. Note = somme des quadgrammes − 12 par lettre connue incohérente ; une lettre dont la clé est inconnue compte −4,8.

**Validation** : 2 500 notes comparées entre carte graphique et processeur, 0 écart. Témoin de largeur 20 retrouvé exactement en 12,5 s. Témoin de largeur 26 NON retrouvé avec ce budget.

**Essais** : 1 536 configurations (6 largeurs × 2 sens × 4 combinaisons × 2 modèles × 16 périodes), environ 3 × 10¹¹ évaluations.

**Résultat** : 0 candidat (critère : 0 incohérence ET note moyenne > −5,2). Un seul résultat sans incohérence (largeur 21, −6,08) : pas de l'anglais.

**Limites, à lire avant de citer ce résultat**
- Méthode heuristique : la puissance n'est établie que sur UN témoin (largeur 20). Ce n'est pas une exclusion.
- La note récompense les lettres à clé inconnue (−4,8, mieux que du hasard). Les « meilleures notes » brutes (jusqu'à −4,19) viennent de là et de textes à 1 à 7 incohérences : elles ne sont pas comparables à l'exhaustif et ne signalent rien.
- En largeur 17, l'exhaustif (W3-A) trouve 16 342 états cohérents, au mieux à −6,6 ; le recuit ne les rapporte pas, car il leur préfère des états incohérents mieux notés. Une vraie solution anglaise (vers −4,2, sans incohérence) resterait le maximum de la note.

**Verdict** : aucun candidat ; CURIOSITÉ nulle ; exclusion non prouvée.

**Suites** : mesurer la puissance sur au moins 5 témoins par largeur (17 à 30) ; corriger la note (pénalité plus forte, lettres inconnues neutres).

Fichiers : `work/W3-G/gpuanneal.cs`, `work/W3-G/runK4/gpu_results.txt`.
