# W7-C : deux étages de substitution alignés (carte + 6 tests)

**Hypothèse** : K4 = deux étages qui gardent la lettre i en face de la lettre i. Plan : work/W7-C/plan.md.

**Carte** (work/W7-C/carte.md, 12 étages dont N = clé de chiffres ajoutée, 144 cases) : 10 couvertes, 13 équivalentes à un étage, 25 non testables, 96 vides et testables (carte_compte.txt). {M, GRID} s'est révélé NON TESTABLE (environ 98 % des 4 700 systèmes cohérents sur les mélanges, res/T6_*). Il est remplacé par {AC, AC}.

**Portée exacte** (27 jeux, K4 contre 20 mélanges) :
- T1 {V, RK} : fenêtres de la sculpture, p 1-24.
- T2 {V ou progressive, AC} : L 1-96, p 1-26.
- T3 {M, RK} : masque libre, deux côtés.
- T4 {V, AP} : même tableau, L 1-96, p 1-16.
- T5 {V, Gromark base 10} : amorces de 2-5 chiffres, p 1-24.
- T7 {AC, AC} : L1, L2 1-96.

Tableaux std et KRYPTOS, toutes les formes, les deux ordres.

**Essais** : 1,0e6 / 2,2e6 / 1,7e5 / 6,6e5 / 5,3e6 / 3,3e5 systèmes, × périodes × jeux (res/*_essais.txt).

**Témoins retrouvés** : oui, 14/16 (tem/verif.txt). Les deux échecs sont T6 : pas de discrimination, comme attendu.

**Meilleur contre le hasard** (analyse.txt, systèmes testables = log10(1/FP) ≥ 4) :
- T1 : K4 25, mélanges 3-39 (rang 4/21), tous avec une erreur, aucun au jeu de base.
- T2 : 1 contre 0-4.
- T3 : 0 partout.
- T4 : 0 contre 0-1.
- T5 : 36 contre 17-159 (rang 18).
- T7 : 2 contre 0-4 (rang 2, n = 3 lettres seulement).

Meilleur clair fixé : −5,69, dans le bruit (mélanges −5,34 à −5,91). Aucune alerte ≥ −5,2.

**Verdict** : MORT dans la portée pour les six tests. Les systèmes trop peu contraints (grands L, grandes p) restent non testables.

**Suites (spéculatives)** :
1. {N, AC} et {RK, AC} : exacts et peu coûteux.
2. {G, V} et {RK, RK} : à faire si l'on veut épuiser les paires à clés connues.
