# W9-E : empilement guidé par les curiosités (17/12/2026)

**Hypothèse** : un empilement aligné (2-3 étages) fabrique ensemble les curiosités C1, C3, C4 de K4.

**Portée exacte**
- Marche 1 (E39) : deux clés périodiques libres, p1, p2 <= 52, test exact, 27 jeux.
- Marche 2 (E41, plan2.md) : statistiques fixées avant simulation ; 88 sous-familles x 200 000 chiffrés. Famille F1 de W9-I : clé périodique à indexation mélangée (décimation mod 97/98/99, rotations K3).

**Essais** : 161 668 cases (marche 1) ; 1,76e7 chiffrés simulés ; F1 : 1,78e9 systèmes.

**Témoins** : marche 1 7/7 ; F1 3/3. En simulation, la famille plantée sort 3e et 10e sur 88, mais 45e et 78e pour les périodiques : la méthode ne voit PAS les structures périodiques.

**Meilleur résultat contre le hasard**
| Famille | Rapport de vraisemblance | Exclue ? |
|---|---|---|
| Clé interrompue par mot, Beaufort | 5 500 | E31 |
| Période 7, Beaufort std | 3 900 | E2 |
| Beaufort, clé sur 4 ou 6 lettres | 1 700, 1 400 | oui : K4 en demande 12 |
| Beaufort, clé sur 12 lettres | 710 | non, seule C3 joue |

Marche 1 : aucune case à 3 vérifications ou plus cohérente pour K4. Une vraie période 7 rend le motif C1 seulement 3 fois plus probable. F1 : une classe à 3 vérifications (écho de C3), clair -7,72. Aucune alerte.

**Verdict** : MORT dans la portée. Les familles qui expliquent le mieux les curiosités sont déjà exclues ; la seule vivante ne reproduit que C3. Les curiosités ne désignent rien : bruit.

**Suite (spéculative, non retenue)** : Beaufort std à clé sur 12 lettres, notée par la langue (~1 h, ~0,1 %) : trop de liberté par lettre.
