# W15-R : plan (écrit avant tout calcul sur K4 avec les nouvelles familles et avant tout calcul sur les mélanges avec elles)
Horodatage machine : Fri Dec 18 19:25:25 2026 (commande date, dernière ligne du fichier). Voir « Déjà tourné » : AUCUN calcul sur K4 ni sur les mélanges avec ROUTE, RAIL ou ROT.

## Hypothèse
« clé, transposition, clé », exactement le modèle de E52 lot A : C[T[i]] = S2(S1(P[i])), clé 1 de période p1 indexée par la position i du clair, clé 2 de
période p2 indexée par la position T[i] du chiffré, clés LIBRES, même tableau aux deux étages (std ou KRYPTOS), donc 4 flux (std-D, std-S, kry-D, kry-S ;
d = c-p ou c+p) et contrainte k1[i mod p1] + k2[T[i] mod p2] = d (mod 26) sur chaque lettre connue. p1, p2 de 2 à 26. Convention T[i] = position dans le chiffré
de la lettre claire i. Seule la famille de transpositions T change (T et son inverse dans chaque famille).

## Familles (générateur : gen15.cs, copie de work/W3-R/r.cs : GenC, Route, Rot, BuildE6 ; ajouts : GenRail, RotN, GenRot1, GenRot2)
- ROUTE : les routes de E22 (raster, boustrophédon, spirales, diagonales ; 4 coins ; largeur 2-48 ; 2 masques ; lignes ou colonnes), T et inverse.
  Vérification : 15 140 permutations distinctes seules ; 953 sont dans E6 ; 15 140 - 953 = 14 187 NOUVELLES, soit le chiffre de E22. (E22 comptait 15 049 distinctes car sa
  table `seen` était déjà remplie par ses familles a et b : 91 routes y étaient comptées comme déjà vues ; la partie nouvelle est identique.)
- RAIL : palissade de 2 à 48 rails, tous les décalages 0..2(r-1)-1, lecture des rails de haut en bas et de bas en haut (la lecture bas-haut équivaut à haut-bas avec le décalage + r-1 :
  doublon, retiré par le groupement), T et inverse. 4 512 engendrées.
- ROT : le texte est écrit par rangées de largeur w1 ; quart de tour (horaire ou anti-horaire) ; relecture par rangées ; soit une rotation (w1 de 2 à 48), soit deux rotations
  enchaînées (w1 puis w2, 2 à 48, 2 sens à chaque étage), T et inverse. CONVENTION de grille incomplète : la grille a ceil(97/w) rangées ; les cases vides sont SAUTÉES à la
  relecture ; deux masques : (0) cases vides en fin de dernière rangée (convention de E22, celle des colonnes d'un transposition en colonnes), (1) cases vides en début de première rangée.
  Le masque est le même aux deux étages. 188 + 17 672 = 17 860 engendrées.
  VALIDATION AVANT TOUT (`gen15.exe k3test`, k3test_log.txt) : à la longueur 336, avec les textes de K3 (work/W6-R/textes.txt, lignes pt:K3 et ct:K3, 336 lettres chacune),
  la recherche exhaustive de toutes les doubles rotations (w1, w2 de 2 à 48, 2 sens, 2 masques) trouve 40 rotations ; elles contiennent chiffré -> clair par w1=24 puis w2=8 (horaire, horaire,
  masque 0 ou 1) et clair -> chiffré par w1=14 puis 42, 21 puis 28, etc. (couples de largeurs équivalents). Le générateur reproduit donc K3 (24 puis 8). Les rotations de sens opposés ne reproduisent pas K3.
Groupement (comme Group de w13k.cs) : permutations qui coïncident sur les 24 positions connues. Écartées : tout groupe dont la ligne (24 valeurs) est celle d'un membre de la famille W5-C
(le test de cohérence ne dépend que de cette ligne : aucun système nouveau n'y peut apparaître). La famille W5-C est reconstruite par gen15.cs : 194 240 engendrées, 112 624 groupes (comme w13k).
Comptes (export_log.txt) : engendrées (avant inverses) / distinctes avec inverses / groupes sur les 24 positions / groupes déjà dans W5-C / NOUVEAUX :
  ROUTE 9 024 / 15 140 / 12 844 / 236 / 12 608 ; RAIL 4 512 / 4 512 / 4 276 / 6 / 4 270 ; ROT 17 860 / 34 900 / 34 832 / 892 / 33 940. Total nouveaux 50 818 groupes.
  (Remarque : les rotations de largeur <= 8 et le rail d'ordre naturel sont en partie des colonnes de W5-C ; la rotation (24 puis 8) type K3 à 97 lettres a la même ligne qu'une W5-C : écartée.)

## Outil
w15r.cs = copie de work/W13-K/w13k.cs avec UN seul changement : GenAll remplacé par la lecture d'un fichier de permutations (perm=fichier : description TAB classe TAB 97 valeurs ;
classe 0 hors W5-C ; la classe fait partie de la clé de groupe comme dans w13k). Test, lecture, sorties inchangés. 3 fils, priorité basse, pas de GPU.

## Portée exacte et essais
Structures (T, p1, p2) par jeu : 50 818 x 625 = 31 761 250 (ROUTE 7 880 000 ; RAIL 2 668 750 ; ROT 21 212 500). x 4 flux = 1,27e8 systèmes par texte et par jeu. x 21 textes (K4 + 20 mélanges
work/W13-K/textes_nul.txt) = 2,67e9 par jeu. Jeu de base obligatoire (positions comptées à partir de 0 : 21-33 EASTNORTHEAST, 63-73 BERLINCLOCK) puis les 26 autres jeux de work/W6-F/jeux.json
(mêmes numéros que W13-K : 1-24 une lettre retirée ; 25/26 bloc 2 décalé de -1/+1 sur les deux indices de clé) : mesure : le jeu de base complet des 3 familles prend quelques dizaines de secondes (voir mesures),
donc les 27 jeux sont lancés (tranches bien sous 30 min). Total au plus 27 x 2,67e9 = 7,2e10 évaluations de système.
Test = cohérence exacte (graphe biparti des rangs de clé), vérifications h = 24 - (rangs touchés - composantes). Lecture directe d'un système cohérent : positions fixées (rangs dans la même composante),
fenêtres de 4 lettres fixées avec au moins une lettre non connue, >= 30 fenêtres, quadgrammes work/W2-P4/quadgrams.txt (note « hors mots connus » = critère ; « stricte » = rapportée).

## Critères fixés d'avance
- MORT : K4 n'a aucun système cohérent à h >= 6 (jeu de base). En dessous : rang de K4 parmi les 21 textes par nombre de systèmes cohérents (par h exact et cumulé).
- ALERTE : lecture directe hors mots connus > -5,2 ET au moins 0,3 au-dessus du meilleur mélange. Rapportée telle quelle, jamais présentée comme une solution. Anglais vers -4,2, hasard vers -8,3.
- Zone où MORT a un sens : structures à h >= 6 (≈ 33 % des structures de chaque famille, mesuré sans texte : route 33,4 %, rail 33,1 %, rot 33,2 %). Le reste est « faible » : jugé sur son nombre et sa lecture.
- Attendu par hasard (sans texte, base, par texte, 4 flux, somme sur les structures) : à h >= 3 / 4 / 5 / 6 : route 144 / 4,6 / 0,17 / 0,0055 ; rail 49 / 1,6 / 0,055 / 0,0019 ; rot 379 / 12,4 / 0,44 / 0,015.
- Témoin retrouvé = le système planté (T, p1, p2, flux) figure parmi les cohérents ET le clair relu est exact sur toutes les lettres fixées. Testable = au moins 6 vérifications (h recalculé
  indépendamment par verif15.js). Au moins 9 témoins, 3 par famille, dont un par famille avec p1+p2 <= 12 et un au bord (non testable, dit tel quel).

## Déjà tourné (avant l'écriture de ce plan)
1. gen15.exe k3test (validation de la rotation sur K3) : 40 rotations trouvées dont 24 puis 8 (voir plus haut).
2. gen15.exe export : fichiers de permutations w5c.txt, route.txt, rail.txt, rot.txt ; comptes ci-dessus (export_log.txt) ; 2 s.
3. RÉGRESSION (sur K4 + 20 mélanges, mais avec la famille W5-C et le jeu de base, donc que des chiffres déjà connus) : `w15r.exe run textes_nul.txt reg 0 perm=w5c.txt` (68 s) : reg_cnt.tsv est
   IDENTIQUE octet pour octet (après tri) à work/W13-K/k0_cnt.tsv ; K4, 4 flux cumulés : h=1 1 333 099 ; h=2 38 262 ; h=3 1 236 ; h=4 31 ; rien au-dessus ; reg_struct, reg_lect, scores de reg_best identiques aussi.
4. Témoins plantés (chiffreur15.js, séparé, ne lit ni le solveur ni le générateur ; clairs work/W4-G/clairs.txt) : 1re fournée de 12 : 11 sur 12 retrouvés ; WT2 (rotations 24 puis 8 à 97 lettres) absent des candidates
   PARCE QUE sa ligne est déjà dans W5-C (écartée par construction : ce n'est pas une erreur) ; je l'ai remplacé par 20 puis 11 et j'ai ajouté un témoin de bord pour RAIL (WL5) : 13 témoins (route 4, rail 5, rot 4), rejoués
   avec le programme final w15r.exe (inchangé depuis). Résultats : verif_tw_route.txt, verif_tw_rail.txt, verif_tw_rot.txt. Les témoins ne touchent pas K4.
5. Mesure de durée et histogrammes sans texte : `w15r.exe struct st_<famille>` (2, 0 et 6 s) : st_*_struct.tsv (source des parts h >= 6 et des attendus ci-dessus).
Rien d'autre. Aucun calcul sur K4 ni sur les mélanges avec route.txt, rail.txt, rot.txt.

## Suite prévue
`w15r.exe run textes_nul.txt <fam> <jeux> perm=<fam>.txt` pour fam = route, rail, rot ; jeux 0 puis 1-26 ; analyse.js (copie de W13-K, max des lectures). Amendement daté si le plan change.
Fri Dec 18 19:25:25     2026

## Amendement daté Fri Dec 18 19:35:57     2026 (après les calculs sur K4)
Ce qui a tourné depuis le plan : lancer_k4.sh (K4 + 20 mélanges, 27 jeux, route, rail, rot : 72 milliards d'évaluations de système, 91 s + 40 s + ~330 s) ; analyse.js (analyse_*.txt) ;
relecture (hors plan, K4 seul, jeu 11, route : option tout, cur_*) du système route w=7 id=21 inverse std-S p1=2 p2=25, cohérent à h=8 seulement avec une lettre connue retirée (jeux 11 et 21) :
clair fixé sur 55 lettres illisible (…NORTHESST…), 13 fenêtres < 30 : curiosité sans portée. Aucun changement de critère ni de portée.
