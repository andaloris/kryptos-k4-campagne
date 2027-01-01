# W6-O — regard neuf : hypothèses implicites et familles non couvertes (14/12/2026)

Aucun candidat. Trois petits diagnostics (D1-D3, plan déclaré avant : `plan.md`, programmes `diag.js`, `diag2.js`,
sorties `diag_out.txt`, `diag2_out.txt`) ; tous les témoins sont retrouvés, et K4 reste au niveau du hasard partout.

## 1. Hypothèses implicites partagées par les exclusions

| # | Supposition | Ce que disent les sources | Ce qui tombe si elle est fausse |
|---|---|---|---|
| H1 | Les lettres connues sont aux positions 22-34 et 64-74 du CLAIR | Kobek (PRIMAIRE, 2025) : segments « à leur place », longueur exacte. Solide. | Tout. |
| H2 | La lettre claire i est EN FACE de la lettre chiffrée i | Plus solide que ne le dit le brief. NYT 2010 (rapporté par NBC/PBS) : « the 64th through 69th [letters] in the final series on the sculpture read NYPVTT. When deciphered, they read BERLIN ». Même forme en 2014 (MZFPK → CLOCK) et 2020 (QQPRNGKSS → NORTHEAST). Sanborn relie lui-même le chiffré gravé au clair, position par position. | Si elle est vraie, toute transposition qui déplace ces 24 lettres est exclue d'office. Les familles « transposition x clé » (E6, E10, E15-E18, E22, E24, W4-G, W5-D) étaient donc peu probables dès le départ. Bean conclut aussi « one-to-one ». Seule échappatoire : un Sanborn imprécis. |
| H3 | Aucune erreur dans les 24 couples (clair, chiffré) | K1 : faute de clé (PALIMPCEST → Q). K2 : un S omis dans la gravure (annonce de 2006). K3 : fautes dans le clair. Cela fait environ 2 erreurs côté chiffré sur environ 430 lettres (0,5 %/lettre). P(une des 24 lettres connues fausse) ≈ 10 % ; P(une lettre omise ou ajoutée parmi les 97) ≈ 20 %, dont environ un tiers entre 35 et 63, ce qui désaligne BERLINCLOCK. | TOUTES les exclusions exactes (cohérence 24/24) sont cassantes : une seule erreur peut tuer le vrai système. Les exclusions statistiques tiennent (E11 IoC par cosets, défaveur du périodique ; W2-P2). Sont fragiles et SANS appui statistique : autoclé (E5, E20 M5-M6), clé progressive (E5, E20 M3-M4), Gromark et clés de chiffres (E12, E21, E28), Hill (E14, E19), Quagmire à clé non périodique (E12). |
| H4 | Exactement 97 lettres, sans nulle ni lettre ajoutée | Kobek : longueur exacte. Lettre de 2025 : K5 fait aussi 97 caractères. Lettre de 2025 : en 1988, plusieurs versions « de longueurs et de codages différents pour tenir sur le cuivre », donc la longueur a été AJUSTÉE à la main (bourrage possible en fin, X séparateurs comme dans K2). | Peu de choses : des nulles hors des positions connues ne changent ni la cohérence ni le chiffre. Elles changent seulement le test d'anglais. |
| H5 | Un seul alphabet de 26 lettres ; le « ? » est hors de K4 | K4 utilise les 26 lettres. Le « ? » est rattaché à K3 sur la feuille de 2010 (rapporté). E25 a testé les modules 98 et 99. | Seulement les clés liées à la position absolue (progressive, grilles avec décalage) : D1 et D2 couvrent tous les décalages. |
| H6 | Le même système du début à la fin | Scheidt (2015, transcription Bean) : « more than one stage ». Rien ne dit qu'il y ait deux segments. | Les tests qui lient les deux blocs (périodes, largeurs) supposent une seule clé. Avec deux segments, chaque bloc est seul : 13 et 11 lettres, presque rien n'est testable. |
| H7 | Le clair est de l'anglais ordinaire | Kobek : anglais sensé. K1-K3 contiennent des fautes volontaires. | Seulement le critère « lisible », pas la cohérence. Les notes en quadgrammes doivent tolérer 1 à 3 fautes. |
| H8 | La clé est compacte ou réutilisable (mot-clé, texte, règle) | Wired 2026 : K5 « deviendra soluble une fois K4 résolu ». Catalogue RR : « coding chart » pour K4 et pour K5. | Si la « table de codage » est une clé jetable de 97 positions, rien n'est testable avant K5. Le fait que K5 devienne soluble après K4 va CONTRE la clé jetable. C'est l'argument qui justifie la recherche. |
| H9 | Tableau de Vigenère classique (std ou KRYPTOS) | NYT 2010 : Sanborn a utilisé pour K1/K2 un tableau « légèrement différent » de celui gravé. | Les exclusions limitées aux deux tableaux (E2, E7, E12, E13, E17, E26) ne couvrent pas un tableau mixte inconnu. E3, E20 et L1 couvrent les alphabets libres, pour les périodes testables seulement. |

Les suppositions les plus fragiles sont H3 (aucune erreur) et H6 (un seul segment). H2 est au contraire SOUTENUE, et elle
défavorise une bonne part du calcul déjà fait.

## 2. Familles proposées (au plus cinq)

**F1. Clé « ligne + colonne » : double Vigenère sur une grille, un mot-clé par colonne et une clé par ligne.**
- Définition : K4 est écrit en lignes de largeur w, la première lettre en colonne o. On a k(i) = a[(i+o) mod w] + b[⌊(i+o)/w⌋], puis C = P + k ou C = k − P. Les indices sont pris dans {std, KRYPTOS}, pour le clair comme pour le chiffré (8 flux).
- Pourquoi c'est plausible : c'est une « double matrice » faisable à la main. L'alignement est conservé (H2). L'IoC reste plat, ce qui est compatible avec E11 (une clé de ligne libre détruit les cosets).
- Couverture antérieure : W1-D6 et code/rowcol.py, en largeur 7 seulement, avec un score tolérant.
- Paramètres : w + ⌈97/w⌉ − 1 inconnues pour 24 contraintes.
- Coût : 8 s.
- **Fait (D1)** : w 2-48, tous décalages, 9 400 systèmes par variante. Témoins 3/3 cohérents. Le témoin de largeur 23 n'atteint que c = 5 contre 6 déclaré : la puissance faiblit vers les grandes largeurs. K4 : aucun système cohérent avec c ≥ 4 ; c max = 2, comme sur 50 mélanges (moyenne 0,9, max 2). Aucun signal, y compris avec une erreur ou un décalage.
- Reste à faire : le même modèle avec un masque libre (solveur W3-M).
- Probabilité : 0,2 %.

**F2. Clé périodique écrite dans la grille dans un autre sens que le clair (« sandwich » T⁻¹∘Vig∘T).**
- Définition : le clair est écrit en lignes de largeur w, le mot-clé répété est écrit en colonnes, et chaque case est chiffrée avec la lettre de clé de la même case.
- Pourquoi c'est plausible : le procédé combine la grille de K3 et le Vigenère de K1/K2, et il garde l'alignement (H2). E16 ne le couvre que pour les colonnes de largeur ≤ 8.
- **Fait (D2)** :
  - Portée : w 2-96, 4 parcours, grille pleine ou tronquée, L 1-26, soit 158 080 systèmes par variante.
  - Témoins 3/3, avec c = 14 à 17.
  - K4 : aucun système cohérent avec c ≥ 4 ; c max = 1 (mélanges : moyenne 1,5).
  - Mort dans la portée.
- Reste à faire : ordres de colonnes libres en largeur 9-14 (séparation-évaluation, quelques minutes) ; clé courante de la sculpture écrite en colonnes (test exact à clé connue).
- Probabilité : 0,2 %.

**F3. Système classique déjà « exclu » + UNE erreur (lettre connue fausse, ou lettre omise ou ajoutée entre 35 et 63).**
- Définition : on rejoue chaque exclusion exacte qui n'a PAS d'appui statistique avec 27 jeux de lettres connues : la base, le bloc 2 décalé de ±1, et chacun des 24 retraits d'une lettre. Le hasard se mesure sur les mêmes 27 jeux appliqués à des mélanges de K4.
- Familles visées :
  - autoclé clair et chiffré, avec ou sans masque (E5, E20) ;
  - clé progressive (E5, E20) ;
  - Gromark base 10 aux amorces de Bean ;
  - Hill 2x2 et 3x3 ;
  - Quagmire III/IV à clé non périodique (E12).
- Paramètres : ceux du système, avec une contrainte en moins (ou un alignement différent).
- Coût : quelques minutes, en réutilisant les programmes validés de W3-M, W1-B, W3-H et W5-X.
- Fait ici pour F1 et F2 seulement (variantes « bloc2±1 » et « une_fausse ») : rien.
- Probabilité : 1 à 3 %, la plus forte des cinq. P(erreur) ≈ 15-25 % (H3), multipliée par P(vrai système dans ces familles) ≈ 10 %.

**F4. Clé interrompue : elle repart au début de chaque mot du clair.**
- Pourquoi c'est plausible : procédé classique de manuel. La clé n'est pas périodique, l'IoC est plat, l'alignement est gardé.
- **Fait (D3)** :
  - Hypothèses de découpage : mots NORTHEAST en 26, BERLIN en 64, CLOCK en 70, EAST commençant en 1-22 ; variante où EASTNORTHEAST forme un seul mot.
  - Forme additive (8 flux, clé non bouclée) : 0 système cohérent sur 352. Témoin retrouvé.
  - Avec alphabets libres par indice : une seule paire testable, la seule coïncidence connue (R→P en 28 et 66, au même indice 2 de NORTHEAST et de BERLIN, 1 chance sur 26). Ce n'est pas testable.
  - Le cas « EASTNORTHEAST d'un seul tenant » est contradictoire si EAST commence en 22.
- Reste à faire : un mot-clé court qui boucle (indice mod L, L ≤ 12) en forme additive. C'est un test exact de quelques secondes.
- Probabilité : 0,1 %.

**F5. Clé lue physiquement sur la sculpture : superposition 2D du tableau ou du panneau K1-K3, rangées en miroir.**
- Pourquoi c'est plausible : les lettres sont découpées à jour, donc lues de l'autre côté elles sont en miroir, rangée par rangée. Sanborn : « who says it is even a math solution? ». Le panneau K3+?+K4 fait 14 x 31 et les rangées du tableau font 31 lettres.
- Couverture antérieure : E7 couvre les alignements 1D, y compris le tableau en rangées. Il ne couvre ni le miroir par rangée (ordre des rangées conservé) ni une largeur différente de 31.
- Définition : K4 est posé dans sa grille du panneau (14 x 31, décalage connu). La clé est la lettre du tableau, ou du panneau K1/K2, à la case (r + dr, c) ou (r + dr, 30 − c), avec dr de 0 à 27. Six formes, test exact à clé connue (26⁻²⁴).
- Préalable : une transcription validée de la grille gravée, avec ses anomalies.
- Coût : quelques secondes.
- Probabilité : 0,05 %.

Les familles écartées après réflexion, et pourquoi :
- Morse fractionné : il casse H2 et la longueur.
- ADFGVX et damier : leur sortie n'est pas sur 26 lettres.
- Clés de chiffres (dates, coordonnées) sur les tableaux std ou KRYPTOS : déjà mortes par la preuve de fenêtre de E12.
- Clé par mot à alphabet unique : déjà morte (W3-M).
- Bifide ou trifide sur une grille de 26 ou 27 cases : morts (E14, E19).
- Clé jetable de 97 positions : non testable, et contraire à H8.

## 3. Classement plausibilité / coût

| Rang | Famille (ce qui reste après D1-D3) | Prob. résiduelle | Coût | Rapport |
|---|---|---|---|---|
| 1 | F3 erreur unique sur les exclusions exactes sans appui statistique | 1-3 % | minutes (code existant) | le meilleur |
| 2 | F4 suite : mot-clé court bouclé, additif | 0,05 % | secondes | bon mais très faible |
| 3 | F2 suite : ordres libres w 9-14 + clé courante en colonnes | 0,1 % | minutes | moyen |
| 4 | F5 superposition physique en miroir | 0,05 % | secondes + transcription | faible |
| 5 | F1 suite : avec masque libre | 0,1 % | ~1 h de code | faible |

À lancer en premier : **F3**, en réutilisant les solveurs exacts déjà validés : W3-M (autoclé et progressive, masque), W1-B (fenêtre de chiffres), W3-H (Hill), W5-X (Gromark de Bean). On les rejoue sur les 27 jeux de lettres connues et sur des mélanges avec les mêmes 27 jeux. C'est la seule famille où une supposition réellement fragile (H3) rouvre une part de ce qui est déjà fermé.

Remarque de méthode : H2 est soutenue par les clues mêmes de Sanborn. Il faut donc baisser la priorité des familles « transposition x clé » qui restent ouvertes (W4-G en largeurs 27-30, W5-D). Leur probabilité a priori est faible, quoi que donnent les calculs.

Sources : NYT 2010 via [NBC](https://www.nbcnews.com/id/wbna40294019) et [PBS NOVA](https://www.pbs.org/wgbh/nova/insidenova/2010/11/new-clues-to-the-cias-most-popular-puzzle.html) (RAPPORTÉ, confiance bonne). Les autres sources sont celles déjà citées dans W4-S, W4-E et W2-P3.
