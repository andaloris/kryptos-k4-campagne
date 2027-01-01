# W4-K : mots de la sculpture empilés, avec une transposition

**Hypothèse** : K4 empile une ou deux couches à mot-clé tirées du vocabulaire de la sculpture, plus une transposition placée à n'importe quel rang. Suite de W3-K, limité aux trois clés de K1-K3.

**Portée exacte** (plan et liste figés avant le calcul : `work/W4-K/plan.md`, `mots.txt`)
- 132 mots-clés : tous les mots d'au moins 4 lettres des clairs de K1, K2, K3 et du morse, fautes d'origine comprises, plus une courte liste de noms liés à la sculpture (BERLIN, CLOCK, SANBORN, SCHEIDT, WEBSTER, WELTZEITUHR, LODESTONE…).
- Chaque mot à toutes ses phases ; Vigenère, Beaufort, Variante ; alphabet standard ou KRYPTOS : 5 220 couches.
- 1 ou 2 couches, transposition insérée avant, entre ou après.
- Transpositions : celles de W3-K (aucune ; rotations simples et doubles, largeurs 2 à 48 ; tous les ordres de colonnes, largeurs 2 à 8, 2 sens ; colonnes PALIMPSEST ; chaque permutation et son inverse).

**Essais** : 202 376 transpositions × 8,18 × 10⁷ empilements = 1,655 × 10¹³ configurations, 1 452 s sur 6 fils.

**Témoins plantés : 2/2 retrouvés** (double rotation avec une couche avant et une après ; colonnes inverses avec deux couches après).

**Meilleur résultat contre le hasard** : au mieux 9 lettres connues justes d'affilée sur 24, dans 4 configurations (2,9 attendues par hasard). 54 configurations à 8 lettres (76 attendues). Aucun passage 24/24. Les comptes suivent l'ordre de grandeur du hasard ; l'écart de 10 à 30 % vient de ce que les configurations ne sont pas indépendantes.

**Verdict** : MORT dans la portée.

**Limites** : les clairs de K1-K3 sont cités de mémoire ; un mot absent de la liste n'est pas couvert ; pas de troisième couche (faite seulement pour les trois clés de K1-K3, W3-K).

**Suites (spéculatives)** : aucune sur cette voie. Les empilements de clés connues sont épuisés pour ces transpositions ; rester sur les clés inconnues.

Code : `work/W4-K/stack2.cs`, sorties `temoin_log.txt` et `k4_log.txt` (session principale).
