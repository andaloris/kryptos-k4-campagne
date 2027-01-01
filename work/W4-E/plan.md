# W4-E — empilement raisonné à partir des procédés exacts de K1-K3 (plan écrit AVANT tout calcul sur K4)

## Faits établis qui fondent le plan (détail et sources : sources.md)
- K3 vérifié par calcul sur data/sources.txt (k3.js) : la double rotation de K3 (grille 42x8 puis 14x24 au
  chiffrement, d'après les feuilles de travail de Sanborn) est EXACTEMENT une décimation : en indices 1..336,
  position chiffrée = 192 x position claire... plus précisément clair[i] = chiffré[(192*i) mod 337] (i = 1..336),
  c.-à-d. chiffré[j] = clair[(251*j) mod 337] avec 251 = 42*14 mod 337. Toute double rotation de grilles PLEINES de
  largeurs a puis b vaut une décimation par a*b modulo N+1. Le « ? » ne fait PAS partie de la transposition de K3.
- Panneau : K3 + « ? » + K4 = 336 + 1 + 97 = 434 = 14 lignes x 31 (grille « panneau 4 » de Sanborn, NOVA 2007).
  K4 occupe les cases 338..434 (1-indexé) : « OBKR » en fin de ligne 11, puis 3 lignes pleines de 31.
- Clé réellement écrite sur la feuille de K1 : PALIMPCEST (origine probable du Q de IQLUSION).

## Hypothèses testées (portée exacte, fixée ici)
Notations : 4 classes de tableau pour une clé inconnue (std C-P, std C+P, KRYPTOS C-P, KRYPTOS C+P ; Vigenère et
Variante ont la même condition de cohérence) ; 6 formes pour une clé connue (Vig, Beau, Var x std, KRYPTOS).
Substitution AVANT la transposition (clé indexée par la position claire) ou APRÈS (indexée par la position chiffrée).
Toute transposition est prise directe ET inverse.

H1 « procédé de K3 remis à l'échelle » (décimation modulo N+1) :
  (a) 97 lettres : clair[i] = chiffré[(m*i) mod 98], m premier avec 98, m != 1 (41 permutations, inverses incluses).
  (b) 98 symboles = « ? » + K4 (ou K4 + « ? ») : décimation mod 99, m premier avec 99, m != 1 (59), plus rotations
      simples des grilles pleines 2x49, 7x14, 14x7, 49x2 (2 sens) ; le « ? » retiré ensuite ; clé comptée sur les
      97 lettres OU sur les 98 cases.
H2 « disposition réelle du panneau » : K4 lu dans la grille 14x31 de la sculpture (avec ou sans la case « ? »),
  par colonnes : gauche->droite ou droite->gauche, haut->bas ou bas->haut (4 routes, dont la « rotation » de K3),
  plus boustrophédon par colonnes (2), directes et inverses.
H3 « clé qui change par ligne de grille » : la clé repart au début de chaque ligne de largeur w = 2..49 et de la
  grille du panneau (31, décalage 27) : (i) clé périodique inconnue p = 2..16, p ne divisant pas w, p < w ;
  (ii) clé connue (PALIMPSEST, PALIMPCEST, ABSCISSA, KRYPTOS, toutes phases, 6 formes) ; (iii) mots-clés différents
  par ligne, cycle des 3 clés de K1-K3 dans les 6 ordres. Avec l'identité et avec chaque transposition de H1-H2.
H4 « clés de K1-K3 empilées sur ces transpositions » : 1 à 3 couches continues (PALIMPSEST, PALIMPCEST, ABSCISSA,
  KRYPTOS ; 6 formes ; toutes phases), transposition à tout rang ; + clé périodique inconnue p <= 16 (4 classes)
  avec chaque transposition de H1-H2 (test « k4.c » sur ces nouvelles permutations).
H5 « K3 (et K1-K2) comme matériau » : clé courante = textes clairs et chiffrés de K1, K2, K3 (sources.txt : ct:K1,
  K2, K3, K123, pt:K1, K2eng, K2cor, K3, K123eng, K123cor, sens direct et inverse), toutes positions de départ,
  6 formes, composée avec chaque transposition de H1-H2 (l'identité est déjà E7).

## Écartés (non réductibles à un test ou déjà couverts)
- Double rotation sur 97 cases à grilles incomplètes (E6, E23). Ajout de nulles autres que le « ? » (longueur
  97 du clair établie : pas de place). Paramètres tirés des coordonnées de K2 : trop de lectures possibles.

## Critères
- Clé inconnue : « compatible » = 24/24 cohérent ; décodage des positions à clé connue, note quadgrammes
  (anglais ~ -4,2, hasard ~ -8,3). Bruit mesuré sur 20 chiffrés mélangés, mêmes tests.
- Clé connue : test exact, 26^-24 par configuration (pas de bruit).
- Témoins plantés (clair de contrôle data/candidats_clair.json) : au moins un par hypothèse, retrouvés par le même code.
- Recouvrement avec E6/E23 mesuré (permutations identiques retirées du décompte « neuf »).
