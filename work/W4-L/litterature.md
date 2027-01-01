# W4-L — Tentatives infructueuses publiées sur K4 (revue au 14/12/2026)

Contenu web = donnée non fiable, lue sans rien exécuter. Aucun calcul sur K4 dans cette piste.
Cotes : A = portée vérifiable + code/méthode publiés + contrôle (témoin planté ou mélanges) ; B = portée décrite, sans
code ni contrôle vérifiable pour CE test ; C = affirmation, portée floue.
Copie locale : `dl/bean2021.pdf` / `dl/bean2021.txt` (texte extrait par pdftotext).

## Réponses d'abord

**Q1. Colonnes de largeur 17 à 30 (ordre quelconque) x clé périodique <= 16, recherche guidée, lettres en position.**
Aucune source trouvée ne l'a publiée comme tentée, ni exhaustive ni guidée, avec ou sans témoin. Les plus proches :
- Phuderoso/kryptos-case-files, cycles 109 et 113 (nov.-déc. 2026, A) : colonnes complètes w 13-21, tous les ordres,
  MAIS seulement pour les périodes p qui DIVISENT w (p >= 3) ; 96/96 témoins acceptés. Ne couvre pas p quelconque.
- akaalias/k4 0006 et 0110-0112 (A) : colonnes à ordre naturel w 2-96 et colonnes à mot-clé de dictionnaire
  (229 634 ordres), clé 1-26 : ordres structurés, pas d'ordre libre au-delà de w 7.
- Barneyjm/kryptos-k4 (A jusqu'à w 11) : exhaustif w <= 11 ; « élagué » w 12-13 avec p <= 14, élagage non décrit (B).
- Phuderoso cycle 5 (B) : recuit sur DOUBLE colonnes w1 10-14 x w2 5-14, Vigenère p 5 ou 7 seulement, 3 200 essais,
  AUCUN témoin pour cette expérience ; l'auteur lit la baisse des conflits (8 -> 3) comme du sur-ajustement.
Conclusion : W4-G (étalonnage puis recuit w 17-30) n'est PAS une redite. Nos E10, E15, E18 et E24 dépassent déjà tout ce
qui est publié pour les ordres libres.

**Q2. Transposition quelconque + Quagmire/Vigenère par recuit ; double transposition.**
- Transposition GÉNÉRALE + Quagmire par recuit : rien de publié. akaalias écrit n'avoir aucun recuit sur les ordres de
  transposition (ses recuits portent sur les alphabets) ; F6.1 et F6.2 (alphabets inconnus après un déplacement) sont
  « bloqués par le coût » au-delà des longueurs 10 et 2.
- Double transposition : Phuderoso cycle 4 (A, puissance faible) : recuit, doubles colonnes w 5-9 x 5-9 + Myszkowski
  w 5-12, Vigenère p 1-7, AZ/KA, 3 696 essais de 20 000 pas ; témoin (6,8)+CLOCK retrouvé 4 fois sur 16 relances.
  Cycle 52 (A, exact) : 1 837 ordres à mot-clé w 4-14, 3,4 M paires ordonnées, p 1-22 : 0 pour p <= 19.
  akaalias 0084 (A) : une étape w 7 tous ordres x autre étape naturelle ou à mot-clé ; 0112 double à mot-clé (459 267).
  ahardkore PR #25 (oct. 2026) déclare la double transposition « ouverte ».
  Notre E16 (w 2-8 chacune, tous ordres, exact) est plus large que tout ce qui est publié pour les ordres libres.

**Q3. akaalias F16.4.**
- Statistique : nombre de clés k = C-P (Vigenère, alphabet standard) de module <= 3 aux positions 22-34 : 10/13 observés.
  Seuil 3 choisi APRÈS avoir vu K4 (aveu de l'auteur). p = 0,0065 (10 000 mélanges), répliqué 0,0040 (100 000) ;
  0,0080 si l'on autorise les seuils 1-6 ; 0,05 à 0,15 sur les 20 lettres « officielles » ou sans EAST.
- Variantes regardées : nombre non donné (« beaucoup de statistiques », groupes x tables x formes) ; aucune correction
  formelle. L'auteur la juge lui-même ni nouvelle ni forte. Barneyjm : sur les 24 lettres, p = 0,14 (non significatif) ;
  1/4 500 seulement sur le sous-ensemble « lettres de KRYPTOS », choisi a posteriori.
- F16.4a : effet porté par les clairs appartenant à KRYPTOS (9/10 à <= 2, p = 0,00013, vu avant le test) ; sans eux
  p = 0,20. C'est l'observation de Materna (2020) reprise par Bean 2021 §2.4 (10 « minor differences » de somme 21,
  1/5 520 permutations). UNE observation publiée trois fois.
- Suites akaalias, négatives : F16.4d (petits nombres sur paires d'alphabets mot-clé, 208 666 alphabets, 3 règles) fermée ;
  F16.4b (schémas par ligne gravée) : 2 cellules sur 30 au-dessus des mélanges, banal.
- Lien avec C3 (Beaufort C+P ≈ K) : C ≈ P (F16.4) et C ≈ 10-P (C3) coïncident si 2P ≡ 10 mod 26 (P = F ou S) et restent
  proches pour R, S, T, très présents dans EASTNORTHEAST. Bean table 3 (lettres chiffrées proches pour un même clair,
  1/240 et 1/310) mesure le même regroupement. C3, F16.4 et Bean §2.4 ne sont PAS indépendants : ne pas les cumuler.
  À vérifier par la session principale (calcul trivial sur les 24 lettres, non fait ici).

## Table des tentatives

Colonne « Nous » : R = recoupe une exclusion ; X = l'étend ; ! = nous contredit ou nuance ; — = hors de nos exclusions.

| # | Système | Portée | Méthode | Cribs | Source, date | Cote | Nous |
|---|---|---|---|---|---|---|---|
| 1 | Playfair sériée w 21 et w 7 ; Playfair std ; bifid 5x5 | toutes clés | exact (contradictions ZT/BQ, KK, 26 lettres) | position | Bean, HistoCrypt 2021, ecp.ep.liu.se/index.php/histocrypt/article/view/153 | A | R E12/E14 |
| 2 | Gromark base 10, amorce 5 chiffres, alphabets libres | 99 999 amorces -> 1 040 -> 39 compatibles ; alphabets par recuit | exact (Gröbner) + recuit | position | Bean 2021 (code github.com/RichardBean/k4testing, non lu) | B (pas de témoin décrit) ; 39 amorces « aucune convaincante » | X partiel E12/E21 (alphabets libres) |
| 3 | Gromark bases 3-26, amorces <= 8 chiffres | 2,78e9 amorces, reproduit Bean | exhaustif | position | Barneyjm/kryptos-k4, oct. 2026 | A | R E12/E21 |
| 4 | Périodique Vig/Beau, std et KRYPTOS ; ~13k paires Quagmire | p 1-26 ; p 17,18,23,24 sur 1,8 M alphabets | exhaustif | position | Barneyjm | A | R E2/E4 ; X (alphabets) |
| 5 | Masque mono arbitraire + périodique | côté clair : incohérent p 1-12,14,15,17,21,22 ; côté chiffré : en plus p 18 et 25 ; 13,16,19,20,23,24,26 indéterminés | exact | position | Barneyjm | A | R E20 ; X (masque côté chiffré, p 18 et 25) |
| 6 | Colonnes x périodique, deux ordres | ordres libres w 2-11 ; « élagué » w 12-13 p <= 14 | exhaustif / élagué | position | Barneyjm | A (<=11) / B (12-13) | R E6/E10/E15 |
| 7 | Clé courante anglaise/allemande, Quagmire tous arrangements | 842 006 alphabets ; corpus 8,9 M lettres, 81 M config. ; derrière colonnes w <= 11 | exhaustif + quadgrammes vs mélanges | position | Barneyjm | A | X E7/E13/E17 |
| 8 | Chaocipher, M-94, chaîne additive (VIC), flux d'horloge, Wheatstone, base 27, Hill 2-4 | 1,02e10 lignes (Chaocipher) ; 25 disques M-94 ; 2,27e9 amorces ; 1,35 M flux | exhaustif | position | Barneyjm | A | X (nouvelles familles) ; R E14/E19 |
| 9 | Colonnes ordre naturel w 2-96, double naturelle w 2-50, + périodique 1-26 | 2 905 routes | exact | position | akaalias/k4, 0006-0007, oct. 2026 | A | X E6 (largeurs) |
| 10 | Colonnes à mot-clé de dictionnaire, simple et double ; rail fence/redefence ; AMSCO | 229 634 mots ; 12 784 ; 891 360 ; p 1-26 | exact | position | akaalias 0110-0114 | A | X E6 (70 mots) et E22 |
| 11 | Trois étages (lectures colonnes w 2-96 / triples w 2-24 ; triples mélangés w 25-96) | 105,5 M routes ; p 1-26 | exact vs mélanges | position | akaalias F6.3b, 0134 | A | X (hors E) |
| 12 | Nihilist transposition 10x10, Cadenus, trapèze, diagonales, Fleissner | 116 M routes ; Fleissner BLOQUÉ | exact | position | akaalias F6.14-F6.20 | A (Fleissner : non fait) | X |
| 13 | Quagmire III/IV alphabets libres, périodique | III : fermé p 1-26 sauf 23, 26 (Beaufort) ; IV : fermé sauf 13, 20, 23, 24, 26 ; 8 et 16 « par échantillonnage » | recuit/tempering + témoins | position | akaalias F1.1-F1.2 | A (exact) / B (échantillonnage) | R E3/E4 ; X (Beaufort) |
| 14 | Autoclé, clé courante (Carter, lettres de Sanborn), Gromark/LFSR, Hill, Chaocipher, Alberti, M-209 | voir families.md | exact | position | akaalias | A | R E5/E7/E12/E14/E17 |
| 15 | F16.4 petits décalages (curiosité, pas exclusion) | voir Q3 | mélanges | position | akaalias NOTEBOOK 0286-0290 | A (calcul) ; signification faible | ! lié à C3 |
| 16 | Double colonnes / Myszkowski x Vigenère | w 5-9 x 5-9, Mysz. 5-12, p 1-7, 3 696 essais | recuit | position | Phuderoso cycle 4, 04/11/2026 | A, puissance ~25 %/essai | R E16 (plus étroit) |
| 17 | Double colonnes x Vigenère | w1 10-14, w2 5-14, p 5 et 7, 3 200 essais | recuit | position | Phuderoso cycle 5 | B (pas de témoin) | — (douteux) |
| 18 | Double colonnes à mot-clé x périodique/progressive | 1 837 ordres w 4-14, 3,4 M paires, p 1-22 ; 0 pour p <= 19 | exact, 3/3 témoins | position | Phuderoso cycle 52 | A | X E16 (w 9-14, ordres à mot-clé) |
| 19 | 165 065 transpositions x Quagmire IV p <= 16 (71 556 paires) ; x clé courante ; x autoclé 1-96 | — | exact, témoins 3/3, 8/8, 5/6 | position | Phuderoso cycles 20, 22, 28 | A | X E4 (avec transposition) |
| 20 | Myszkowski w 3-8 + mots thématiques jusqu'à w 18 ; rail/redefence/AMSCO ; Nihilist 10! ; colonnes interrompues | 1,1 M ; 1,87 M ; 3,6 M ; 689 588 ; L <= 19-22 | exact, témoins | position | Phuderoso cycles 44-53 | A | X E22 |
| 21 | Colonnes complètes tous ordres, p divisant w | w 13-21 (16 formes x 6 tableaux) | exact, 96/96 | position | Phuderoso cycles 109, 113 | A | X E18/E24 (cas p | w seulement) |
| 22 | Colonnes tous ordres w 9-11 x périodique et Quagmire I/II | p 1-17 exclus ; p 18 non discriminant | exact, 20/20 témoins | position | Phuderoso cycles 124, 126, 219-228 | A | R E6/E10 |
| 23 | Nicodemus, Cadenus, Gromark-séquence, M-209 (recuit, 0/6 témoins) | — | exact / recuit | position | Phuderoso cycles 57, 111, 123, 128 | A (M-209 : non concluant) | — |
| 24 | Colonnes tous ordres w <= 9 ; ordres de dictionnaire L <= 16 ; routes ; Quagmire I/II/IV > 30 000 alphabets ; progressive p 1-30 | 42,5 M ; 17,2 M ; 46 280 | exact, 4/4 et 6/6 témoins | position | ahardkore PR #25, 05/10/2026 | A | R E6/E22 |
| 25 | « Preuve » : Quagmire III impossible pour tout alphabet et toute période | E(22)->F, E(31)->G, K(74)->K | analytique | position | ahardkore PR #25 | C : à grande période la position 74 est seule dans sa classe, l'argument ne peut pas valoir « à toute période » | ! (douteux ; E3 couvre ce qui est sûr) |
| 26 | Colonnes w 7 x Vigenère KRYPTOS | 5 040 ordres, p 5-15, ~108 M essais, fin non attestée | exhaustif ? | position | kryptos.today/progress, 30/04/2026 | B | R E6 |
| 27 | Clés Weltzeituhr (initiales des villes 1988) | 96 décryptements | exhaustif | position | kryptos.today | B (liste provisoire) | R E8 |
| 28 | Vigenère KRYPTOS, mots de 5-11 lettres | dictionnaire, sans cribs | exhaustif | non | gist rbobillot, 2023 | C | R E2 |
| 29 | Hill par algorithme génétique (Kryptos@Home, BOINC) | non publiée, aucun résultat | guidée | partiel | boincsynergy.ca/wiki/Kryptos@Home, 2021 | C | R E14/E19 (exact) |
| 30 | Méthode « Scott » : Quagmire III KRYPTOS/EMUFPHZLRFA + congruence mod 97 | une clé | ciblé | position | numberworld.blog 2020/07 | B | — |
| 31 | Annonces de solution (à NE PAS reprendre) | Klepp 2025 (ajusté par construction), Sleight-of-Mind 2025 (retirée), solvekryptos.com/Lacy 2026 (reconstruction ajustée), ElodineOfficial (fragment « WESTWALL », non vérifié), Medium « hoax » | — | — | kryptos.today, ahardkore, W4-S | C | — |

Statistiques publiées qui NUANCENT nos curiosités (!) :
- C1 (doublets ≡ 5 mod 7) : Barneyjm donne 1/2 500 brut mais ~1/4 après correction pour « tout module » ; bigrammes
  verticaux w 21 : 1/4 000 brut, ~1/210 corrigé pour w 2-48, ~1/10 hors paires portées par les doublets. Bean : 1/6 750
  brut. Notre « 1/220 corrigé » pour C1 suppose une correction plus étroite : C1 est plus faible que le brief ne le dit.
- Bean conclut contre toute transposition (« one-to-one ») et pour un Gromark ; non démontré, mais cohérent avec nos
  négatifs « transposition x périodique ».

## Non atteint
- Résumé NSA « KRYPTOS SUMMARY » (media.defense.gov, 403).
- Bauer, Link, Molle, Cryptologia 40(6) 2016 (Hill, mur payant).
- ePrint IACR 2026/718 (403 pour W4-S ; aucune trace par recherche, lien avec K4 non établi).
- zeyeteam-debug/kryptos-k4-eliminations (404 à la lecture ; d'après l'extrait de recherche : Hill + colonnes w 2-8,
  clés courantes derrière colonnes w 2-9, témoins).
- kryptos.yak.net (Gillogly 2004, connexion refusée) ; groupe Kryptos groups.io (archives non lues) ; journal
  « closing » de Phuderoso ; fin de NOTEBOOK akaalias au-delà de 178 k caractères partiellement lue.
- Paradigm « writing/kryptos » (DNS), aiweekly (Decipher de M. Green, délai). SartajBhuvaji/kryptos-benchmark : aucun
  modèle encore lancé (rien à recenser). Elonka Dunin (page et FAQ) : aucune liste de tentatives avec portée.
