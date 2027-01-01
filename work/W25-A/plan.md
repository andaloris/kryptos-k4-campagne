# W25-A : plan (écrit avant tout calcul sur K4 et sur les mélanges ; n'ont tourné avant : la validation du programme sur les ensembles, le tableau de structures SANS texte (str_*), la mesure de vitesse sur des TÉMOINS de E65 (mesure_21.txt = 21 textes plantés, pas K4 ni mélanges))

## Hypothèse et portée
Modèle de E65 INCHANGÉ (work/W19-C/plan.md) : clé périodique LIBRE de période p = 1 à 16 placée ENTRE deux transpositions (T1, clé, T2).
Q[T1[i]] = P[i] ; clé sur Q indexée par la position intermédiaire j = T1[i] (rang j mod p) ; C[T2[j]] = S(Q[j]). Convention des fichiers : T[i] = position d'arrivée de la lettre de position i (0-indexée).
Lettres connues (work/W6-F/jeux.json, jeu de base) : positions 21-33 EASTNORTHEAST, 63-73 BERLINCLOCK (24 lettres). Pour chaque lettre connue i : e_i = A(C[T2[T1[i]]]) - A(P[i]) (signe 0) ou + (signe 1) doit être CONSTANT sur chaque rang T1[i] mod p.
Flux f = 2 x tableau + signe ; tableau 0 = std ABC...Z, 1 = KRYPTOS KRYPTOSABCDEFGHIJLMNQUVWXZ ; A(x) = rang dans le tableau. 4 flux x 16 périodes = 64 systèmes par couple (T1, T2).
Vérifications v = 24 - (nombre de rangs touchés) : comptées par CHAÎNAGE (par rang, lettres connues prises dans l'ordre croissant de i ; chaque lettre comparée à la précédente du même rang). Pour p <= 16, v >= 8 partout : tous les systèmes sont testables (seuil 6).
Flux testés dans l'ordre 0..3 ; périodes 1..16 ; texte K4 puis M01-M20 dans l'ordre de work/W13-K/textes_nul.txt.
Lecture directe d'un système cohérent : lettre claire i fixée si le rang T1[i] mod p est touché ; score = moyenne du log10 des quadgrammes (work/W2-P4/quadgrams.txt, plancher log10(0,01/total)) sur les fenêtres de 4 lettres fixées dont au moins une n'est pas connue ; au moins 30 fenêtres, sinon pas de score.

## Familles (définitions exactes, reprises de E65 sans changement)
Fichiers de permutations « nom TAB drapeau TAB 97 entiers », lus dans l'ordre du fichier, permutation ENTIÈRE dédoublonnée (première occurrence gardée).
ROUTE = work/W15-R/route.txt (14 760 lues = 14 760 distinctes) ; ROT2 = lignes de work/W15-R/rot.txt dont le nom commence par « rot2_ » (33 722 lues = 33 722 distinctes).
Lots (couples ordonnés (T1, T2), T1 appliquée au clair) :
- L1 job 0 : T1 dans ROUTE, T2 dans ROT2 : 497 736 720 couples ; L1 job 1 : T1 dans ROT2, T2 dans ROUTE : 497 736 720 couples. L1 = 995 473 440 couples.
- L2 : T1 dans ROT2, T2 dans ROT2 : 1 137 173 284 couples (diagonale T1 = T2 comprise).
Total 2,13e9 couples, 1,36e11 systèmes (couples x 64) par texte. Aucun dédoublonnage de couples entre lots.
Tableau SANS texte (str_L1_struct.tsv, str_L2_struct.tsv ; logs str_L1_log.txt, str_L2_log.txt) :
| lot | couples | systèmes | testables (v >= 6) | attendu par hasard par texte (somme 26^-v) |
| L1 route x rot2 | 497 736 720 | 31 855 150 080 | tous | 3,44e-3 |
| L1 rot2 x route | 497 736 720 | 31 855 150 080 | tous | 1,21e-3 |
| L2 rot2 x rot2 | 1 137 173 284 | 72 779 090 176 | tous | 2,78e-3 |
| total | 2 132 646 724 | 1,364e11 | tous | 7,4e-3 |
(Les comptes de systèmes et attendus de K3 et K4b sont retrouvés à l'identique par ce programme : 2,33e-3 et 1,01e-3, comme W19-C. Attendu suppose les e indépendants ; les familles sont structurées : le verdict se lit contre les mélanges.)

## Programmes (tous dans work/W25-A/)
w25a.cs / w25a.exe : copie de work/W19-C/w19c.cs, seul ajout : lots L1 et L2 dans LotJobs (csc.exe C# 5, 3 fils, priorité BelowNormal, pas de carte graphique).
chiffreur_w25a.js : chiffreur de témoins (Node, écrit à part, ne lit pas le solveur) ; naif_w25a.js : test naïf (copie de naif_w19c.js, Node) ; verif_temoins.js ; tranches.sh : lanceur par tranches avec reprise ; analyse_w25a.js : synthèse.

## Tranches
Mesure sur 21 témoins, 300 T1 : L1 job 0 : 10,0 s ; L2 : 10,0 s (3 fils) soit 1,0 microseconde par couple pour 21 textes. Attendu : L1 ~ 17 min, L2 ~ 19 min en un bloc, au-delà de 15 minutes : DÉCOUPÉ en tranches de T1 ~ 1e8 couples (~100 s) : L1 job 0 par 3000 T1, L1 job 1 par 6750 T1, L2 par 3000 T1. Une tranche finie (log contenant « duree ») n'est pas refaite. Lanceur : au plus 14 minutes par lancement. Fichier d'avancement par lot : avancement_<tranche>.txt, journal horaire_<lot>.txt.

## Régression R0, témoins, validation (AVANT K4)
R0 : rejeu avec w25a.exe des tranches de W19-C (jeu de test jeux_test.json, textes testfast.txt, commandes vf_* de W19-C : K3 jobs 0 et 3, K4b jobs 0 et 1, K4a jobs 0 et 1) ; comptes (fichiers *_cnt.tsv triés) identiques aux fichiers de W19-C ; rejeu des 3 témoins K3, 3 K4a, 3 K4b de E65 avec le programme final.
Validation rapide contre naïf : jeu de test, tranches des 3 jobs de L1 et L2, comptes identiques (md5).
Témoins plantés : >= 3 par lot-job (L1 job 0, L1 job 1, L2) par chiffreur_w25a.js, dont bords : p = 16, p = 1, signe 1 (flux 1 et 3), tableau KRYPTOS (flux 2, 3), première et dernière permutation des ensembles. « Retrouvé » = le vrai système (T1, T2, flux, p) figure parmi les systèmes cohérents du texte, v attendu = 24 - nombre de rangs touchés, clair relu exact sur les lettres fixées.

## Critères (E65, copiés ; consigne W25-A)
Test exact ; système testable v >= 6 (ici tous). MORT si K4 n'a aucun système cohérent. ALERTE si K4 en a un là où aucun mélange n'en a, ou si une lecture directe hors mots connus (au moins 30 fenêtres de 4 lettres) dépasse -5,2 ET le meilleur mélange de 0,3 (anglais vers -4,2, hasard vers -8,3 ; ex aequo = mélange). CANDIDAT seulement si 24 lettres connues justes ET reste lisible en anglais : arrêt de tout. Sorties par lot : TSV (texte, vérifications, systèmes cohérents) et liste des systèmes cohérents de K4 (v >= 4 : donc tous).
Limites de calcul : 3 fils, pas de GPU, priorité basse, chaque tranche <= 15 min, aucun processus laissé en marche, aucun fichier > 200 Mo (hitcap 3000 lectures par texte et par fil). Si le temps manque : K4 + 5 mélanges (M01-M05) au moins, dit dans la fiche.
Hypothèse que seule la session principale juge : chance de succès de la piste très faible (< 0,05 %).

## Amendement daté 1 (avant la passe K4 + mélanges ; aucun critère ni portée changés)
Sat Dec 19 10:20 2026. Ce qui a tourné depuis le plan, sans K4 ni mélanges : programme final w25a.exe (md5 8bce796570bb58a1ae00e7b6882931e8 ; w25a.cs 165f53e1...).
- R0 : tranches de W19-C rejouées (K3 jobs 0 et 3, K4a jobs 0 et 1, K4b jobs 0 et 1, jeu de test) : 6 fichiers de comptes IDENTIQUES à ceux de W19-C (r0_regression.txt). Témoins de E65 rejoués sur les lots complets : K4a 3/3, K4b 3/3, K3 4/4 (rejeu_e65.txt).
- Validation rapide contre naïf (naif_w25a.js) sur tranches de L1 job 0, L1 job 1, L2 (40 T1 x 600 T2, jeu de test) : comptes identiques (validation_naif.txt).
- Témoins plantés par chiffreur_w25a.js (graine 25) sur les lots complets : L1 6/6 (route x rot2 : milieu, bords p = 16 flux 3 et p = 1 flux 1 ; rot2 x route idem + flux 2), L2 4/4 (milieu, bords p = 16 flux 3, p = 1 flux 1, flux 2) ; lettres fixées exactes, 0 fausse (rejeu_temoins_w25a.txt).
- Vitesse mesurée sur les témoins au lot complet : L1 369 s pour 6 textes, L2 272 s pour 4 textes, soit ~60 ns par couple et par texte (processeur partagé avec les autres sous-agents) ; extrapolation à 21 textes : L1 ~ 21 min, L2 ~ 24 min. Donc découpe en tranches comme prévu (tranches.sh, budget 840 s par lancement), ~4 lancements. Aucun lot réduit à ce stade.
Passe K4 + 20 mélanges (work/W13-K/textes_nul.txt) : préfixe k4, un seul passage par tranche.

## Amendement daté 2 (fin de calcul ; aucun changement de critère ni de portée)
Sat Dec 19 11:07 2026. Passe K4 + 20 mélanges (work/W13-K/textes_nul.txt, jeu de base, 21 textes), w25a.exe md5 8bce7965 inchangé, 4 lancements de tranches.sh (budget 840 s chacun) : L1 10:19:35-10:41:40 (10 tranches : job 0 x5, job 1 x5), L2 10:41:40-11:06:58 (12 tranches). Tout est FAIT, aucun lot réduit, 21 textes partout (horaire_k4_L1.txt, horaire_k4_L2.txt).
Résultat : 0 système cohérent pour K4 comme pour chacun des 20 mélanges, dans L1 (job 0 et job 1) et dans L2 (analyse_w25a.txt, L1_comptes.tsv, L2_comptes.tsv, k4_L*_coherents.tsv vides). Attendu par hasard : 4,65e-3 (L1) + 2,78e-3 (L2) = 7,4e-3 par texte, 0,16 sur les 21 textes. Aucune lecture à scorer : critère de lecture non déclenché. Verdict : MORT dans la portée.
