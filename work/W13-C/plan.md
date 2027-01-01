# W13-C — plan (écrit le ven. 18/12/2026 à 17:19:52, heure lue par `date` sur pc-utilisateur)

Piste de réflexion : carte des « superpositions » encore possibles pour K4. AUCUN calcul sur le chiffré K4.

## Lu avant d'écrire
K4_BRIEF.md (E1-E48, L1-L5, C1-C4, hypothèses partagées), work/W7-C/carte.md (modèle de forme),
work/W4-L/litterature.md (31 lignes). Lu ensuite pour préciser les portées : results/W2-P3, W5-D, W6-O, W7-C,
W12-T, W3-C, W1-C, et le journal (vagues 10-13) au besoin.

## Découpage
1. Section A1 (trois étages alignés, 12 étages de W7-C, 1 728 triplets) : pas de liste exhaustive à la main.
   Un programme `compter_triplets.js` (fichier, en-tête, sortie `triplets_compte.txt`) applique des règles de
   réduction écrites dans la carte (absorption par Q, fusion de deux flux sur un même tableau, M aux extrémités,
   W∘W, N∘N, AC en dernier -> R4, etc.) puis un décompte d'inconnues contre 24 contraintes, et range chaque
   triplet dans une classe. Seules les classes restantes sont détaillées.
   Aucun accès au chiffré : le programme ne manipule que des étiquettes d'étages et des comptes d'inconnues.
2. Section A2 (un étage T qui déplace) : table par motif (A-T, T-A, A-T-A, T-A-T, A-A-T, T-A-A) x famille de T
   (colonnes libres / à mot-clé, double colonnes, routes, rail, décimations, rotations, Myszkowski, AMSCO).
   État d'après E6, E10, E15, E16, E18, E22-E27, E29, E31(B), E48, L2-L5 et table W4-L.
3. Section A3 (blocs / fractionnement x étage aligné ou T) : d'après E12, E14, E19, W1-C, W3-C, table W4-L.
4. Section B (superposition physique) : E7, E13, E29, E31(C), E33 ; ce qui reste.
5. Section C (K4/K5 en profondeur) : note sous E17, results/W2-P3 ; ce qu'on peut préparer sans K5.
6. Cases déjà attribuées, placées sans traitement : W13-K (V-T-V, T de W5-C), W13-S (somme de 3-4 clés
   périodiques libres alignées, même tableau), W5-D (double colonnes 9-14 par recuit, en cours).
7. Décompte par état, classement des cases VIDE ET TESTABLE (plausibilité x testabilité / coût), fiche
   results/W13-C.md (< 300 mots).

## Règles suivies
- Un empilement se juge sur la cohérence exacte aux 24 lettres et contre des mélanges, jamais sur la lisibilité
  qu'atteint un optimiseur.
- A priori faible pour tout ce qui contient un étage T (hypothèse partagée : lettre i en face de la lettre i).
- Plausibilité 1-3 justifiée seulement par des sources du dossier.
- Écriture seulement dans work/W13-C/ et results/W13-C.md. Trois fils au plus, quelques secondes de processeur.
