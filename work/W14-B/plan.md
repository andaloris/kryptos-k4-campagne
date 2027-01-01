# W14-B plan (écrit AVANT tout calcul sur K4)
Heure machine à l'écriture : voir la ligne `date` ci-dessous (commande `date`, 18/12/2026).
DATE_MACHINE: Fri Dec 18 17:43 2026

## Hypothèse (déclarée avant calcul)
La lettre de clé t de la case (r,c) de K4 sur le panneau gravé est la lettre d'un panneau source en (r+dr, c+dc) (ou en miroir dans la rangée),
exactement les dispositions de E33 (6 sources, dr -27..27, dc -31..31, miroir, calage G/D, grille work/W7-M/grille.json), et UN second étage aligné
(lettre i en face de la lettre i) s'ajoute. E33 a testé t seule (mort). Cinq lots : B5 masque libre, B6 clé périodique libre, B4 table t -> décalage
inconnue, B7 autoclé par le chiffré en dernier étage, B8 panneau retourné (haut-bas) ou tourné de 180 degrés.

## Portée exacte
- Dispositions : 166 320 = 2 (orientation : normale = E33, ou retournée haut-bas) x 2 (calage G/D) x 6 sources x 2 (miroir) x 55 dr x 63 dc.
  Retournement : la rangée lue dans le panneau source [a,b] est a+b-(r+dr) (rangées inversées dans le panneau) ; « rotation 180 » = retournement + miroir.
  Classe 0 = dispositions de E33 (= lots B4-B7 proprement dits) ; classe 1 = retournées (= B8, seul ou avec B4-B7). Les résultats sont donnés par classe.
- Flux par lot (formes Vigenère, Beaufort, Variante ; tableaux std et KRYPTOS) :
  E33 (régression, B8 seul) 24 flux comme E33 (alphabet clair x chiffré x C-P, C+P, P-C x alphabet de lecture de t) ;
  B4 : d = c-p ou c+p, en indices std/KRYPTOS de chaque côté (8 flux) ; P-C = négation du d (même fonction), non compté. Lecture de t sans effet (étiquette) ;
  B5 : masque côté clair ou côté chiffré (2) x tableau (2) x alphabet de lecture de t (2) x signe de t (2) = 16 flux ; les trois formes se réduisent à ces deux signes ;
  B6 : tableau commun (2) x lecture de t (2) x forme c-p / c+p (2) x signe de t (2) = 16 flux, périodes 1 à 24 ;
  B7 : 24 flux de E33 x signe (D = C - C(i-L) ou C + C(i-L), indices dans l'alphabet chiffré) = 48 flux, L de 1 à 96.
- Essais par texte et par jeu : E33 166 320 x 24 = 4,0e6 ; B4 1,33e6 ; B5 2,66e6 ; B6 166 320 x 16 x 24 = 6,4e7 ; B7 166 320 x 48 x 96 = 7,7e8.
- Test = cohérence exacte. Vérifications v = (lettres connues couvertes par la disposition) - (inconnues touchées) :
  B4 : lettres de clé distinctes (B4 « injectif » compté à part : d -> t aussi une fonction) ; B5 : lettres distinctes du côté masqué + injectivité du masque ;
  B6 : rangs distincts de la période (i mod p) ; B7 : aucune inconnue, v = lettres connues couvertes dont i-L >= 0 (au moins 4 pour être compté).
- Jeu de base (positions 0-indexées 21-33 EASTNORTHEAST, 63-73 BERLINCLOCK) sur K4 et 30 mélanges (work/W7-M/chiffres_k4_melanges.txt, 31 lignes de 97, ligne 0 = K4,
  copie dans work/W14-B). Les 24 jeux « une lettre en moins » (jeux 1-24 de work/W6-F/jeux.json) sur K4 et les 30 mélanges aussi (budget le permet : ~16 s par couple jeu/texte).
  Jeux 25 et 26 (indice du bloc 2 décalé de -1/+1) : B6 seulement (le rang de la clé périodique décale, la case physique de t ne bouge pas) ; pour B4, B5, B7 ils
  coïncident avec le jeu de base par construction (non refaits). Pas de lecture directe pour les jeux 25-26.
- B4 est peu testable : v maximal = couverture - lettres de clé distinctes (souvent 3 à 6, 13-14 seulement sur des sources très répétitives). Dit tel quel.

## Statistique et critères (fixés avant le calcul)
- Pour chaque lot et classe : nombre de systèmes cohérents par v (histogramme), pour K4 et pour chaque mélange ; étendue des mélanges ; rang de K4 (1 = le plus de systèmes)
  pour le nombre de systèmes à v >= 4 / 6 / 8.
- MORT pour un lot (dans la portée) si K4 n'a aucun système cohérent à v >= 6. En dessous : décompte de K4 par v, étendue des mélanges, rang.
  Au-dessus mais dans l'étendue des mélanges : « faible / dans le bruit », jamais « trouvé ».
- Lecture directe (B6 seul, jeux 0-24) : pour chaque système cohérent à v >= 4, positions dont le rang est fixé ET couvertes par la disposition = déchiffrées sans liberté.
  Lue si >= 30 fenêtres de 4 lettres fixées et >= 12 d'entre elles hors mots connus ; score = moyenne log10 de quadgrammes (work/W2-P4/quadgrams.txt, log10(compte/total), plancher
  log10(0,01/total)) sur les fenêtres HORS mots connus (aucune lettre dans 21-33 ou 63-73).
- ALERTE = système cohérent à v >= 8 pour K4 (jeu de base), ou lecture directe hors mots connus > -5,2 ET supérieure de 0,3 au moins à la meilleure lecture de tous les mélanges.
  Une alerte est rapportée telle quelle.
- Contrôle de régression : sans second étage (lot E33), K4 jeu de base, classe 0 : au mieux 6 lettres justes sur 23 couvertes, aucune disposition à 10 ou plus ; sinon le solveur est faux.
- Essais comptés par lot, ci-dessus (x nombre de textes x nombre de jeux).

## Témoins plantés (avant K4)
Chiffreur séparé : work/W14-B/temoins_b.js (n'importe pas moteur.js), liste temoins_b_liste.json (17 témoins : 4 E33/B8, 3 B5, 3 B6, 3 B4, 4 B7), clairs de clairs.txt,
dispositions variées (sans/avec miroir, sources T28, Tbot, B, C28, calage G et D, retournement et rotation 180), 5 au bord (couverture 15 sur 24).
Solveur : verif_temoins.js -> temoins_resultat.txt, à rejouer avec le programme final.
Testable = v attendu >= 6. Les témoins non testables (B4 au bord v=3, B7 L=70 v=4) sont passés quand même mais comptés « non testables ».

## Moyens et durée
Node worker_threads, 3 fils, priorité basse, < 1 Go (clé précalculée : 16 Mo par fil). Pas de GPU.
- Lot 1 : jeu de base, 31 textes, tous les lots : 31 x ~16 s / 3 fils = ~3 min.
- Lots 2-5 : jeux 1-24, 31 textes (744 couples), tous les lots : ~66 min en tout, découpés en 4 calculs de 6 jeux (~17 min chacun, sous la limite de 30 min).
- Lot 6 : jeux 25-26, B6 seul : ~2 min.
Aucune réduction de portée nécessaire (mesure sur témoins : B7 5-9 s, B6 1,5 s, B4/B5/E33 < 0,2 s par couple).
