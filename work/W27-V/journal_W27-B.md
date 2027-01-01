
### W27-B rendue et vérifiée (13:58) : E85 — une alerte de comptes, morte à la lecture
Fiche `results/W27-B.md` (293 mots), rendue à 13:02. Plan daté 12:12, avant tout calcul ; 4 amendements ajoutés en fin
de plan (non réécrit). Rien de modifié hors de work/W27-B/ et de sa fiche ; aucun processus laissé en marche.
- Partie 1, lettre perdue ou ajoutée (jeux 25 et 26, indice vrai) sur E75 (C1 à C5) et E71 (T1, T3a) : C1 à C4, K4
  n'a rien à 6 vérifications ou plus ; C5, K4 0 (lettre en trop) et 3 (lettre omise), mélanges 0-13 et 0-18 ; T3a, K4
  1 et 38, mélanges 0-21 et 37-747. NON DISCRIMINANT.
- **T1 sous lettre omise : ALERTE formelle de comptes.** K4 a UN système à 6 vérifications (fenêtre 5078, tirée du
  tableau lu par colonnes ; périodes 19 et 2 ; tableaux std-std-KRYPTOS ; trois écritures équivalentes) et aucun des
  20 mélanges n'en a. Ce n'est PAS un candidat : (a) le compte est celui du hasard (0,2 écriture attendue par texte,
  soit environ 4 sur les 21 textes ; 3 vues) ; (b) sa lecture est du bruit : les 24 lettres connues fixent 16 des 19
  rangs d'une clé et les 2 de l'autre, 56 lettres se lisent, les 32 hors mots connus sont HMBQFSTAUAFOMVFP et
  ZFCJOHRDQBTMJIVE (note -8,47 ; en lisant aussi la zone 34-62 pour chacune des 30 places de la lettre, au mieux -8,18 ;
  anglais vers -4,2). MORT à la lecture. T1 sous lettre en trop : K4 rien, un mélange en a 4.
- Partie 2, tableaux différents par étage pour une clé libre (p 1-20) + deux flux, autoclés à tout étage : B1, B3, B4 :
  K4 rien à 6 vérifications ou plus ; B5 : 3 (mélanges 0-3) ; G1 : 30 à 6 et 1 à 7 (mélanges 13-38 et 0-14) ; G2 : 25 à
  6 et 1 à 7 (mélanges 6-16 et 0-3). G3 (environ 5 h, estimé) et G4 non faits.
- Deux « curiosités » de comptes de l'agent, examinées : G2 à 6 vérifications (K4 au-dessus des 20 mélanges) : 11
  cellules distinctes ; une seule se lit assez (76 lettres) et c'est du bruit (-8,44) ; les 10 autres ne donnent que 2
  à 10 lettres hors mots connus (autoclé par le clair à grand décalage) : indécidables. B5 à 5 vérifications (110
  contre 3-40) : 96 des 110 sont UNE cellule (autoclé clair de décalage 5, période 9) répétée sur 32 fenêtres en 6
  suites de fenêtres consécutives du tableau lu en diagonale (texte régulier : décaler la fenêtre conserve les 5
  vérifications) ; meilleure lecture -7,35. Bruit.
- Comment lire « K4 au-dessus des 20 mélanges » : par hasard, une fois sur 21 par case (lot, niveau). La piste a
  regardé 68 cases : environ 3 attendues, 4 vues (T1 lettre omise à 6 ; G2 à 6 ; B5 à 5 ; B4 à 4, une cellule écrite
  4 fois). Aucune meilleure lecture de K4 ne dépasse -6,4.

Contrôle de la session principale (programmes à part dans work/W27-V/, chacun validé sur ses témoins plantés AVANT K4) :
- Dénombrement sans texte : 70, 72 et 66 structures testables aux décalages 0, +1, -1 : identique.
- T1 : `verif_d7_d.js` (mon recomptage de la vague 21 lu à l'indice vrai, fabriqué par `patch_verif_d7.js`). 8 témoins
  à lettre perdue plantés par `d7d_temoins.js` (chiffreur à part) : 8 retrouvés au bon décalage, 0 sans le décalage.
  Régression au décalage 0 : les 2 écritures du système de la vague 21. Lettre omise, K4 et les 20 mélanges : K4 3
  écritures (fenêtre 5078, v 41, 47, 53, périodes 19 et 2), mélanges 0 : IDENTIQUE. Lettre en trop, K4 et M01-M06 :
  K4 0, M06 4 : IDENTIQUE.
- Lecture de l'alerte : `lit_d7_d.js`, écrit à part (redonne la note -8,17 du système de la vague 21 ; relit sans
  faute le clair des 8 témoins) : même lecture que l'agent, lettre pour lettre (`lit_d7_d_k4_alerte.txt`).
- T3a : `verif_d7_t3a_d.js` (6 témoins retrouvés, 0 sans le décalage ; régression identique à la vague 21) : les 21
  textes aux deux décalages : 681 valeurs non nulles identiques, 0 écart.
- E75 C3, C4, C5 : `verif_w23c_d.js` (6 témoins ; régression au décalage 0 identique : 217 lignes) : les 21 textes aux
  deux décalages : 424 lignes identiques, 0 écart.
- Partie 2 : `verif_p2.js`, écrit d'après le plan (8 témoins de `p2_temoins.js` retrouvés, lectures sans faute) :
  B1, B3, B4, B5 sur les 21 textes : 85 valeurs identiques, 0 écart ; systèmes de K4 et lectures identiques (B5 : les
  113 systèmes à 5 vérifications ou plus).
  G2 sur les 21 textes : 70 valeurs identiques, les 26 systèmes de K4 et leurs lectures identiques. G1 pour K4 seul
  (1,2e11 systèmes) : 14 656, 609, 30 et 1 systèmes à 4, 5, 6 et 7 vérifications, identiques ; les 31 systèmes et leurs
  lectures identiques.
- Origine de la grappe B5 : `grappe_b5.txt` ; origine des fenêtres 5078 et 4786 : `ou_fenetre_alerte.txt`.
- Non recompté : C1, C2 (autoclés sous lettre perdue), G1 pour les mélanges.
Verdict : aucun candidat. E85 inséré au brief (sauvegarde `work/W27-V/K4_BRIEF_avant_E85.md`).
