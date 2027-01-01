# W9-Q : Quagmire I, II, III (IV) à UN alphabet mêlé inconnu, clé périodique — détail

**ARBITRÉE BRUIT (session principale, 16/12) ; mesure faite : rang 3/21 parmi 20 mélanges faisables (-5,59 à -5,06, médiane -5,31). Texte ci-dessous conservé pour mémoire.**

**ALERTE FORMELLE (critère du brief, levée 16/12 23:27, calculs arrêtés aussitôt)** : K4, QII-KRY (clair lu dans
KRYPTOS, chiffré dans un alphabet libre), p = 20 : 0 lettre connue incohérente (par construction) et quadgramme moyen
-5,133 > -5,2. Clair : `UTNSOTATAPHUNTOFITATR EASTNORTHEAST ONPRILOFWTSQUCHEWRYHALIESINED BERLINCLOCK EASSOHSAINUPSSUMANIKLPN`.
Ce n'est PAS de l'anglais (salade de fragments). Contexte : les 73 autres lettres viennent de 91 solutions exactes
complétées par recuit sur 12 lettres libres de l'alphabet ; le seul mélange de même configuration traité avant l'arrêt
monte à -5,168 (204 381 solutions), ceux de QII-std p20 à -5,23/-5,46, et le recuit libre de QIII-S p23 donne -5,11 sur
un mélange (ligne « bruit » dans ALERTE_recuit.txt, écrite par erreur : recuit.exe ne filtrait pas les labels). Le seuil
-5,2 est donc atteint par le hasard dans ces familles. À trancher par la session principale ; rien n'est soumis.

## Partie 1 : faisabilité exacte à alphabet libre (faisab.cs, resume1.txt, faisab_k4.tsv)
6 types (QI-std, QI-KRY, QII-std, QII-KRY, QIII-D, QIII-S ; D et S équivalents pour QI/QII à alphabet libre),
p 1-52, 27 jeux, K4 + 20 mélanges (QIII : mélanges au jeu de base seulement pour p non finis à la 1re passe, limite
5e6 noeuds ; indéterminés notés). 17/17 témoins plantés déclarés faisables.
- Contrôles croisés : QI au jeu de base mort pour toute la liste E20 ; QII mort aussi en 18 et 25 (= L1) ; toutes les
  périodes E3 mortes ou indéterminées pour chaque type. Pas de contradiction.
- Impossible sur les 27 jeux (exclusion exacte, une erreur tolérée) :
  QI-std 1-12, 15, 22, 43, 44 ; QI-KRY 1-12, 14, 21, 22, 42-44 ; QII-std 1-12, 14, 17, 21, 42, 43 ;
  QII-KRY 1-9, 11, 12, 14, 15, 17, 21, 42, 43, 45 ; QIII-D 1-13, 15-18, 22, 36, 43-45 ; QIII-S 1-12, 22, 43, 44.
- Impossible au jeu de base : QIII-D toutes les périodes 1-26 (cause principale : K->K en position 73, qui force k=0 sur
  ce rang en QIII-D), plus 31-40, 42-46, 48-52 ; faisable seulement 27-30 et 41 (47 indéterminé).
  QIII-S base : faisable 23, 26-33, 46, 47, 49, 51, 52 ; impossible 1-15, 17, 18, 20-22, 34-37, 39-45 ; indéterminé
  16, 19, 24, 25, 38, 48, 50 (relance K4 seul à 3e8 noeuds arrêtée par l'alerte, sans résultat).
  QI/QII base : voir resume1.txt (13, 16, 19, 20, 23, 24, 26+ en partie faisables).
- Hasard : K4 faisable dans 107 cases sur 312, contre 120,5 attendues d'après les mélanges. Cases « K4 faisable, mélanges
  <= 1/20 » : p 19 et 38 (QI, QII ; c'est la répétition R->P à distance 38 déjà notée dans E3) et QI-std p13 (1/20) :
  au niveau du hasard après correction pour 312 cases.

## Partie 2 : alphabets mots-clés (dico.cs, resume2.txt, verif2.txt)
56 792 alphabets (29 064 mots de W3-P7, deux constructions). ÉCART : pas de liste téléchargée (accord de l'utilisateur requis).
10 flux (QIII D/S, QI std/KRY D/S, QII std/KRY D/S), p 1-52, 27 jeux : 8,0e8 systèmes par chiffré, K4 + 20 mélanges.
Témoins : 35/35 retrouvés (30 simples, 5 QIV).
- 5 026 systèmes cohérents à >= 3 vérifications sur K4 (tous jeux). Rangs de K4 parmi 21 : de 1 à 20 selon les cases ;
  rang 1 dans 6 cases sur environ 200 (attendu 10). Le plus marqué : QII-KRY-D p32 (194 au jeu de base contre 0,25 en
  moyenne, max 3), dû à des écarts alphabétiques courts entre N, K, S, Y, P dans la queue des alphabets mots-clés ; clairs
  fixés illisibles.
- Meilleur clair fixé K4 -6,57 (BETOKENING, QII-KRY-D p32), mélanges -6,68 à -5,39. Aucune alerte partielle.
- QIV (deux mots-clés, rencontre au milieu, jeux 0/25/26, p à >= 6 vérifications, 218 cases, 3,2e9 couples par case) :
  K4 0 à 25 couples par case, mélanges moyenne 0 à 7,5, max jusqu'à 26 ; meilleur clair fixé -6,37 (12 à 22 lettres),
  mélanges -7,60 à -5,61. Rien.

## Partie 3 : énumération exacte + complétion par recuit (recuit2.cs ; resume3.txt, p3_out.tsv)
ÉCART au plan : le recuit à pénalité sur l'alphabet libre (recuit.cs) ne retrouve AUCUN témoin (QIII-D p13/20/26 : 0/6 ;
QIII-S p23 : 0/5, états à 0-1 lettre fausse vers -4,9). Remplacé, quand c'est possible, par l'énumération EXACTE de
toutes les solutions partielles (lettres des couples connus + clés des rangs touchés), puis complétion (lettres libres,
clés libres) par recuit court, les 100 meilleures par recuit long. Les 24 lettres connues sont justes par construction.
Témoins : QI-std par énumération complète ; QI-KRY p20 aussi ; QII p20 en mode « vrai » (solution partielle vraie
donnée, mesure de la complétion seule).

Arbitrage de l'alerte (session principale, 16/12 23:30) : bruit. Nouvelle règle d'alerte de la famille : K4 > -4,8, ou
K4 au moins 0,3 au-dessus de TOUS les mélanges de la même configuration (au moins 10 mélanges faisables). Jamais atteinte.
Reprise (17/12 00:12 - 05:51) : bruit élargi (run4.sh, 20 mélanges faisables parmi 200 pour les trois p20, même budget
que K4) ; configurations restantes (run5.sh, recuit3.cs = recuit2 à note incrémentale, plafond 1e6 solutions, bruit sur
10 mélanges faisables parmi 200, sortie p3b_out.tsv). Témoins : « complet » = énumération complète ; « vrai » = solution
partielle vraie seule (complétion). Validation du classement parmi beaucoup de solutions pour QII : 5 témoins QII-std p20
en mode complet (162 à 256 932 solutions), 5/5 retrouvés 97/97 (valid_qii_out.tsv) ; pour QI : QI-std p16 (25-30 milliers).

| type | p | témoins | K4 : solutions ; quad | mélanges faisables : plage | rang K4 | verdict |
|---|---|---|---|---|---|---|
| QI-std | 13 | 5/5 complet | 5 ; -6,73 | 5* : -6,78 à -6,47 | 5/6 | MORT |
| QI-std | 16 | 5/5 complet | 26 250 ; -5,88 | 5* : -5,87 à -5,70 | 6/6 | MORT |
| QI-std | 19 | 5/5 complet | 25 200 ; -5,49 | 2* : -5,51, -5,44 | 2/3 | MORT (bruit mince) |
| QI-std | 23 | 5/5 vrai | 575 400 ; -5,11 | 10 : -5,30 à -5,06 | 3/11 | dans le bruit |
| QI-KRY | 16 | 5/5 complet | 27 720 ; -5,95 | 10 : -6,26 à -5,86 | 4/11 | MORT |
| QI-KRY | 19 | 5/5 complet | 28 560 ; -5,61 | 5* : -5,57 à -5,45 | 6/6 | MORT (bruit mince) |
| QI-KRY | 20 | 4/5 complet | 4 ; -5,59 | 20 : -6,01 à -5,41 | 7/21 | dans le bruit |
| QI-KRY | 23 | 5/5 vrai | 601 860 ; -5,10 | 10 : -5,28 à -5,06 | 3/11 | dans le bruit |
| QII-std | 16 | 5/5 vrai | 276 276 ; -5,76 | 10 : -6,16 à -5,63 | 4/11 | MORT |
| QII-std | 19 | 5/5 vrai | 268 814 ; -5,14 | 7* : -5,47 à -5,15 | 1/8 (+0,01) | dans le bruit |
| QII-std | 20 | 4/5 vrai | 104 ; -5,31 | 20 : -5,62 à -5,02 | 14/21 | dans le bruit |
| QII-KRY | 16 | 5/5 vrai | 256 438 ; -5,63 | 10 : -6,17 à -5,76 | 1/11 (+0,13) | dans le bruit |
| QII-KRY | 19 | 5/5 vrai | 285 376 ; -5,19 | 6* : -5,65 à -5,13 | 2/7 | dans le bruit |
| QII-KRY | 20 | 4/5 vrai | 91 ; -5,13 | 20 : -5,59 à -5,06 | 3/21 | dans le bruit (alerte arbitrée) |
| QIII-S | 23 | 0/5 (recuit.cs) | -5,40 | 5 : -5,28 à -5,07 | - | NON TESTABLE |

\* moins de 10 mélanges faisables : 5 par construction pour les premières configurations (QI-std 13, 16, 19 ; QI-KRY 19
à 5 sur 200 mélanges), QI-std 19 (2 sur 60), QII-std 19 (7 sur 200), QII-KRY 19 (6 sur 200) : p 19 est rarement
faisable sur les mélanges (répétition R->P à distance 38 propre à K4).
Témoins 4/5 : le 5e témoin des trois configurations p20 sort à 85-88 lettres justes sur 97 (presque retrouvé).
Tous les clairs de K4 sont illisibles (resume3.txt), ex. QII-std p19 : IVILTORINYBURSLOWESGO EASTNORTHEAST MYSPOFF...
MORT = témoins >= 90 %, K4 pas au-dessus du meilleur mélange et au moins 0,5 sous le pire témoin.
« Dans le bruit » = K4 parmi les mélanges sans les dépasser de 0,3, mais une condition de MORT manque : témoins 4/5,
K4 au rang 1, ou classement non validé au-delà de 3e5 solutions (p 23, environ 6e5).

Non testables : p 24 et 26 en QI/QII et QII-std p23 (plus de 1e7 solutions, non énumérables) ; QIII-S p23 et 26
(recuit libre sans puissance : 0/11 témoins ; plus de 1e7 solutions). QIII-D : aucune période de 1 à 26 faisable au jeu de base.
QIII-S, faisabilité de K4 au jeu de base (k4seul/faisab2.tsv, 1e9 noeuds, 10 min) : p19 IMPOSSIBLE (6,8e7 noeuds,
preuve complète) ; p16, 24, 25 INDÉTERMINÉS après 10 min (non testables par ce solveur).

## Partie 2 bis : grande liste (W9-L, 654 267 mots -> 1 264 810 alphabets, deux constructions)
Programme dico2.cs (copie de dico.cs, alphabets en octets, variables W9Q_ALPH, W9Q_MINCHK=4, W9Q_SUF, W9Q_QIVMIN=8) ;
pilote run_grand.sh (un appel par chiffré, reprise) ; 17/12 12:10 - 14:28 ; résumé resume_grand.txt.
Témoins (3, alphabets tirés de mots absents de W3-P7, temoins_grand.txt) : 3/3 retrouvés (verif_grand.txt) :
QIII-D p13 GYNECRATIC, QI-S-KRY p19 HAARFRANSE, QII-D-std p8 HABSUCHT. QIV : pas de témoin propre à la grande liste
(le code QIV est celui de la partie 2, validé par ses témoins).
Portée : 10 flux, p 1-52, 27 jeux, K4 + 20 mélanges ; décodage des systèmes à 4 vérifications ou plus.
QIV : jeux 0, 25, 26, toutes paires d'alphabets de la grande liste ; mémoire 0,93 Go mesurée avec 2 fils, donc relancé
avec 1 fil (0,6 à 0,85 Go) ; décodage à 8 vérifications ou plus.

| flux | K4 : systèmes à >= 4 vérifs | mélanges : moyenne (min-max) | rang K4 /21 | meilleur clair K4 | mélanges |
|---|---|---|---|---|---|
| QIII-D | 20 | 129,5 (34-457) | 21 | -6,94 | -7,03 à -6,10 |
| QIII-S | 63 | 176,2 (48-844) | 19 | -7,06 | -6,92 à -5,50 |
| QI-std-D | 63 | 224,7 (8-1229) | 16 | -7,95 | -7,34 à -5,27 |
| QI-std-S | 348 | 146,3 (12-595) | 3 | -6,10 | -7,50 à -5,39 |
| QI-KRY-D | 278 | 226,8 (2-1749) | 3 | -5,97 | -7,69 à -5,91 |
| QI-KRY-S | 27 | 219,4 (27-1402) | 20 | -7,40 | -7,77 à -5,43 |
| QII-std-D | 195 | 293,7 (2-2020) | 6 | -6,69 | -8,34 à -6,06 |
| QII-std-S | 4 | 178,6 (0-1276) | 16 | -6,93 | -5,95 au mieux |
| QII-KRY-D | 4 | 138,2 (0-1456) | 16 | -7,34 | -6,11 au mieux |
| QII-KRY-S | 40 | 65,3 (0-369) | 7 | -6,77 | -5,95 au mieux |
| QIV-D >= 6 vérifs | 78 368 | 37 945 (1 220-77 356) | 1 | | |
| QIV-D >= 8 vérifs | 61 | 84,3 (13-505) | 9 | -5,35 (tous QIV) | -7,82 à -4,92 |
| QIV-S >= 6 vérifs | 34 849 | 40 758 (1 093-79 462) | 15 | | |
| QIV-S >= 8 vérifs | 38 | 100,8 (6-543) | 16 | | |

Lecture : K4 n'est au rang 1 que pour QIV-D à 6 vérifications (78 368 contre un maximum de 77 356 ; les comptes des
mélanges varient d'un facteur 60, 14 lignes regardées : un rang 1 est attendu 0,7 fois par hasard) ; il retombe au rang
9/21 à 8 vérifications. Meilleur clair fixé de K4 : -5,35 en QIV (OLYMPIASTADT/HARLEKINADE, p37, 8 vérifications,
lettres hors couples connus : VTO, LMYNO, VS, illisibles) ; un mélange fait mieux (-4,92). Simples : meilleur -5,97
(WHITEWORM, QI-KRY-D p48 : MNKIRC EAST BORTHEAST, faux). Verdict : grande liste MORTE pour ces constructions.

## Verdict par type et par période (17/12 14:30)
Règle d'alerte de la famille : K4 > -4,8, ou K4 au moins 0,3 au-dessus de TOUS les mélanges faisables de la même
configuration (10 au moins). Jamais atteinte.
- QI-std : MORT exact p 1-12, 15, 22, 43, 44 ; MORT (partie 3) p13, 16, 19 ; dans le bruit p23 ; NON TESTABLE p24, 26 ;
  autres p : faisable, non énuméré (hors portée de la partie 3) ; mots-clés (deux listes) : MORT.
- QI-KRY : MORT exact p 1-12, 14, 21, 22, 42-44 ; MORT p16, 19 ; dans le bruit p20, 23 ; NON TESTABLE p24, 26.
- QII-std : MORT exact p 1-12, 14, 17, 21, 42, 43 ; MORT p16 ; dans le bruit p19 (7 mélanges), 20 ; NON TESTABLE p23, 24, 26.
- QII-KRY : MORT exact p 1-9, 11, 12, 14, 15, 17, 21, 42, 43, 45 ; dans le bruit p16 (rang 1/11, +0,13), 19 (6 mélanges),
  20 (arbitrée) ; NON TESTABLE p24, 26.
- QIII-D : MORT au jeu de base p 1-26, 31-40, 42-46, 48-52 ; sur les 27 jeux p 1-13, 15-18, 22, 36, 43-45 ; p27-30, 41
  faisables, non recuits ; p47 indéterminé.
- QIII-S : MORT au jeu de base p 1-15, 17-22, 34-37, 39-45 ; NON TESTABLE p16, 24, 25 (faisabilité indéterminée après
  10 min), p23, 26-33, 38, 46-52 (faisables ou indéterminés, recuit libre sans puissance).
- QIV (deux listes de mots-clés, jeux 0, 25, 26) : MORT.

## Écarts au plan
- Recuit libre (recuit.cs) remplacé par énumération exacte + complétion (recuit2.cs, puis recuit3.cs à note incrémentale).
- Témoins QII et p23 en mode « vrai » (complétion seule) ; classement validé à part sur 5 témoins QII-std p20 complets.
- Plafonds de solutions sur les mélanges (3e5 ou 1e6) ; un mélange au-delà est sauté et non compté.
- Bogue de signe de clé QII dans recuit2 (k = -z au lieu de z) : corrigé, lignes QII refaites.
- 8 fils pendant environ 2 minutes au début (faisab + dico) ; QIV grande liste ramené à 1 fil pour la mémoire.
- Arrêt de 23:27 (alerte) à 00:12, puis coupure 00:25-11:55 (limite d'usage) ; run5 a fini seul à 05:51.
- Rien téléchargé, rien soumis.

## Fichiers
plan.md ; prep.js, prep_grand.js ; chiffre.js (chiffrement des témoins, variable W9Q_MOTS) ; faisab.cs ; compte.cs ;
dico.cs, dico2.cs ; verif2.js, verif_grand.js ; recuit.cs ; recuit2.cs ; recuit3.cs ; mkjobs.js ; run3.sh, run4.sh,
run5.sh, run_grand.sh, k4seul/lancer*.sh ; resume1.js, resume2.js, resume3.js, resume_grand.js.
Sorties : faisab_k4.tsv, resume1.txt, dico_*_0_21.tsv, qiv_*_0_21.tsv, resume2.txt, temoins_p1*, temoins_p2.txt,
verif2.txt, p3_out.tsv, p3b_out.tsv, valid_qii_out.tsv, resume3.txt, q3_out.tsv, essai*_out.tsv, ALERTE_recuit.txt,
k4seul/faisab2.tsv, alph_grand.txt, mots_nouveaux.txt, temoins_grand.txt, verif_grand.txt, dico_*_grand*.tsv,
qiv_*_grandk4.tsv, resume_grand.txt.
