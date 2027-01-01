
### W27-A rendue et vérifiée (13:58) : E86 — masque + clé + autoclé sous lettre perdue : test sans pouvoir, rien de lu
Fiche `results/W27-A.md` (284 mots), rendue à 13:36. Plan créé à 12:10:45, avant tout calcul (premier passage de K4 à
12:16) ; 4 amendements ajoutés en fin de plan ; des erreurs d'heure d'en-tête corrigées par notes ajoutées. Rien de
modifié hors de work/W27-A/ et de sa fiche ; aucun processus laissé en marche.
- Le trou signalé par E84 était réel : les anciens jeux 25 et 26 lisaient la source de l'autoclé à l'indice gravé.
  Ils n'égalent le calcul vrai que pour 51 classes (décalage, place de la lettre) ; 88,5 % des classes (lettre omise)
  et 87,4 % (lettre en trop) n'étaient pas couvertes.
- Lot A (modèle de E50 lot 1 ; 444 et 404 classes, 42 624 et 38 784 cellules par texte, 895 104 et 814 464 essais) :
  K4 a au plus 2 vérifications et aucun système à 6 ou plus ; les mélanges non plus (au plus 1-2). Les 5 084 et 5 448
  cellules côté clair qui portent 6 vérifications ou plus par structure : K4 cohérent dans aucune (MORT là) ; ailleurs
  NON DISCRIMINANT.
- Lot B (modèle de E59 C4) : K4 au plus 1 vérification (ordre clé, autoclé, masque) et 2 (autoclé, masque, clé) ;
  mélanges jusqu'à 2 et 4. NON DISCRIMINANT. 218 332 et 176 503 cellules comptées cohérentes sans être résolues
  (injectivité du masque non décidée dans le budget), sur les 21 textes.
- Lecture par recuit dans l'espace exact des solutions (lecteur étalonné sur témoins et sur systèmes faux avant K4) :
  426 cellules (E50 lot 1 de base 27, E59 C2 63, lot A 208 et 128) : 286 ILLISIBLES, 137 INDÉCIDABLES, 3 « lisibles »
  par la note mais sur 2 à 6 fenêtres seulement (5 à 9 lettres hors mots connus : SOFTH, CTEDANDUB, NTOFTHERB ;
  30 fenêtres exigées) : hasard. C4 : 97 cellules, 2 illisibles, 95 indécidables.
- Incidents déclarés par l'agent : un lot trop long arrêté par lui (son propre processus) et relancé en tranches ; un
  premier lecteur C4 en échec sur un témoin AVANT tout K4, remplacé (amendement 3) ; un défaut de signe du chiffreur
  de la partie 2 corrigé avant K4, témoins relancés (42/42).

Contrôle de la session principale :
- `work/W27-V/verif_w27a_naif.js`, programme à part : ma propre table de classes, énumération naïve de toutes les clés,
  périodes 1 à 3 (méthode de mon contrôle de la vague 14). 6 témoins à lettre perdue plantés par `w27a_temoins.js`
  (chiffreur à part) : 6 retrouvés au bon décalage ; 5 incohérents sans le décalage, le 6e a une période 1 et une
  place avant toutes les sources, où le décalage est invisible par construction (`w27a_tem_verdict.txt`).
- Lot A, périodes 1 à 3, K4 et les 20 mélanges, cellule par cellule contre le fichier de l'agent : 427 392 cellules
  identiques aux deux décalages (K4 cohérent dans 721 et 700), 0 écart ; décalage 0 : 48 384 cellules identiques, K4
  cohérent dans 672 comme en vague 14. Nombres de classes identiques (444, 404, 96).
- Non recompté : lot A périodes 4 à 12, lot B, lecture par recuit (lus dans ses fichiers).
Verdict : aucun candidat. Avec un masque libre, 24 lettres connues ne laissent que 0 à 2 vérifications : le test par
comptes n'a pas de pouvoir sur cette famille, à aucun décalage ; la lecture tue 288 cellules et en laisse 232
indécidables. E86 inséré au brief (sauvegarde `work/W27-V/K4_BRIEF_avant_E86.md`).

## Bilan de la vague 27 (13:58)
- Objet : fermetures de portée a1 à a4 de la carte v3 (E84), à l'échelle de la minute. 2 pistes (Sonnet), lancées à
  12:04, rendues à 13:02 et 13:36. Aucun candidat.
- W27-B (E85) : lettre perdue sur E75 et E71 ; tableaux différents par étage pour clé + deux flux. Une alerte formelle
  de comptes (T1, lettre omise : 1 système à 6 vérifications pour K4, 0 pour les mélanges), recomptée à l'identique et
  MORTE à la lecture (-8,47). G2 : K4 au-dessus des mélanges à 6 vérifications (25 contre 6-16) : 11 cellules, 1 lue
  (bruit), 10 indécidables. 68 cases (lot, niveau) regardées : 4 dépassements de K4, environ 3 attendus par hasard.
- W27-A (E86) : masque + clé + autoclé sous lettre perdue : 0 à 2 vérifications pour tous les textes, test sans
  pouvoir ; lecture : 288 cellules mortes, 232 indécidables.
- Contrôles à part de la session principale, tous identiques, 0 écart : T1, T3a, E75 C3-C5, B1, B3, B4, B5, G2 sur
  les 21 textes ; G1 pour K4 ; lot A de W27-A (périodes 1 à 3) sur les 21 textes ; lecture de l'alerte refaite par un
  programme écrit à part. Non recomptés : E75 C1-C2, G1 pour les mélanges, lot B et lecture de W27-A.
- Non fait par les agents : G3 (environ 5 h, estimé) et G4 (7,8e12) : échelle de l'heure, accord de l'utilisateur requis.
- Reste à l'échelle de la minute : a5 (jeux à lettre retirée pour les lots à masque) et a6 (ordres manquants masque +
  autoclé). W27-A montre que le test par comptes y aura peu ou pas de pouvoir : à faire précéder d'un dénombrement
  sans texte, et à ne calculer que là où 6 vérifications sont possibles.
