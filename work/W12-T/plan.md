# W12-T : plan (écrit avant tout calcul sur K4)
Horodatage machine : 17/12/2026 23:38:54 (commande date). Aucun calcul sur K4 ni sur les mélanges n'a eu lieu à cet instant ; seuls ont tourné
le calcul des essais et faux positifs attendus (sans texte) et les témoins plantés du lot A (le lot B est en cours).

## Hypothèse
K4 = une transposition simple (famille de work/W5-C/c3t.js : décimations a.i+b mod 97 ; colonnes de largeur 2 à 8, tous les
ordres, 2 sens de lecture, T et son inverse) composée avec une substitution à clé périodique, dans un ordre ou l'autre.
Convention : T[i] = position dans le chiffré de la lettre claire i. (ST) substitution puis transposition : clé de rang i mod L,
lettre chiffrée de la position claire i = K4[T[i]]. (TS) transposition puis substitution : clé de rang T[i] mod L.

## Portée exacte
- Transpositions : 194 240 engendrées (9 312 décimations + 184 928 colonnes), 112 624 groupes distincts (ligne restreinte aux
  24 positions connues x classe). Classes désignées avant calcul : largeur 7 (20 160 engendrées) et décimations de pas 19, 38,
  59, 78 (388). Paires désignées : largeur 7 x période 19, 20, 21, 38.
- Lot A : 6 variantes (Vigenère, Beaufort, Variant ; alphabet standard ou KRYPTOS des deux côtés), périodes 17 à 52, 2 ordres,
  27 jeux de lettres connues (work/W6-F/jeux.json : base, 24 lettres retirées une à une, bloc 2 décalé de -1 / +1).
  Pour (TS) et les jeux 25-26 : décalage appliqué par bloc de PLAINTEXT (lettres du bloc 2, positions >= 63 ; positions 34-62
  omises à la lecture).
- Lot B : Quagmire I, II, III (QIV limité au cas à deux alphabets identiques = III) ; 10 flux de work/W9-Q/dico2.cs ;
  56 792 alphabets de work/W9-Q/alph.txt ; transpositions de largeur 7 seulement (20 160 -> 13 200 groupes), jeu de base,
  2 ordres. Débit mesuré (échantillon de 3 000 alphabets, 1 texte : 5 s, soit environ 75 s par texte pour 56 792 alphabets) :
  les périodes 1 à 26 coûteraient environ 6,5 min par texte, 2,3 h pour K4 + 20 mélanges, au-dessus de 30 minutes.
  RÉDUCTION annoncée : périodes 7, 14, 19, 20, 21 (environ 26 min pour les 21 textes).
- Test : cohérence exacte ; verifs = lettres du jeu - rangs touchés ; décompte des systèmes cohérents par nombre de verifs.
  Lecture directe + quadgrammes (work/W2-P4/quadgrams.txt) pour verifs >= 3 s'il y a >= 30 quadgrammes entièrement fixés
  contenant une lettre hors lettres connues (note -99 sinon).
- Nul : K4 + les 20 premiers mélanges (lignes 2 à 21 de work/W6-F/melanges.txt) par la même procédure.
- Alerte : cohérent sur le jeu de base, note > -5,2 ET > meilleure note de tous les mélanges (même lot).

## Essais prévus (systèmes testés = groupe x ordre x période x variante/flux x alphabet x jeu)
- Lot A : 112 624 x 2 x 36 x 6 x 27 = 1,3136e9 par texte, x 21 textes = 2,76e10.
- Lot B : 13 200 x 2 x 5 x 10 x 56 792 = 7,50e10 par texte, x 21 textes = 1,57e12.

## Faux positifs attendus par hasard (somme de 26^-verifs ; calcul sans texte : attendu_A.txt, attendu_B.txt)
- Lot A, jeu de base : 1,5e5 systèmes cohérents au total par texte (presque tous à 1-2 verifs) ; à verifs >= 3 : 257 par
  texte (jeu de base), 7 061 sur les 27 jeux. À verifs >= 7 : moins de 1e-3 par texte.
- Lot B (base) : 200 systèmes cohérents par texte, tous à >= 4 verifs (majorité à 4-5) ; à verifs >= 8 : moins de 0,05.
- Ces nombres sont des comptes de coïncidences exactes, non des candidats : seule la lecture (>= 30 quadgrammes, note) départage.

## Témoins (chiffreur séparé : work/W12-T/chiffreur.js, écrit avant le solveur ; vérificateur verif.js)
Lot A (11, dont A5 devenu non testable à 2 verifs et remplacé par A11) : A1 ST w7 V-std L19 ; A2 TS w7 B-kry L21 ; A3 ST
décimation 38 W-std L38 ; A4 TS w5 V-kry L20 ; A5 TS w6 inverse W-kry L52 (2 verifs) ; A6 ST décimation 59 B-std L21 avec UNE
lettre connue fausse (à retrouver par le jeu "une lettre retirée") ; A7 TS décimation 78 V-std L38 ; A8 ST w7 inverse W-kry L20 ;
A9 ST w4 inverse V-kry L25 ; A10 TS w3 B-std L17 ; A11 TS w3 inverse W-kry L52 (au bord).
Lot B (5) : B1 ST QIII-D L19 ; B2 TS QI-kry-S L20 ; B3 ST QII-std-D L21 ; B4 TS QIII-S L14 ; B5 ST QII-kry-S L7 (tous w7).
Critère "retrouvé" : système planté parmi les cohérents à >= 3 verifs et (verifs >= 7 ou note > -5,0 avec >= 30 quadgrammes).
Règle d'arrêt : moins de 8 témoins testables sur 10 retrouvés -> corriger avant K4.
