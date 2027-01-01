# W9-Q : plan déclaré AVANT tout calcul sur K4 (16/12/2026, 21:49, horloge machine)

## Hypothèse
K4 = tableau de type Quagmire à UN alphabet mêlé A (inconnu), décalé de rang en rang, clé périodique de période p.
Positions 0-indexées i = 0..96, r = i mod p, posA(x) = rang de x dans A, s = indice standard ou KRYPTOS.
- QIII-D : posA(C) - posA(P) = k[r] ; QIII-S : posA(C) + posA(P) = k[r].
- QI (clair dans A, chiffré dans s) : s(C) -/+ posA(P) = k[r]. QII (clair dans s, chiffré dans A) : posA(C) -/+ s(P) = k[r].
- QIV (clair dans A, chiffré dans B) : posB(C) -/+ posA(P) = k[r] (partie 2 seulement).
Remarque algébrique : à alphabet LIBRE, les formes D et S de QI (et de QII) sont équivalentes (A -> -A). Partie 1 :
6 types (QI-std, QI-KRY, QII-std, QII-KRY, QIII-D, QIII-S). Partie 2 : les formes D et S sont distinctes.

## Données
K4 + 20 mélanges = lignes 1 à 21 de work/W6-F/melanges.txt. 27 jeux de lettres connues : work/W6-F/jeux.json
(retrait d'une lettre ; jeux 25 et 26 : indice des positions >= 63 décalé de -1 / +1). Quadgrammes : work/W2-P4/quadgrams.txt
(log10(n/total), plancher log10(0,01/total)).

## Partie 1 : faisabilité exacte, alphabet libre (faisab.cs)
Pour chaque type, p = 1..52, jeu 0..26, chiffré 0..20 : existe-t-il A (permutation) et k satisfaisant toutes les lettres
connues ? QI/QII : union-find à potentiels sur Z26 (noeuds = lettres et rangs), injectivité dans chaque composante,
placement des composantes sans collision (retour arrière). QIII : recherche exhaustive avec propagation (symétries :
rotation de A et multiplication par une unité de Z26 fixées), limite de noeuds ; si la limite saute, « indéterminé ».
Sortie : table p x type : nombre de jeux faisables pour K4 (sur 27) ; fraction de mélanges faisables (jeu de base, et
au moins un jeu). Lecture : K4 impossible sur les 27 jeux = exclusion exacte (même avec une erreur). K4 faisable et
mélanges faisables > 50 % = NON TESTABLE par cohérence. K4 faisable avec peu de mélanges faisables = curiosité, avec
sa probabilité. Contrôles croisés attendus : QI = E20 (mort p 1-12, 14, 15, 17, 21, 22, 34, 42-45), QII = L1 (en plus
18, 25), et tous les types impossibles aux périodes de E3 (1-7, 9, 10, 14, 15, 17, 21, 25, 34, 42, 43, 45, 50).
Témoins : 1 témoin planté par type à 3 périodes (le système vrai doit être déclaré faisable).

## Partie 2 : alphabets mots-clés (dico.cs)
Alphabets : work/W3-P7/alphabets.txt (29 064, « mot puis reste »), plus la construction « mot puis reste à partir de la
dernière lettre du mot » sur les mêmes mots. ÉCART : pas de liste téléchargée (un téléchargement demande l'accord
explicite de l'utilisateur ; aucune grosse liste n'est sur le disque).
Types QI (s = std, KRY), QII (s = std, KRY), QIII ; formes D et S ; p = 1..52 ; 27 jeux ; K4 + 20 mélanges.
Pour chaque système : clé lue aux lettres connues ; cohérent si toutes les lettres connues d'un même rang donnent la
même clé. Vérifications = (lettres du jeu) - (rangs distincts touchés). Compte des cohérents par vérifications, K4
contre mélanges. Pour les cohérents à >= 3 vérifications : déchiffrement des positions fixées, note moyenne des
quadgrammes entièrement fixés contenant au moins une lettre hors lettres connues (au moins 8 quadgrammes sinon « - »).
QIV : rencontre au milieu sur le vecteur des différences (alphabet A côté clair, B côté chiffré, deux mots-clés), formes
D et S, jeu de base et jeux 25-26, périodes à >= 6 vérifications ; compte des couples cohérents contre mélanges.
Alerte partielle : clair fixé >= 40 lettres hors lettres connues avec note > -5,2 -> examen manuel.

## Partie 3 : recuit sur alphabet libre (recuit.cs), jeu de base
Périodes : celles parmi 8, 11, 12, 13, 16, 18, 19, 20, 22, 23, 24, 26 déclarées faisables pour K4 en partie 1.
Ordre : QIII-D, QIII-S, puis QI, QII si le temps le permet.
État : A (+ clés des rangs non touchés). Clé des rangs touchés = valeur majoritaire aux lettres connues.
Note = somme des 94 quadgrammes - 12 x (lettres connues incohérentes). Mouvements : échange de deux lettres de A
(principal), glissement d'un segment, changement d'une clé libre. Températures géométriques, plusieurs reprises.
Code de chiffrement séparé (chiffre.js) ; témoins : par type et période, 5 témoins (clairs de work/W4-G/clairs.txt,
alphabet aléatoire ou mot-clé, clé aléatoire ou mot). Témoin RETROUVÉ si >= 90 lettres sur 97 justes (le clair est
invariant par les équivalences de A). Bruit : mélanges 1 à 5 de K4 (lignes 2-6), même budget.
Verdict par (type, p) : MORT dans la portée seulement si témoins >= 90 % ET K4 dans le bruit, nettement sous les
témoins ; NON TESTABLE si le bruit approche l'anglais (meilleur bruit > -5,0 par quadgramme) ; sinon « faible ».
Alerte : 0 lettre connue incohérente ET quadgramme moyen > -5,2 sur K4 -> arrêt, rapport en tête.

## Limites machine
4 fils au plus, priorité BelowNormal, < 1 Go, chaque exécution < 30 min (découpe), compteurs avancement_<nom>.txt.
Carte graphique non utilisée.
