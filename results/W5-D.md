# W5-D : double transposition par colonnes à ordres libres x clé périodique (recuit sur la carte)
**Hypothèse** : clé périodique p <= 16 (C-P ou C+P, std ou KRYPTOS, clé indexée par le clair ou par le chiffré) composée avec deux transpositions par colonnes à ordres libres, largeurs 9 à 14 chacune.
**Portée faite** : tranche (a) : 36 couples de largeurs, les deux étages en lecture directe (sens 0, mode direct), 4 formes x 2 modèles x 16 périodes = 4 608 configurations ; 32 768 chaînes x 24 000 pas chacune (3,6e12 évaluations) ; environ 26 h de carte.
**Témoins** : 105 retrouvés sur 108 à l'étalonnage (les 3 échecs en largeur 13) ; carte contre processeur : 5 000 notes, 0 écart.
**Alerte fixée avant** : 0 lettre connue incohérente ET quadgramme moyen > -5,2.
**Résultat** : 14 configurations atteignent 0 lettre incohérente (périodes 14 à 16 seulement). Trois lignes CANDIDAT, chacune vérifiée à part (verif_candidat.js) : 24 lettres sur 24, mais meilleures complétions des rangs de clé libres -6,83, -6,35 et -6,21 (anglais -4,2) ; témoin de même configuration retrouvé chaque fois. Cinq clairs complets : au mieux -6,51 hors mots connus (76 fenêtres). Aucun anglais.
**Verdict** : RIEN dans la portée. Recherche heuristique : ce n'est pas une exclusion exacte.
**Défauts du critère** : la moyenne compte les 18 fenêtres intérieures aux mots connus (-4,18), ce qui la gonfle ; le recuit est attiré par les états qui laissent des rangs de clé libres (peu de fenêtres fixées). Les trois fausses alertes en viennent.
**Non fait** : tranche (b), les 15 autres combinaisons de sens et de mode (73 728 configurations, environ 17 jours de carte). Chance estimée sous 0,05 % : accord de l'utilisateur requis.
Fichiers : work/W5-D/ (gpudouble.cs, runK4/double_results_a.txt, bilan_passe.txt, verif_candidat.txt).
