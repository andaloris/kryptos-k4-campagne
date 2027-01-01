
## Vague 24 (19/12) : déclaration avant calcul

Choix : sans réponse de l'utilisateur sur une piste d'une à deux heures, je reste sur les pistes « en minutes » de la carte
(work/W20-C/carte_v2.md, section « Ce qui reste », rang (a)). Restent dans ce rang : la lettre perdue sur les lots à
masque (ligne 1), masque + clé progressive + mot-clé (ligne 4, signalé non fait par E75), la clé à rétroaction et les
trois flux sans inconnue (ligne 6), T-A-T routes × rotations doubles (ligne 7, 40 à 60 minutes, gardée pour la vague 25).
Chance de chaque piste : sous 0,05 % (avis de la session principale, inchangé). Trois sous-agents Sonnet, 3 fils au plus
chacun, pas de carte graphique, lots de 15 minutes au plus. Consignes complètes : work/W24-V/consigne_W24-*.txt.

### W24-A : clé à rétroaction (classe D2) et trois flux connus sans clé libre
- Hypothèse 1 : la clé k_i (un des 4 flux d : std ou KRYPTOS, c-p ou c+p) suit une récurrence à coefficients libres dans
  Z26 nourrie par le texte : k_i = a·k_(i-1) + b·x_(i-L) + e (x = chiffré ou clair, L 1 à 96), ses variantes d'ordre 2,
  à distance m (2 à 12, 30 à 52), à deux textes, et avec un terme progressif. Test exact (énumération ou Gauss modulo 2
  et modulo 13). Environ 1e3 à 1e5 cellules par forme, 16 à 19 vérifications dans les cellules pleines : attendu par
  hasard quasi nul. Régression : a = 0 redonne l'autoclé simple (E5).
- Hypothèse 2 : d_i = c + s1·t1 + s2·t2 + s3·t3, c constante libre, flux parmi autoclé par le chiffré (L 1 à 96), 17 430
  fenêtres de la sculpture, 221 082 flux Gromark ; lots {AC,AC,AC}, {AC,AC,RK}, {AC,RK,RK}, {RK,RK,RK}, {AC,AC,GR},
  {AC,RK,GR}, {RK,RK,GR}. Jusqu'à 1e13 systèmes par texte, presque tous à plus de 20 vérifications : attendu par hasard
  quasi nul. Régression : sans troisième flux, le lot p = 1 de E58.
- Critères : test exact ; testable à 6 vérifications ou plus ; MORT si K4 n'a aucun système cohérent à 6 ou plus ; ALERTE
  si K4 en a un là où aucun mélange n'en a, ou lecture au-dessus de -5,2 et du meilleur mélange de 0,3.

### W24-B : masque libre + clé progressive + mot-clé ({G,M,V}), et pas progressif sur une troisième période
- Hypothèse 1 : le modèle de E70 (masque 26! + clé périodique libre p 1 à 7 + un flux connu) où le flux est un pas
  progressif d·floor(i/q), d 1 à 25, q = p puis q 1 à 26 ; mêmes places du masque que E70, 2 tableaux, tous les signes.
  Environ 650 flux au lieu de 221 082 : quelques secondes par lot. Régression : E70 avec le flux Gromark ; d = 0.
- Hypothèse 2 : d_i = k1[i mod p1] + k2[i mod p2] + d·floor(i/q), les 250 couples de E57, q 1 à 48 autre que p1 et p2
  (q = p1 ou p2 : E57 A3, régression) ; puis une clé libre p 1 à 20 + deux pas. Environ 1e6 systèmes par texte, dont
  les classes équivalentes sont à signaler.
- Critères : ceux de E70 pour la partie 1 (cellule testable quand au plus 1 mélange sur 20 y est cohérent) ; ceux de E57
  pour la partie 2 (6 vérifications ou plus).

### W24-C : une lettre perdue ou ajoutée (classe D1) sur les lots à masque de E62
- Hypothèse : le texte gravé diffère du vrai chiffré par une lettre entre les mots connus (delta +1 omise, g 34 à 63 ;
  delta -1 en trop, g 34 à 62 ; définition de W22-B, E74), appliquée à masque libre + DEUX flux énumérés (fenêtre,
  Gromark, clé progressive, autoclé par le chiffré), masque en premier, en dernier ou entre les flux.
- Lots : L1 sans autoclé ({RK,RK}, {RK,GR}, {GR,GR}, clé progressive), deux alignements de plus par lot ; L2 avec autoclé
  par le chiffré, g énuméré ; L3 (si le temps le permet) E59 C3. Jusqu'à 2 × 9,2e11 cellules : découpé en lots de 15
  minutes, avec moins de mélanges si nécessaire (au moins 5).
- Régression : delta = 0 redonne E62. Critères de E62, inchangés.
