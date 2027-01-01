Source : work/W20-C/carte_v2.md, liste « testable en minutes », rangs 1, 2, 3 et 6 (annoncés à l'utilisateur à 00:13).
Critères communs, comme en vagues 19 et 20 : plan daté avant tout calcul sur K4 ; tableau sans texte ; témoins plantés
par un chiffreur séparé, avant K4, rejoués avec le programme final ; régression sur les comptes d'origine ; K4 contre
les 20 mélanges de work/W13-K/textes_nul.txt ; 3 fils au plus, pas de carte, lots de 15 minutes au plus ; un ex aequo
compte pour le mélange ; lecture hors mots connus : alerte au-dessus de -5,2 ET de 0,3 au-dessus du meilleur mélange.
Chance annoncée par piste : moins de 0,02 %. Consignes envoyées : work/W21-V/consigne_W21-A.txt, -B.txt, -C.txt.
### W21-A (Sonnet) : lettre perdue ou ajoutée dans la gravure, systèmes à clés libres + flux ; clé à rétroaction
Hypothèse D1 : le texte gravé diffère du vrai chiffré par UNE lettre entre les deux mots connus (positions 34 à 62) :
omise (delta = +1, jeu 26 de work/W6-F/jeux.json) ou en trop (delta = -1, jeu 25). Pour le bloc 2 (63 à 73), tout ce
qui dépend de la position se lit à l'indice i + delta : rang de clé, lettre de fenêtre, chiffre Gromark, pas de la clé
progressive. Les autoclés sont HORS portée (il faut alors la position de la lettre perdue : 29 cas, vague suivante).
Lots rejoués sur les jeux 25 et 26, mêmes portées et mêmes critères que les lots d'origine (testable = 6
vérifications ou plus ; alerte à 8 ou plus là où aucun mélange n'en a) : E57 A3 (deux clés libres + clé
progressive) et A4 (+ Gromark) ; E58 B6 (une clé libre + deux fenêtres) ; E60 G3 (clé + Gromark + fenêtre) et G4 (clé
+ deux Gromark). E53 avait déjà ses 27 jeux. Régression : delta = 0 redonne les comptes d'origine.
Seconde partie (classe D2) : clé à rétroaction sur les 24 valeurs de clé connues (C-P ou C+P, deux tableaux) :
R1 kappa_i = a*kappa_(i-1) + b*x_(i-L) + e (x = chiffré ou clair, L 1-96), R2 kappa_i = a*kappa_(i-1) +
b*kappa_(i-2) + e, R3 kappa_i = a*kappa_(i-L) + e (L 2-12 et 30-52) ; a, b, e de 0 à 25. Jusqu'à 22 transitions
pour 3 paramètres : très testable. MORT si K4 n'a aucun réglage cohérent testable.
### W21-B (Sonnet) : masque + mot-clé + Gromark ; lettre perdue ou ajoutée, systèmes à masque libre
Partie 1, case neuve {GR,M,V} de la carte : masque monoalphabétique libre + clé périodique libre de période 1 à 7 +
flux Gromark (221 082 flux, deux signes, deux tableaux, les quatre ordres du masque de E50 lot 2). Test exact de E50
(cycles de la clé, puis masque injectif). Régression : le même programme nourri des fenêtres redonne E50 lot 2.
Partie 2, hypothèse D1 (même modèle que W21-A), jeux 25 et 26 : la partie 1 ; E50 lot 2 (masque + clé + fenêtre) ;
les lots de E62 sans autoclé (masque + deux flux parmi fenêtre, Gromark, clé progressive) ; E59 C5 si le temps le
permet. Critères de E50 et E62 : cellule testable quand au plus 1 mélange sur 20 y est cohérent ; MORT si K4 n'est
cohérent dans aucune cellule testable ; alerte si K4 est cohérent à 6 vérifications ou plus là où aucun mélange ne
l'est, ou si son nombre de cellules cohérentes dépasse celui de tous les mélanges.
### W21-C (Sonnet) : trois étages alignés sur des tableaux DIFFÉRENTS (classe D7)
Chaque étage : rang de sortie = e*rang d'entrée + clé, dans SON tableau (std ou KRYPTOS), e = +1 ou -1 ; la lettre
est gardée entre deux étages ; les trois tableaux non tous égaux (6 combinaisons). T1 (E53) : deux clés libres + une
fenêtre de la sculpture en position 1, 2 ou 3, couples de périodes de E53 ; cohérence exacte par propagation (26
valeurs de départ par composante, méthode de E52 lot B) ; vérifications effectives = cycles - 1 par composante ;
structures à 6 ou plus seulement. T2 (E57) : clé progressive, autoclé par le chiffré en dernier étage, Gromark selon
la mesure. T3 (E58) : une clé libre en position 2 entre deux flux (rencontre au milieu), puis clé en position 1 ou
3 sur les 2 070 fenêtres de K1 à K3 si le temps le permet. Régressions : trois tableaux égaux = E53 ; force brute
pour p1 + p2 <= 4 ; flux nul = E39. Le hasard attend de l'ordre d'un système par texte à 6 vérifications effectives
en T1 : le verdict se lit contre les mélanges. MORT si K4 n'a aucun système cohérent testable ou pas plus que les
mélanges à chaque niveau ; alerte à 8 vérifications ou plus là où aucun mélange n'en a.
Reporté à la vague 22 (consigne prête : work/W21-V/brouillon_vague22_masque_autocle_clair.txt) : masque + autoclé par
le clair + un troisième étage ; lots à autoclé de D1 avec la position de la lettre perdue énumérée.
