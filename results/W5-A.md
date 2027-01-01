# W5-A : audit croisé de six exclusions « exhaustives »

**Hypothèse** : un de nos programmes exhaustifs manque une vraie solution dans un coin de sa portée. Aucun calcul sur K4.
**Portée** : 18 chiffrés-témoins (3 par exclusion), chiffreur/déchiffreur Node écrits à part d'après les fiches (`work/W5-A/lib.js`, `temoin_*.js`), clairs de 97 lettres (contrôle + un second). Chaque témoin se déchiffre avec mon déchiffreur.

| Excl. | Témoins (coin) | Verdict |
|---|---|---|
| E2 | p=16 KRYPTOS C+P ; p=14 Variante ; p=48 std | RETROUVÉ, RETROUVÉ, RETROUVÉ* |
| E15 | w16 T bas-haut ordre décroissant KRYPTOS C+P p16 ; w15 inverse std C+P clé/chiffre ; w12 T KRYPTOS C-P p15 | RETROUVÉ ×3 |
| E16 | (8,8) décroissants subst entre ; (2,8) subst après ; (7,8) inverses subst avant | RETROUVÉ ×3 |
| E18 | w17 T décroissant ; w17 inverse ; w17 T 3e avant la fin | RETROUVÉ ×3 |
| E20 | M1 p=45 KRYPTOS ; M4 p=9 ; M5 L=66 | RETROUVÉ ×3 (cohérents) |
| E22 | Myszkowski w8 ABSCISSA ; AMSCO w8 ; spirale w48 | RETROUVÉ ×3 |

**Réserves**
- E2 : aucun programme E2 conservé. p<=16 via `p1.exe` largeur 1 ; p=48 via `mask.py` M1 (surensemble). Périodes 17-52 : NON TESTABLE à la lettre.
- E15-1, E18-1, E18-3 : reprise pré-remplie, seule la tâche du témoin tourne (programme intact).
- E22 : `r.cs` sans option ct= ; copies d'une seule ligne modifiée.
- Clair inexact pour E15-2, E18-2, E16-1, E22-1 (colonnes ou lettres de clé hors cribs) : configuration signalée, pas un manque.
- E20 : seulement « cohérent » ; p=45 sous son seuil de testabilité.

**Écarts de convention** : aucun.

**Verdict global** : aucun témoin manqué, aucune exclusion à rouvrir (E2 non auditable pour p>16).
