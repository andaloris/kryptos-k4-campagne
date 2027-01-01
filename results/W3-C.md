# W3-C : chiffres par blocs, digraphiques, fractionnés (positionnel, seuls)

**Hypothèse** : K4 = Hill / carrés (2 ou 4) / bifide / trifide, sans couche K1/K2, lettre claire i ↔ chiffrée i. Le reste (97 = 2·48+1 = 3·32+1) est loin des cribs : sans effet sur les verdicts. Recoupe W1-C (fiche déjà existante) ; code réécrit indépendamment (Gauss exact mod 2/13, CSP maison, sans z3).

**Portée exacte / essais** (réels 1 340)
- Hill n=2,3 : alphabets {std,KRYPTOS}², toutes phases, linéaire/affine : 40 systèmes (22 équations pour 4+2 inconnues ; 21/21/18 pour 9+3).
- Carrés, règle du rectangle : 2-carrés H/V, 4-carrés (carrés clairs std, KRYPTOS ou libres), 2 ordres de sortie, 2 phases, 5×5 et 6×6, demi-digrammes inclus : 40 CSP exacts.
- Trifide 3×3×3, bifide 6×6, bifide 5×5 : périodes 2-20, tous décalages de bloc, + message entier, 2 sens : 3×420 = 1 260.

**Témoin retrouvé : oui.** Hill 16/16 (clé exacte) ; carrés 120/120 ; trifide et bifide6 12/12 (déchiffrement des 24 cribs juste). Équations vérifiées contre un chiffrement indépendant. Hasard : 2 000 (Hill) + 4 000 (carrés) + 42 000 (frac.) chiffrés mélangés.

**Meilleur résultat vs hasard** : seul survivant, 4-carrés libres, phase 0 (4/4 variantes ; phase 1 morte) : 48 équations, 33 classes, 8-12 lettres placées par carré sur 26, donc quasi tout libre. Compatible, mais SAT sur 566/800 (71 %) des chiffrés mélangés : aucun pouvoir discriminant. Digrammes connus reproduits explicitement ; clair non déterminé, pas de déchiffrement.

**Verdicts**
- Hill 2×2 et 3×3 (affine inclus, alphabets mixtes) : MORT (40/40 incohérents mod 2).
- 2-carrés H et V : MORT (16/16). 4-carrés à carrés clairs std ou KRYPTOS : MORT (16/16, conflits de coordonnées).
- 4-carrés à 4 carrés libres, phase 0 : OUVERT (sous-déterminé). Écart avec W1-C, qui le donnait mort ; ici une solution explicite le contredit.
- Trifide, bifide 6×6 : MORT (840/840 ; 19 périodes tuées, 0 restante). Bifide 5×5 : impossible (26 lettres).
- HIT : aucun.

**Suites (spéculatives)** : (1) recuit quadgrammes sur le 4-carrés libre phase 0 sous les 11 digrammes imposés ; (2) bifide/trifide avec cribs décalés (lien lettre à lettre non garanti).
