# W10-P : lecture directe, résultats détaillés (17/12/2026, 14:35 à 15:50, horloge machine)

## Programmes (tous dans work/W10-P/)
periodes.js, chaines.js (listes de vérifications) ; lecture.cs / lecture.exe (solveur) ; chiffre.js + temoins_liste.js (chiffreur des témoins, séparé) ;
verif_temoins.js ; agreg.js ; bilan.js. Sorties : cases_temoins.tsv, cases_k4.tsv, agreg_k4.txt, agreg_k4_resume.txt, bilan_k4.txt,
temoins_resultats.txt, periodes.txt, chaines.txt. Plan déclaré avant tout calcul sur K4 : plan.md.

## Portée exacte
Partie A (clé périodique), toutes les p de 1 à 52 à moins de 4 vérifications par jeu (periodes.txt). Jeu de base : 25 (3), 26 (1), 27, 28, 29 (0), 30 (1), 31 (2), 32 (3), 50 (3), 51 (2), 52 (1).
Jeux 25 et 26 : 25-29 / 26-30 / 26-31 etc. (voir periodes.txt) ; les 24 jeux à une lettre retirée ajoutent 25-33 et 49-52 selon la lettre.
Tableaux : std (1), KRYPTOS (1 alphabet, 3 constructions), 1 264 808 alphabets de la liste (dédoublonnés, sans std ni KRY) x 3 constructions (QI, QII, QIII).
Formes : Vigenère et Beaufort calculées ; Variant donne exactement le clair de Vigenère (clé opposée) donc non recalculée.
Partie B (autoclé par le clair) : retards 10, 11, 12, 30-33, 49-52 (liste demandée) + AJOUT 25-29. Trois formes distinctes, rang de la lettre-clé côté clair
(et côté chiffré pour QI et QII sur alphabet mêlé), pas de constante. Propagation par chaînes mod L (avant et arrière), rejet à la première vérification fausse.
Jeux : 0, 25, 26 pour tout ; 24 jeux à une lettre retirée pour std et KRYPTOS seulement.
Nuance : en chaînes (transitif), les vérifications d'autoclé au jeu de base sont L=10 : 14, L=11 : 13, L=12 : 12 (E43 ne comptait que les paires directes). Ces trois retards sont donc des tests EXACTS au jeu de base ;
seuls les jeux 25/26 (4, 2, 1 vérifications) et les jeux à une lettre retirée laissent des systèmes à noter. Jeu de base L=30 : 1, 31 : 2, 32 : 3, 33 : 4, 49 : 4, 50 : 3, 51 : 2, 52 : 1.

## Essais (K4, un texte)
Systèmes testés 1,154e9 ; cohérents 3,57e8 (la plupart aux périodes à 0 vérification) ; notés (au moins 30 quadgrammes) 1,06e8. Même ordre pour chaque mélange (moyenne 1,154e9 / 3,57e8 / 1,06e8).
Cases (partie, groupe de tableaux, construction, p ou L) : 203. K4 noté dans 95 ; 40 cases cohérentes mais moins de 30 quadgrammes (non testables) ; 68 cases sans aucun système cohérent pour K4 (exclusion exacte).

## Témoins plantés (verif_temoins.js, temoins_resultats.txt)
22 plantés, 16 retrouvés premiers de leur case (clair exact sur toutes les lettres fixées, note -3,9 à -4,9, 30 à 80 quadgrammes) :
std p27 V (-4,11 ; 38 quadgrammes) ; KRY QIII p28 B (-3,95 ; 34) ; QIII liste p29 V (-4,11 ; 52) ; QI liste p31 Variant (-4,03 ; 40) ; QII liste p32 B (-4,00 ; 34) ;
autoclé L11 QIII (-4,03 ; 55 ; trouvé au jeu 25, clair juste) ; L31 QII (-4,02 ; 40) ; p27 avec UNE lettre connue fausse (-4,33 ; 35) ; KRY QI p30 B (-3,93 ; 35) ; QIII liste p26 jeu 25 (-4,23 ; 34) ;
std p25 (3 vérifications, -4,17 ; 37) ; autoclé std L10 (-4,19 ; 80), KRY QIII L33 Variant (-3,91 ; 32), QIII liste L12 jeu 25 (-4,86 ; 44), QIII liste L27 B (-3,92 ; 44), std B p26 jeu 26 (-4,30 ; 30).
NON retrouvés (tous par manque de quadgrammes, moins de 30, donc cases non testables) : p51 (T05), p52 (T10), L50 (T15), L49 (T17), L52 jeu 26 (T20), et p28 au jeu 26 (T12 : moins de 30 quadgrammes, 0 note au jeu 26).
Bruit : au plus -5,4 par quadgramme sur K4 et mélanges pour 7,6e6 systèmes notés par case, contre -3,9 à -4,3 pour les témoins : un système réel de ces familles serait vu avec une marge d'environ 1,2.

## K4 contre 20 mélanges
Aucune alerte : K4 n'atteint jamais -5,0 ; marge maximale sur le meilleur mélange de la case +0,149 (A BIG QII p29), K4 premier dans 8 cases sur 95 (4,5 attendues par hasard), rang moyen 0,55 (0,5 attendu).
Meilleur K4 : -5,889 (A, liste, QII, p28, jeu 25, 30 quadgrammes) contre -5,391 pour le meilleur mélange (QIII p27). Meilleur par famille de cases : voir agreg_k4_resume.txt.
Les 10 meilleurs systèmes de K4 (agreg_k4_resume.txt) sont tous des clairs de bruit (lettres de clé sans structure, par exemple VEVJLKKPVFYTIJKKZ....UAWXAZV) ; 9 sur 10 aux jeux 25 et 26 avec 30 à 34 quadgrammes (limite du seuil).

## Cases non testables (K4 : moins de 30 quadgrammes)
Partie A : p 33 (jeux à lettre retirée), 49, 50, 51, 52 ; jeux 25/26 : peu de quadgrammes, à la limite de 30 pour p 26-29 (au-dessus, sous le seuil). Pour std et KRYPTOS la plupart des cases n'ont aucun système cohérent pour K4 (exclusion exacte).
Partie B : L 33, 49, 50, 51, 52. L 10 : test exact seulement (K4 0 cohérent, mélanges 3 232 au total sur les jeux 25 et 26 : plus bas que les mélanges, sans portée).
Voir bilan_k4.txt pour la liste complète.

## Écarts au plan
1. AJOUT de la partie B : retards 25-29 (à 0-3 vérifications en chaînes), déclaré dans le plan.
2. Variant périodique non recalculé (même clair que Vigenère).
3. Une seule convention de rang de clé pour l'autoclé (côté clair), plus la variante côté chiffré pour QI/QII ; pas de constante ajoutée.
4. Jeux 25/26 : positions 34 à 62 non déchiffrées (comme W9-Q), d'où peu de quadgrammes : ces jeux sont à la limite des 30 requis.
5. L'alphabet KRYPTOS n'est testé qu'une fois (constructions QI, QII, QIII) ; std seulement std/std. QI/QII avec l'autre côté en KRYPTOS (s = KRY) non fait.
6. Wrong-letter : les 24 jeux à lettre retirée seulement pour std et KRYPTOS ; les alphabets de la liste n'ont aucune tolérance à une lettre fausse sur un rang vérifié.

## Verdict
MORT dans la portée testable : aucune alerte, K4 dans le bruit des mélanges dans toutes les cases notées, témoins retrouvés (16/22 ; les 6 autres : cases à moins de 30 quadgrammes déclarées non testables).
