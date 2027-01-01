# W7-C — plan déclaré AVANT tout calcul sur K4 (14/12/2026, ~23:00)

## Hypothèse
K4 = deux étages de substitution qui gardent la lettre i en face de la lettre i. Chance a priori : 0,5 %.
La carte des 144 paires ordonnées est dans carte.md (faite sans calcul sur K4).

## Conventions communes (les six tests)
- Chiffrés : K4 + les 20 premiers mélanges de work/W6-F/melanges.txt (lignes 2 à 21). Même code, mêmes jeux.
- Jeux : les 27 de work/W6-F/jeux.json. Indice de clé t(j) = j pour j < 63, j + delta pour j >= 63 (convention W6-F :
  le décalage est supposé juste avant le bloc 2). Les références d'autoclé (j − L) se font en positions gravées.
  Limite déclarée : pour delta ≠ 0 et une autoclé qui enjambe le trou, le modèle n'est qu'approché.
- Retrait d'une lettre (jeux 1-24) : la lettre devient inconnue (pas de contrainte), et dans les chaînes d'autoclé on la
  traverse comme une inconnue.
- Coïncidence = système cohérent sur au moins un jeu. Coïncidences DISTINCTES = paramètres du modèle (sans le jeu).
- Candidat = cohérent ET clair entier fixé ET quadgrammes >= −5,2 (anglais −4,2) : arrêt immédiat. Score : log10 des
  comptes de work/W2-P4/quadgrams.txt, plancher log10(0,01/total), moyenne par quadgramme (convention W6-F).
- Systèmes cohérents qui ne fixent pas tout le clair : comptés, comparés aux mélanges (rang de K4 sur 21).
- Témoins : chiffrés plantés avec enc.js (moteur de chiffrement écrit à part des solveurs), clair de contrôle anglais
  de 97 lettres portant les 24 lettres connues. Pour chaque test : un témoin juste (doit sortir au jeu de base) et un
  témoin avec une lettre chiffrée connue fausse (doit sortir au jeu qui retire cette lettre, pas à la base).

## Les six tests (portée exacte)
T1 {V, RK} — clé courante de la sculpture + clé périodique. Fenêtres de 97 lettres de work/W6-R/textes.txt (42 textes,
   endroit et envers). RK : Vig/Beau/Var, tableau std ou KRYPTOS ; V : Vig (≡ Var pour le test) ou Beau, tableau std ou
   KRYPTOS ; deux ordres ; p = 1 à 26. Test exact : résidu périodique.
T2 {V ou G, AC} — autoclé par le chiffré + clé périodique ou progressive. L = 1 à 96 ; formes 3 × 3.
   (a) V(β) puis AC(α), α, β ∈ {std, KRYPTOS} ; (b) AC puis V sur le même tableau. p = 1 à 26, d = 0 (périodique) ou
   d libre (progressive). Système linéaire exact sur Z26 (élimination mod 2 et mod 13).
T3 {M, RK} — masque libre + clé courante. Mêmes fenêtres que T1. M→RK : σ(P) = résidu (2 formes distinctes sous masque),
   RK→M : σ⁻¹(C) = résidu (2 formes), tableau std ou KRYPTOS. Test exact : fonction injective.
T4 {V, AP} — autoclé par le clair + clé périodique, même tableau (std ou KRYPTOS), L = 1 à 96, formes 3 × 3, deux ordres,
   p = 1 à 16. Chaînes de décalage L éliminées exactement, puis système linéaire sur Z26.
T5 {V, GR} — Gromark ACA base 10 (k_n = k_{n−L} + k_{n−L+1} mod 10), amorces de 2 à 5 chiffres (111 100), flux en
   Vig/Beau/Var, tableau std ou KRYPTOS ; V comme T1 ; deux ordres ; p = 1 à 26. Résidu périodique exact.
T6 {M, GRID} — masque libre + clé ligne + colonne : k(t) = a[(t+o) mod w] + b[⌊(t+o)/w⌋], w = 2 à 48, o = 0 à w−1,
   tableau std ou KRYPTOS, deux ordres (masque avant : σ(P) + k = C ; masque après : P + k = σ⁻¹(C)). Système linéaire
   exact + injectivité du masque.

## Amendement (23:45, après les témoins, AVANT tout calcul sur K4)
Les témoins T6 montrent que {M, GRID} n'est pas testable : ~98 % des 4 700 systèmes sont cohérents sur un chiffré
quelconque et aucun n'atteint log10(1/FP) >= 4 (≥ 26 inconnues pour 24 contraintes). La case passe en NON TESTABLE dans
carte.md. T6 n'est lancé que sur les 20 mélanges, pour mesurer cette non-testabilité (pas sur K4).
Remplaçant (rang 7 du classement) : T7 {AC, AC}, deux autoclés par le chiffré, L1, L2 = 1 à 96, formes 3 × 3, tableaux
std/KRYPTOS pour chacune (332 k systèmes), aucune inconnue hors amorces : test exact. Jeux 0-24 (delta sans objet).
Critère « testable » commun : log10(1/FP) >= 4 (FP = taux de faux positifs du système, calculé par rang).

## Essais prévus (comptés par les programmes, écrits dans tN_out.txt)
T1 ~8e5 systèmes × 26 p ; T2 ~1,8e5 systèmes ; T3 ~1,4e5 ; T4 ~5,5e4 ; T5 ~5,3e6 × 26 p ; T6 ~4,7e3 ; chacun × 27 jeux
× 21 chiffrés. Aucun calcul de plus de 30 minutes.

## Critère
HIT : cohérent sur un jeu + clair entier fixé + quadgrammes >= −5,2 et lisible. CURIOSITÉ : K4 au rang 1 sur 21 pour un
compte de coïncidences distinctes, avec sa probabilité corrigée (6 tests). Sinon : MORT dans la portée.
