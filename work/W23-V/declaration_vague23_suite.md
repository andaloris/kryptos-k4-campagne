
## Vague 23, suite (19/12) : déclaration avant calcul des pistes W23-B et W23-C
Choisies dans la liste « testable en minutes » de la carte (work/W20-C/carte_v2.md, points 5 et 6) ; les points 1 à 4
sont faits (E69 à E74) ou en cours (W23-A). Rien n'a tourné sur K4 pour ces pistes. Processeur seul, carte libre.

**W23-B (Sonnet) : Hill 2x2 et 3x3 affines + UNE transposition hors W5-C** (carte : « Hill + T », état partiel).
E55 n'a testé que la famille W5-C. Reste : les 50 818 groupes de E54 (routes de grille, rail, rotations), transposition
avant ou après Hill. Test linéaire exact : 18 vérifications en 2x2, 12 en 3x3 ; cellule testable à 6 ou plus ; K4
contre 20 mélanges (jeu de base pour les mélanges en 3x3). En plus, si le temps le permet : Hill 2x2 + autoclé par le
clair (non couvert par E55). MORT si K4 n'est cohérent dans aucune cellule testable ; ALERTE si K4 est cohérent dans
une cellule testable où aucun mélange ne l'est. Attendu par hasard : 26^-18 par cellule en 2x2, donc zéro.
Consigne : work/W23-V/consigne_W23-B.txt. Chance : sous 0,05 % (avis de la carte). Coût : minutes.

**W23-C (Sonnet) : trois flux connus, sans clé libre** (carte, point 6). Déclaration détaillée au lancement.

W23-B lancée à 04:49.
