
### Point d'étape des vagues 21 à 24 (10:02 le 19/12)
Aucun candidat. Rien n'a passé 24 lettres connues + anglais lisible. 80 entrées au brief, 5 curiosités.
- Vague 21 : lettre perdue ou ajoutée sur clés + flux et rétroaction (W21-A, E69) ; masque + clé + Gromark (W21-B,
  E70) ; tableaux différents par étage (W21-C, E71) : rien.
- Vague 22 : masque + autoclé par le clair + troisième étage (W22-A, E72) ; fermeture par lecture des cellules
  « cohérentes, non discriminées », Playfair mort (W22-C, E73) ; lettre perdue sur les autoclés (W22-B, E74) : rien.
- Vague 23 : deux clés + pas progressif + un flux (W23-C, E75) ; Hill + routes, rails, rotations (W23-B, E76) ;
  masque puis autoclé sur le texte masqué (W23-A, E77) : rien ; deux écarts notés et non retenus.
- Vague 24 : masque + pas progressif (W24-B, E78) ; lettre perdue sur les lots à masque (W24-C, E79) ; clé à
  rétroaction et trois flux connus (W24-A, E80) : rien.
- Contrôle : chaque fiche recomptée à part (code séparé) sur une partie déclarée dans son entrée, zéro écart qui
  change un verdict ; erreurs de fiche relevées et corrigées au brief (W23-C, W24-C) ; un trou de E55 refermé.
- Ce que ces quatre vagues ont fermé : la lettre perdue ou ajoutée sur les familles alignées, les triplets à masque,
  la clé à rétroaction, trois flux connus. Toujours là où 24 lettres donnent 6 vérifications ou plus ; restent NON
  DISCRIMINANTS : grands décalages d'autoclé (E77, E80), périodes 6-7 avec masque (E70), Gromark dans E75.
- Ce qui reste, par intérêt décroissant : 1. un fait nouveau (K5, un indice, une publication) ; 2. ce que 24 lettres
  ne tranchent pas ; 3. les pistes en heures de la carte v2 (accord de l'utilisateur requis) ; 4. les restes en minutes.
- Arrêt de 06:24 à 10:00 : limite d'usage. Reprise sur accord de l'utilisateur.

## Vague 25 (19/12) : déclaration avant calcul
Accord de l'utilisateur à 10:00 (« ok pour la vague 25, on peut lancer en // ») et demande nouvelle : « on explore comment
les curiosités sont des traces de solutions ? ». Trois sous-agents au plus en parallèle : la piste des curiosités
(W25-T, Opus) prend la place de la carte v3, reportée à la vague 26 (consigne prête : work/W25-V/consigne_W25-C.txt).
W25-A et W25-B sont celles préparées à 06:20 : ligne 7 du rang (a) de la carte v2 (T-A-T routes × rotations doubles,
45 à 60 minutes en tranches de 15) et « non fait » des fiches de la vague 24. Chance de chaque piste de calcul : sous
0,05 % (avis de la session principale, inchangé). W25-T : sous 0,1 % de mener à un candidat ; issue attendue « aucune
famille n'atteint le seuil », les cinq passages précédents sur les curiosités ayant tous conclu au bruit.
Deux sous-agents Sonnet (W25-A, W25-B) et un Opus (W25-T), 3 fils au plus chacun, pas de carte graphique, lots de 15
minutes au plus. Consignes complètes : work/W25-V/consigne_W25-A.txt, consigne_W25-B.txt, consigne_W25-T.txt.

### W25-A : clé périodique libre entre deux transpositions, routes × rotations doubles et doubles × doubles
- Hypothèse (modèle de E65, inchangé) : Q[T1[i]] = P[i] ; clé périodique libre de période 1 à 16 sur Q ; C[T2[j]] =
  S(Q[j]) ; 2 tableaux × 2 signes. Lots laissés par E65 : routes (14 760) × rotations doubles (33 722) et l'inverse,
  9,95e8 couples ; rotations doubles entre elles, 1,14e9 couples. 64 systèmes par couple, 8 vérifications ou plus dans
  chacun (mesure de E65) : attendu par hasard environ 1e-2 système par texte pour toute la piste.
- Régression : une tranche d'un lot de E65 et trois de ses témoins. K4 contre les 20 mélanges (au moins 5 si le temps
  manque). Critères de E65 : MORT si K4 n'a aucun système cohérent ; ALERTE s'il en a un là où aucun mélange n'en a.

### W25-B : restes de la vague 24 (lettre perdue ou ajoutée, {RK,GR,GR})
- Hypothèse 1 : les lots de W24-B (masque + clé périodique + pas progressif ; deux clés + pas sur une troisième
  période ; une clé + deux pas) avec une lettre perdue ou ajoutée entre les mots connus : jeux 25 et 26.
- Hypothèse 2 : la même lettre perdue ou ajoutée (définition de W24-C, g énuméré pour les autoclés) sur les lots de
  W24-A : trois flux connus sans clé libre (AAA, AAR, AAG, ARR, ARG, AGG, RRR, RRG) et clé à rétroaction F1 à F5.
- Hypothèse 3 : d_i = c + s1·RK + s2·GR + s3·GR', c libre, jeu de base (non fait par W24-A) : 23 vérifications dans
  chaque système, attendu par hasard nul ; K4 et 5 mélanges, deux tranches de 15 minutes au plus.
- Régressions : jeu 0 ou delta 0 redonne les comptes de la vague 24. Critères inchangés (6 vérifications ou plus).

### W25-T : les curiosités comme traces d'une solution (piste ouverte ; simulation, pas d'attaque)
- Déjà fait, à ne pas refaire : C3 seule (W2-P2), C1 seule (W3-P6), C3 après transposition (W5-C), C1 + C3 + C4
  ensemble sur 88 sous-familles alignées (E41), curiosités + transposition (E48), C5 (E54, E56). Verdict courant :
  « les curiosités ne désignent rien qui ne soit déjà exclu ».
- Question 1 : combien de faits indépendants dans C1 à C5 et les trois écarts non retenus (E52, E75, E77) ? Matrice
  des dépendances sous un nul écrit avant de simuler, probabilité conjointe corrigée.
- Question 2 : pour chaque fait indépendant, ce qu'il impliquerait sur la méthode, les classes de systèmes qui le
  produiraient et leur état (morte, non testable, jamais simulée), et ce qu'il prédit sur les 73 lettres ou sur K5.
- Question 3 : rapport de vraisemblance des familles jamais simulées (fractionnement, digrammes, Hill, autoclés,
  rétroaction, Gromark, progressive, lettre perdue, masque + deux flux, clé entre deux transpositions), avec les
  statistiques déjà fixées dans work/W3-P6/plan.md et work/W9-E/plan2.md. Seuil 100 (celui de W3-P6). Contrôles :
  valeurs de K4 redonnées, deux lignes publiées reproduites (F7 de W3-P6, période 7 Beaufort de E41), puissance.
- Critère : si aucune famille n'atteint 100, la question des curiosités est close (ou « non concluant » si le
  contrôle de puissance échoue). Si une famille l'atteint sans être déjà morte : test exact, tout de suite s'il tient
  en 15 minutes, sinon en vague 26 ; jugé comme toujours sur 24 lettres + anglais, contre 20 mélanges.
- Biais connu : ces statistiques ont toutes été choisies après avoir vu K4 ; aucune statistique nouvelle sur K4.

Lancement des trois sous-agents : 10:02.
