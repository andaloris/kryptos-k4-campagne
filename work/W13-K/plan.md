# W13-K : plan (écrit avant tout calcul sur K4 et sur les mélanges)
Horodatage machine : Fri Dec 18 17:51:24     2026 (commande date). À cet instant n'ont tourné que : le calcul des structures sans texte
(struct0_*, histogramme des vérifications), et les témoins plantés (tw_*, tw4_*). Aucun calcul sur K4 ni sur les mélanges.

## Hypothèse
C[T[i]] = S2( S1( P[i] ) ). S1 : clé périodique libre de période p1, indexée par la position i du clair. S2 : clé périodique libre
de période p2, indexée par la position T[i] du chiffré. T : transposition simple de la famille W5-C (décimations a*i+b mod 97 ;
colonnes de largeur 2 à 8, tous les ordres, 2 sens, T et son inverse). Générateur COPIÉ de work/W12-T/w12t.cs (GenAll, Colonnes,
Inv, Group) : 194 240 engendrées, 112 624 groupes distincts (ligne restreinte aux 24 positions connues x classe). L'identité est
la décimation a=1,b=0, déjà dans la famille. Convention T[i] = position dans le chiffré de la lettre i du clair.
Lot A : même tableau pour les deux étages (std ou KRYPTOS). Avec des clés libres, Vigenère/Beaufort/Variant se ramènent à
deux flux par alphabet : D (d = c-p) et S (d = c+p), indices dans l'alphabet, mod 26 : 4 flux. Contrainte par lettre connue :
k1[i mod p1] + k2[T[i] mod p2] = d (mod 26).

## Portée exacte
- 2 <= p1 <= 26 et 2 <= p2 <= 26 (625 couples ordonnés) x 112 624 groupes = 70 390 000 structures (T,p1,p2) par jeu ;
  x 4 flux = 2,8156e8 systèmes par texte et par jeu ; x 21 textes = 5,91e9 sur le jeu de base ; x 27 jeux = 1,6e11 au plus.
- Textes : K4 + 20 mélanges (work/W6-F/melanges.txt, lignes 1 à 21 ; textes_nul.txt).
- Jeu de base obligatoire (positions 21-33 EASTNORTHEAST, 63-73 BERLINCLOCK, à partir de 0). Les 26 autres jeux de
  work/W6-F/jeux.json (24 lettres retirées une à une ; bloc 2 décalé de -1 / +1 sur les DEUX indices de clé, positions 34-62
  omises à la lecture) : le budget le permet (voir durée), lancés par tranches < 30 min après le jeu de base.
- Test : graphe biparti (rangs de k1 / rangs de k2), 24 arêtes, vérifications h = 24 - (noeuds touchés - composantes). Système
  cohérent = somme alternée de d nulle (mod 26) sur chaque cycle fondamental. Systèmes cohérents comptés par h, par texte,
  par jeu, par flux (w13k_cnt.tsv ; h = 0 : toujours cohérent, non informatif).
- Lecture directe : une position est fixée quand ses deux rangs sont dans la même composante. Un système cohérent est lu
  s'il a >= 30 fenêtres de 4 lettres fixées contenant au moins une lettre hors lettres connues (convention W12-T : seules
  les fenêtres entièrement formées de lettres connues sont exclues). Note quadgrammes (work/W2-P4/quadgrams.txt,
  log10(compte/total), plancher log10(0,01/total)). DEUX notes : "hors mots connus" (critère) = moyenne des fenêtres avec au
  moins une lettre non connue ; "stricte" = moyenne des fenêtres sans aucune lettre connue. La note en tout compris n'est
  jamais utilisée. Jeu de base : lecture de tout système cohérent (h >= 0) ayant >= 30 fenêtres ; autres jeux : h >= 3.
- Fichiers de candidates : ligne écrite si h >= 4, ou si la note hors mots connus >= -5,8 ; plafond 300 000 lignes par fil
  (le décompte des systèmes lus est dans *_lect.tsv, indépendamment du plafond).
- Contrôle de régression : T = identité seule (option id), périodes 2 à 52 (comme E39), jeu de base, K4 + 20 mélanges : on doit
  retrouver E39 (0 couple de périodes cohérent à >= 3 vérifications pour K4).
- Lot B (tableaux différents, std puis KRYPTOS et l'inverse) : seulement si lot A fini et vérifié ET calcul <= 30 min ;
  décision et réduction éventuelle écrites en fin de ce fichier (section "Lot B") avant tout calcul.

## Statistique et critères (fixés ici)
- Hasard : K4 contre 20 mélanges. Attendu sans texte (struct0_struct.tsv, jeu de base) : systèmes cohérents par hasard et par
  texte : 1,4e6 à >= 1 vérification (presque tous à 1-2), 1 218 à >= 3, 39 à >= 4, 1,5 à >= 5, 0,052 à >= 6, 6e-5 à >= 8.
- MORT : K4 n'a aucun système cohérent à 6 vérifications ou plus (jeu de base). En dessous : rang de K4 parmi les 21 textes
  par nombre de systèmes cohérents, pour chaque h.
- Alerte : lecture directe hors mots connus > -5,2 ET au-dessus de tous les mélanges d'au moins 0,3. Rapportée telle quelle.
- Zone non testable : structures à h < 6 pour la plupart des couples (p1,p2) : carte work/W13-K/struct0_couv.tsv (jeu de base ;
  structures avec h >= 6 par couple de périodes). Un système à h < 6 n'est pas exclu individuellement : il est jugé sur son
  nombre (rang contre les mélanges) et sur sa lecture.
- Témoin "testable" : h du système planté >= 6 (h recalculé indépendamment par verif.js). Retrouvé = le système planté
  (transposition, périodes, flux) figure parmi les cohérents et le clair relu est exact sur toutes les lettres fixées.

## Essais
Voir Portée : 70 390 000 structures x 4 flux = 2,8156e8 par texte et par jeu ; jeu de base 5,91e9 sur les 21 textes.

## Durée estimée
Jeu de base, 12 textes avec écriture complète : 133 s (mesuré, tw_fait.txt) ; 21 textes sans écriture complète : 3 à 5 min.
27 jeux : environ 27 x 4 min = 1,8 h, en tranches de 6 jeux (< 30 min chacune). Mémoire < 1 Go (fixée par le plafond de lignes).
Régression identité : quelques secondes.

## Lot B (décision écrite le Fri Dec 18 18:37:45     2026, après lot A fini et vérifié, avant tout calcul de lot B sur K4)
Lot A : K4 + 20 mélanges sur les 27 jeux terminés (k0, k1, k2 ; analyse_A.txt) ; témoins lot A retrouvés (verif_tw*.txt, voir fiche).
Lot B retenu, réduit : tableaux différents (std puis KRYPTOS, KRYPTOS puis std), e1, e2 = +-1 : 8 variantes ; mêmes transpositions, périodes 2-26,
JEU DE BASE SEULEMENT (pas des 26 autres jeux), propagation exacte (w13kb.cs). Vérifications effB = somme sur les composantes à cycles de
(cycles - 1) ; seules les structures à effB >= 6 sont évaluées (seuil MORT ; environ 2,0e7 structures sur 7,04e7, voir sb_struct.tsv). Test = existence
d'une solution pour chaque composante (26 valeurs de départ). Lecture : solution unique seulement.
Essais : 1,99e7 structures x 8 variantes x 21 textes = 3,3e9 évaluations (plus les 5,1e7 structures sous le seuil, non évaluées : non testables).
Chance par texte à effB >= 6 : somme (structures x 8 x 26^-effB) ; MORT si K4 n'a aucun système cohérent à effB >= 6.
Témoins lot B : chiffreur_B.js (TB01-TB11, 8 variantes couvertes), verif_B.js ; durée estimée 8 min.
