# W8-B : clés « arithmétique d'horloge »

**Hypothèse.** La clé de K4 est une suite courte de la position i (0 à 96), un seul étage, tableau standard ou KRYPTOS. A priori 0,1 %. Jamais testée en public.

**Portée exacte.** B1 polynôme degré 3 ; B2 dents de scie (linéaire m 27-120, quadratique m 2-60) ; B3 puissance ; B4 congruence linéaire m 26-128 ; B5 Fibonacci m 27-128 ; B6 partie entière ; B7 polynôme degré 2 avec masque libre. 12 flux (8 pour B1 et B7, P−C double emploi). Cohérence exacte sur les 27 jeux de W6-F.

**Essais** (suites × flux sur K4) : B1 3,7e6 ; B2a 6,9e6 ; B2b 4,0e7 ; B3 8,2e6 ; B4 8,2e8 ; B5 8,4e6 ; B6 2,3e7 ; B7 17 576 polynômes × 4 configurations × 27 jeux. Environ 9e8, une minute de calcul. Plan daté 23:31.

**Témoin retrouvé.** Oui, 14 sur 14 (sans erreur et avec une lettre chiffrée fausse, pour chaque famille ; B7 4 sur 4).

**Meilleur résultat contre le hasard.** Aucune suite cohérente sur K4. Lettres justes sur 24, K4 contre maximum des 20 mélanges : B1 9/9 ; B2a 8/10 ; B2b 10/10 ; B3 9/9 ; B4 11/11 ; B5 8/10 ; B6 7/9. K4 reste dans le bruit. B7 : 0 système cohérent sur K4 et sur 80 cas mélange × configuration, donc testable (faux positifs 0 %).

**Verdict.** B1 à B6 : MORT dans la portée. B7 : MORT dans la portée (le masque absorbe a0 : 676 polynômes effectifs). Les suites équivalentes sont comptées à part.

**Suites (spéculatives).**
1. Deux étages : polynôme ou congruence, puis clé périodique courte.
2. B4 avec m supérieur à 128.
