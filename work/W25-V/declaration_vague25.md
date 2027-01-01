## Vague 25 (19/12) : déclaration avant calcul

Choix : toujours sans réponse de l'utilisateur sur une piste d'une à deux heures, je reste sur les minutes. Après la vague 24,
le rang (a) de la carte v2 (work/W20-C/carte_v2.md, « Ce qui reste ») ne contient plus que sa ligne 7 (T-A-T routes ×
rotations doubles, 45 à 60 minutes en tranches de 15) et les « non fait » des fiches de la vague 24. La troisième piste
est une mise à jour de la carte (sans calcul), pour savoir s'il reste autre chose en minutes avant de proposer à l'utilisateur
les pistes en heures. Chance de chaque piste de calcul : sous 0,05 % (avis de la session principale, inchangé).
Deux sous-agents Sonnet (W25-A, W25-B) et un Opus (W25-C), 3 fils au plus pour chaque piste de calcul, pas de carte
graphique, lots de 15 minutes au plus. Consignes complètes : work/W25-V/consigne_W25-*.txt.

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

### W25-C : carte des superpositions, version 3 (lecture et synthèse, aucun calcul sur K4)
- Mettre à jour les états de la carte v2 avec E69 à E80 ; relever tous les « non fait » de E50 à E80 avec leur coût ;
  chercher les trous (cases dites couvertes que la portée réelle ne couvre pas, comme les 28 groupes de E55) ; classer
  ce qui reste en minutes, en heures, non testable ; proposer au plus 6 pistes pour la vague 26, ou dire que le rang
  « minutes » est vide.
