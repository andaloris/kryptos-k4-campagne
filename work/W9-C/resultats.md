# W9-C : resultats detailles (lot A2, 9 modeles a flux externe), passe K4 + 20 melanges, 16/12 22:54 - 17/12 00:04 (horloge machine)
Source : work/W9-C/analyse.txt (analyse9c.js). Temoins : 27/27 retrouves (tem/verif.txt ; 3 echecs apparents de la premiere verification = fenetres de texte
identiques sous deux noms, verifie par le contenu). Coincidence = systeme unique (structures equivalentes fusionnees) x flux x alphabets, coherent sur au moins un jeu,
lfp >= 4 ; "fort" = lfp >= 4 + log10(flux x alphabets) (9,95 GR ; 9,14 RK). Essais = parametres x flux distincts x alphabets x 27 jeux, par chiffre.

| modele | essais/chiffre | structures uniques (testables ; au seuil fort) | K4 base/retrait/delta | melanges (total) moy [min-max] ; avec >=1 | rang K4 /21 | fort : K4 / melanges | non testables coherents K4 / melanges | temoins | etat |
|---|---|---|---|---|---|---|---|---|---|
| B1 {G,GR} | 2,3e9 | 96 (96 ; 84) | 1/155/47 | 505 [144-3820] ; 20/20 | 19 | 0 / 0 | - | 3/3 | mort au seuil fort ; peu discriminant a lfp 4-10 (p grand) |
| B2 {G,RK} | 3,6e8 | 96 (96 ; 88) | 0/46/9 | 84 [23-471] ; 20/20 | 12 | 0 / 0 | - | 3/3 | mort au seuil fort ; peu discriminant en dessous |
| B3 {AP,GR} | 4,1e10 | 1026 (616 ; 406) | 1528/3012/3130 | 12565 [8838-17550] ; 20/20 | 21 | 0 / 0 | 93,7 % / 93,7 % | 3/3 | mort pour 406 structures (seuil fort) ; le reste NON TESTABLE |
| B4 {AP,RK} | 6,5e9 | 1026 (616 ; 476) | 203/340/293 | 2131 [799-6278] ; 20/20 | 20 | 0 / 0 | 93,7 % / 93,7 % | 3/3 | mort pour 476 structures ; le reste NON TESTABLE |
| B5 {GR,GR} | 2,1e13 couples | exact, 24 contraintes | 0/0/0 | 0 ; 0/20 | 1 (ex 21) | - | - | 3/3 | MORT (0 partout, famille testable) |
| B6 {GR,W} | 5,0e10 | 480 (480 ; 480) | 0/0/0 | 0 ; 0/20 | 1 (ex 21) | 0 / 0 | - | 3/3 | MORT |
| B7 {GR,GRID} | 1,1e11 | 1088 (1040 ; 680) | 1552/17406/4466 | 26078 [16579-48744] ; 20/20 | 15 | 0 / 0 | 85,8 % / 85,8 % | 3/3 | mort pour 680 structures ; le reste peu discriminant / non testable |
| B8 {RK,W} | 8,0e9 | 480 (480 ; 480) | 0/0/0 | 0 ; 0/20 | 1 (ex 21) | 0 / 0 | - | 3/3 | MORT |
| B9 {RK,GRID} | 1,8e10 | 1088 (1040 ; 784) | 249/10139/552 | 3867 [1476-21176] ; 20/20 | 2 | 0 / 0 | 85,4 % / 85,7 % | 3/3 | mort pour 784 structures ; le reste peu discriminant |

Lecture : a lfp 4, les familles avec autocle (AP) ou grille (GRID) ou G sont satisfaites par tous les melanges (centaines a dizaines de milliers de coincidences) :
elles ne discriminent pas. Au seuil corrige du nombre de flux, aucune coincidence nulle part (K4 comme melanges). Les rangs de K4 (19, 12, 21, 20, 15, 2) sont
dans le bruit ; B9 rang 2 sur 21 avec ~3,9e3 coincidences moyennes, sans clair fixe. Clair fixe : K4 4 clairs (B1, tous des retraits a 23 lettres au plus, note
-7,28), melanges jusqu'a -7,18 ; aucun >= -5,2. Aucune ALERTE. Moteur : les structures {G,*} se recouvrent (G(p) contient G(q), q | p).
Limites : amorces <= 5 chiffres, 2 regles, base 10 ; textes de W6-R ; p <= 24 ; w <= 48 ; 1 clair fixe seulement quand toutes les classes de cle sont touchees.
