# W9-B : cellules vides testables, lot B (15 modeles, 25 cellules)

**Hypothese** : K4 = deux etages alignes dont l'un est un masque libre, un alphabet libre ou un tableau a mot-cle (QG), avec une cle periodique, progressive, Gromark, a cle courante ou numerique.

**Portee exacte** : B1 a B15 (voir work/W9-B/plan.md). Plafonds : B12a/b L<=24 et p<=12 ; B13 et B15 p<=12 ; B14 p<=15 ; B10 p<=14. Non couverts : QG type IV, AC>QG forme Var, flux sur un autre tableau, p/L au-dela. Tolerance : une erreur de lettre connue, et decalage +-1 du bloc 2.

**Essais** : de 1e2 a 1,8e11 systemes par chiffre selon le modele (B11 5,5e8, B12a 6e8, B14 1,8e11), sur K4 et 20 melanges.

**Temoins** : 45 chiffres plantes (encodeur separe, 24 lettres connues), un juste et un a une lettre fausse par modele, plus 3 decales. 41 retrouves au tag attendu ; 4 temoins fautifs (B3, B5, B6, B15) retrouves a la classe base, le test E3 etant trop faible pour voir l'erreur.

**Meilleur resultat contre le hasard** : aucun. B14 : 2 coincidences a p=15 (clair note -7,6, hasard), les melanges en donnent jusqu'a 2. B2, B5, B6, B11, B15 : K4 dans le bruit des melanges. Aucune alerte.

**Verdict** : MORTS : B10, B12a, B12b, B13, B14 ; B2, B5, B6, B11, B15 morts sur les p testables (B2 p<=9, B5/B6 p<=3, B11 p<=2, B15 p<=4), non testables au-dela. NON TESTABLE : B4. PEU DISCRIMINANT (rien a lfp>=4) : B1, B3, B7, B8, B9. Aucune cellule fermee en entier.

**Suites (speculatives)** : (1) B11/B15 aux grands p avec des contraintes supplementaires (mots du clair), seules a fermer ces bins. (2) B12a/b au-dela de L=24.

Fichiers : work/W9-B/resultats.md, analyse.txt.
