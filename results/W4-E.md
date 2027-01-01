# W4-E : empilement raisonné à partir des procédés exacts de K1-K3

**Établi** (sources : `work/W4-E/sources.md`)
- K1 et K2 : Vigénère sur l'alphabet KRYPTOS, clés PALIMPSEST et ABSCISSA. La feuille de K1 porte « PALIMPCEST », ce qui explique le Q de IQLUSION (rapporté). Pour K2, Sanborn a annoncé le 19/04/2006 un S omis dans le chiffré : la fin se lit « X LAYER TWO ».
- K3 : on prouve ici, par calcul, que c'est une décimation exacte. On a clair[i] = chiffré[192·i mod 337] pour i = 1..336. Les grilles 42×8 puis 14×24 des feuilles de Sanborn donnent 42·14 ≡ 192⁻¹ mod 337. Le « ? » reste hors de la transposition.
- Panneau : K3 + « ? » + K4 = 434 = 14 × 31.
- Scheidt (2015) : K4 a « plus d'un étage » et un masque.

**Hypothèses** (plan déclaré avant le calcul : `work/W4-E/plan.md`)
- H1 : le procédé de K3 remis à l'échelle. Décimation mod 98 ; avec le « ? » (98 cases), décimation mod 99 et rotations de grilles pleines.
- H2 : lecture par colonnes de la grille 14×31 du panneau.
- H3 : clé qui repart à chaque ligne (largeurs 2 à 49 et 31 décalée), inconnue (p ≤ 16) ou connue, et mots-clés de K1-K3 qui changent par ligne.
- H4 : 1 à 3 couches PALIMPSEST, PALIMPCEST, ABSCISSA ou KRYPTOS, plus une clé périodique inconnue, sur ces transpositions.
- H5 : clé courante tirée des textes de K1-K3.

On ne trouve publiée aucune tentative couvrant ces cas (gist de 2023 : décalage 192 de K3 seulement).

**Essais** : 316 transpositions-indexations (24 déjà dans E6/E23). Clé inconnue : 1,39·10⁶ systèmes. Clés connues et clé courante : 1,38·10¹⁰ configurations.

**Témoins** : 6 sur 6 retrouvés, au moins un par hypothèse.

**Résultat contre le hasard** :
- Clé inconnue : 0 compatible sur K4 et 0 sur 20 chiffrés mélangés (maximum 0).
- Clés connues : 0 passage 24/24, pour 1,5·10⁻²⁴ attendu par hasard.

**Verdicts** : H1 à H5 MORTS dans la portée.

**Suites (spéculatives)** :
1. K3 étant une décimation mod N+1, essayer une décimation à pas inconnu sur K4 combinée à un masque monoalphabétique (solveur de W3-M).
2. Lire le PDF de Bean (HistoCrypt 2021) quand un extracteur sera disponible ; c'est à faire par W4-L.
