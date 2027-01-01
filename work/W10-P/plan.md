# W10-P : lecture directe (plan déclaré AVANT tout calcul sur K4, 17/12/2026, 14:4x horloge machine)

## Idée
Tableau FINI (liste de 1 264 810 alphabets + std + KRYPTOS) : pour un tableau, une forme et une période p, chaque lettre connue
fixe le décalage de son rang (idx mod p) ; ce décalage déchiffre toutes les autres lettres du rang. Rien à deviner : on déchiffre
ce qui est fixé et on note en quadgrammes. Aux périodes à moins de 4 vérifications, la cohérence exacte ne dit rien : la lecture si.

## Hypothèse et portée
Partie A, clé périodique : C_i = T(P_i, K[i mod p]), une seule clé de période p.
- Périodes : pour chaque jeu de lettres connues, toutes les p de 1 à 52 à MOINS DE 4 vérifications (vérifications = lettres du jeu
  moins rangs distincts). Calculé par work/W10-P/periodes.js (periodes.txt). Jeu de base : 25 (3 vérif.), 26, 27, 28, 29, 30, 31, 32 (3), 50 (3), 51, 52.
  Les jeux 25 et 26 et les 24 jeux à une lettre retirée ont leur propre liste (voir periodes.txt). 1 à 3 vérifications : doivent être cohérentes, sinon rejet.
- Tableaux : std (std/std) ; KRYPTOS (QI, QII, QIII) ; les 1 264 810 alphabets de work/W9-Q/alph_grand.txt dédoublonnés et sans std ni KRY
  (QI = clair mêlé / chiffré std ; QII = clair std / chiffré mêlé ; QIII = même alphabet mêlé des deux côtés).
- Formes : Vigenère (c = p + k), Beaufort (c = k - p), Variant (c = p - k) sur les rangs. Remarque : en clé libre périodique,
  Variant donne EXACTEMENT le clair de Vigenère (clé opposée) ; il n'est pas recalculé (compté comme forme équivalente).
- Jeux de lettres : jeux 0, 25, 26 de W9-Q/jeux.txt (même contenu que W6-F) pour tout ; les 24 jeux à une lettre retirée seulement pour std et KRYPTOS.
- Positions : axe des indices idx de clair ; pour les jeux 25/26 les positions >= 63 ont idx = pos + delta, les positions 34..62 ne sont pas déchiffrées (comme dico2.cs de W9-Q).
Partie B, autoclé par le clair : K_i = P[i-L] (rang de la lettre clé dans l'alphabet côté clair ; pour QI et QII aussi la variante « rang côté chiffré »),
  pas de constante ajoutée. Retards : 10, 11, 12, 30, 31, 32, 33, 49, 50, 51, 52 (liste demandée) ; AJOUT déclaré : 25, 26, 27, 28, 29
  (retards à 0-3 vérifications au jeu de base par chaînes, hors liste de W9-D). Les lettres connues se propagent de L en L par chaînes
  (avant et arrière), toutes les vérifications d'une chaîne comptent ; rejet si l'une échoue. Trois formes distinctes (Vigenère, Beaufort, Variant).
  Mêmes tableaux, mêmes jeux. Nombre de vérifications par chaîne : chaines.js (chaines.txt).
Hors portée : alphabet libre, autoclé par le chiffré, deux étages, recuit/optimiseur.

## Mesure
Note = moyenne des log10-probabilités de quadgrammes (work/W2-P4/quadgrams.txt, chargée comme dico2.cs : plancher log10(0,01/total)) sur les
quadgrammes dont les 4 lettres sont déchiffrées ET non entièrement dans les lettres connues du jeu. Au moins 30 quadgrammes, sinon système « non noté » (compté).
Hasard : K4 contre les 20 premiers mélanges de work/W6-F/melanges.txt (lignes 2-21), mêmes lettres connues aux mêmes positions.
Par texte et par case (partie, groupe de tableaux, construction, p ou L) : meilleure note (sur formes, jeux, alphabets), nombre de systèmes notés, nombre de cohérents.
Alerte : K4 > -5,0 ou K4 >= meilleur mélange de la case + 0,3 -> arrêt, système exact et clair partiel.
10 meilleurs systèmes de K4 : lettres de clé rang par rang.

## Témoins plantés AVANT K4
chiffre.js (séparé du solveur), clairs de work/W4-G/clairs.txt. Clés périodiques = suites de lettres au hasard. Liste dans temoins_liste.js.
Un témoin non retrouvé -> case déclarée non testable.

## Calcul
C# (csc), 3 fils, BelowNormal, < 1 Go. Sorties en fichiers à côté. Variante de lecture : seule la forme du clair décide ; aucun optimiseur.
