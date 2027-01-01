
## Vague 22 (19/12) : déclaration avant calcul
Trois pistes à l'échelle de la minute, trois sous-agents au plus, processeur seul (3 fils chacun), carte graphique libre.
Consignes complètes : work/W22-V/consigne_W22-A.txt, -B.txt, -C.txt. Rien n'a tourné sur K4 pour ces pistes.

**W22-A (Sonnet) : masque libre + autoclé par le clair + un troisième étage** (carte, groupe A1-v1 : {AP,M,V} {AC,AP,M}
{AP,AP,M} {AP,GR,M} {AP,M,RK} {AP,G,M}). Masque avant, après ou entre (modèles X2, X3, X4), et autoclé sur le texte
masqué (X1). Troisième étage : aucun (régression E20), autoclé par le chiffré en dernier, second autoclé par le clair,
fenêtre (17 430), Gromark (221 082), clé progressive (575), clé périodique libre de période 1 à 7. Décalages lisibles :
1 à 12 et 30 à 52. Test exact ; K4 contre 20 mélanges ; cellule testable si au plus 1 mélange y est cohérent.
MORT si K4 n'est cohérent dans aucune cellule testable ; NON DISCRIMINANT (et non « mort ») là où les cellules
cohérentes n'ont que 0 à 2 vérifications ; ALERTE à 6 vérifications ou plus où aucun mélange n'est cohérent, ou si K4
dépasse tous les mélanges en nombre de cellules, ou lecture au-dessus de -5,2 et du meilleur mélange de 0,3.

**W22-B (Sonnet) : une lettre perdue ou ajoutée dans la gravure, systèmes à autoclé** (suite de E69 et E70). Indice
vrai = i + delta pour le second mot connu. Autoclé par le clair : seul l'écart entre les deux mots connus change de
delta, la position de la lettre n'intervient pas. Autoclé par le chiffré : il lit le vrai chiffré, donc la valeur au
second mot connu dépend de la position g de la lettre (34 à 63 si omise, 34 à 62 si en trop) ; g est énuméré et les
configurations distinctes gardées. Lots : E58 B1 à B5, E60 G1 et G2, E57 A1 et A2, puis les lots à autoclé de E62.
Le nombre de systèmes est multiplié par les configurations de g (au plus 12 par décalage) : l'attendu par hasard
monte d'autant, K4 se lit contre les 20 mélanges. Critères des lots d'origine : testable à 6 vérifications ou plus ;
ALERTE à 8 ou plus là où aucun mélange n'en a, ou lecture au-dessus de -5,2 et du meilleur mélange de 0,3.

**W22-C (Opus) : fermeture des cellules cohérentes non départagées.** 216 cellules « masque + clé de période 6 ou 7 +
flux » (E70 et E50 lot 2) puis 19 cellules à clé-mot (17 bifide ou trifide, E68 ; 2 Playfair, E67). Pour chacune,
recherche des parties libres de la clé (cases du masque ou du carré, valeurs de clé) qui donnent de l'anglais hors
mots connus, les 24 lettres connues restant justes. Une telle recherche ajuste une trentaine d'inconnues sur 73
lettres et monte au-dessus du hasard même sur une cellule fausse : le verdict se lit contre un étalonnage fait AVANT
K4, à budget égal : (a) témoins vrais, dont le clair doit être retrouvé, sinon la méthode ne ferme rien et c'est dit ;
(b) au moins 200 cellules cohérentes des mélanges, fausses par construction. ALERTE si une cellule de K4 dépasse
toutes les fausses de 0,3 et atteint la zone des témoins vrais. Sinon FERMÉ, dans la limite de la puissance mesurée.

Chance, dite avant : faible pour les trois (familles à trois étages peu économes, lettre perdue sans indice externe) ;
W22-C ne teste aucune hypothèse neuve, elle transforme des « non discriminant » en « fermé » ou en « ouvert ».
Arrêt immédiat et message à l'utilisateur si 24 lettres connues justes ET reste lisible en anglais.
