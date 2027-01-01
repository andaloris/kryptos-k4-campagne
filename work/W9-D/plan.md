# W9-D - plan declare AVANT tout calcul sur K4 (16/12/2026, horloge machine 23:45)

## Hypotheses
D1. K4 = deux cles periodiques superposees, alignees (lettre i en face de lettre i) : etage a = un MOT de la liste W9-L
 (814 315 mots, 3-24 lettres, phase f), etage b = cle quelconque de periode p2 1-26. Chance a priori : 0,3 a 0,5 %.
D2. K4 = tableau a alphabet mot-cle A (654 267 alphabets de W9-L) avec une cle non periodique simple : (a) autocle par le clair,
 (b) autocle par le chiffre, (c) cle progressive. Chance a priori : 0,3 %.

## Cadre
Positions 0-indexees, indice de cle t(i) = i (i<63) ou i+delta (i>=63), delta 0 (jeu de base). 27 jeux de work/W6-F/jeux.json.
Textes : K4 + 20 premiers melanges de work/W6-F/melanges.txt. Code : work/W7-C/common.js (donnees), solveurs C# (csc), chiffreur de
temoins separe en JS (chiffre.js). Alphabets : std ou KRYPTOS ; rang x = indice dans l'alphabet considere ; arithmetique mod 26.
Forme "retrait" : une lettre connue fausse = on retire son equation (masque de candidats comme W7-C).
Calcul : jeu de base + 24 jeux a une lettre retiree sur les 21 textes (le masque de candidats donne les 24 retraits en un seul
passage) ; les deux jeux decales (-1, +1) sur K4 et 5 melanges seulement (ecart declare au budget : spec = 26 jeux sur K4 + 5 melanges).

## D1 : equations
Etage 1 : clair P sur tableau A1 (std ou KRYPTOS), x1 = A1[ s1*idx(P) + e1*a ], a = idx_A1( mot[(t+f) mod p1] ), (s1,e1) = Vig (+,+), Beau (-,+),
Var (+,-). Etage 2 : C = A2[ s2*idx(x1) + b[t mod p2] ], s2 = +-1 (Vig et Var = meme systeme, cle b changee de signe ; la cle est
rapportee en convention Vig/Beau). Ordre 1 puis 2 (clair -> etage a -> etage b), ou 2 puis 1 quand A1 != A2 (meme tableau : les deux
ordres sont equivalents, 4 couples (S,c) distincts seulement). Configurations : meme tableau 2 x 4 = 8 ; tableaux differents
2 couples x 2 ordres x 6 = 24 ; total 32. A chaque position connue on calcule la valeur de b exigee ; coherence = memes valeurs
aux positions de meme t mod p2. Verifications = 24 - classes distinctes touchees ; on retient >= 4.
Essais : (mot,phase) = 7 771 887 ; x 32 configurations x 26 periodes = 6,47e9 systemes par jeu et par texte.
Faux positifs attendus (jeu de base, un texte, 24/24, >= 4 verifications) : voir plan_calc.txt : E = 21 (presque tout a p2 = 24,
5 verifications ; p2 = 25 et 26 non testables ; p2 <= 23 : E < 0,04 au total). Avec une lettre retiree : E plus grand, mesure sur les melanges.
Pour chaque systeme coherent : b ecrit, mot de la liste ? (correspondance a jokers), dechiffrement des lettres fixees, quadgrammes.
Non couvert : p1 > 24 ou < 3, p2 > 26, stage b non aligne, etage a hors liste.

## D2 : equations (r_X(x) = rang de x dans X ; c = constante libre 0-25)
Dispositions (clair, chiffre) : QIII (A,A), QI (A,std) et (A,KRYPTOS), QII (std,A) et (KRYPTOS,A) : 5 combinaisons.
a) r_C(C_i) = r_P(P_i) + e*r_P(P_{i-L}) + c, e = +-1, L 1-12 et 30-52 (35 retards). Verifications = (paires connues (i,i-L)) - 1 :
   seuls L 1-9 et 34-48 sont >= 4 ; les autres sont comptes non testables. E = 30 (mondial, un texte : L=34 et L=48 a 4 verif.).
b) r_C(C_i) = r_P(P_i) + e*r_C(C_{i-L}) + c, L 1-96 ; verifications = (positions connues i >= L) - 1 : testable L <= 69. E = 15.
c) r_C(C_i) = s*r_P(P_i) + k[t mod p] + d*floor(t/p), s = +-1, p 1-24, d 1-25 (d = 0 = cle periodique : fait par W9-Q), k libre.
   Verifications = 24 - classes distinctes ; >= 4. E = 14.
Essais par texte : a) 2,3e8 ; b) 6,3e8 ; c) 3,9e9.
Clair : a) tous les rangs determines si L <= 12 (chaque chaine contient une lettre connue) ; b) clair fixe pour i >= L ; c) fixe aux classes touchees.

## Temoins (avant K4), chiffres par chiffre.js (code distinct des solveurs), clairs de work/W4-G/clairs.txt (24 lettres connues en place)
D1 : 6 temoins justes (configurations, p2 = 11, 12, 13, 24, p1 10-13) + 1 avec une lettre connue fausse ; D2 : 2 par famille a, b, c
(un juste, un avec lettre fausse) sur des alphabets tires de la liste. Le solveur doit les retrouver (au jeu de base ou au jeu de retrait).

## Criteres
Alerte : 24/24 justes ET clair fixe, quadgramme moyen > -4,8 (table work/W2-P4/quadgrams.txt), ou clair partiel lisible. Arret, rien soumis.
Hasard : K4 contre 20 melanges, coincidences DISTINCTES (flux de cle distincts), rang de K4 sur 21. Testable : log10(1/FP) >= 4.
Calculs : au plus 3 fils, BelowNormal, tranches < 30 min avec reprise, charge < 88 % sinon attente.

## Precisions ajoutees avant la passe K4 (horloge machine 23:52, temoins deja retrouves : D1 7/7, D2a 3/3, D2b 3/3, D2c 3/3)
- Les 24 jeux a une lettre retiree sont evalues par le masque de candidats (une lettre connue fausse = equation retiree) pendant la passe du jeu de base,
  sur les 21 textes. Une coincidence a une erreur n'est comptee que si ses verifications restantes sont >= 4.
- Jeux decales -1 / +1 : D1 et D2c seulement (les autocles D2a, D2b comptent leurs retards en positions gravees : le decalage est sans effet),
  sur K4 + 5 melanges (ecart declare au budget), exact sans tolerance.
- Coincidences distinctes : flux de cle distincts (D1 : mot-phase donnant le meme flux sur 97 lettres compte une fois dans une tranche ; des doublons
  entre tranches sont possibles, meme biais sur tous les textes) ; D2 : (alphabet, disposition, signe, retard/periode, constante).
- Retards D2a non testables (L 10-12, 30-33, 49-52 : < 4 verifications) et D2b L > 69 : comptes non testables, non calcules. D1 p2 = 25, 26 : < 4 verifications,
  seule la coherence exacte est comptee a part.
- Alerte automatique : un clair (partiel ou complet) dont les 24 lettres connues sont justes, avec >= 20 quadgrammes fixes et moyenne > -4,8.
  Curiosite : moyenne > -5,5 sur >= 8 quadgrammes.

## Reprise 17\/12 11:57 : coupure par limite d'usage ; le pilote s'etait arrete apres la tranche d1_base_0 (code de sortie lu nul : defaut du pilote, corrige,
la reussite est maintenant lue par la marque #FIN). Rythme mesure : 102 000 mots en 8,8 min a 2 fils sous charge 100 % -> D1 complet environ 75 min : portee INCHANGEE.
Charge a la reprise : voir pilote.log (3 fils si <= 88 %, le gouverneur limite les coeurs au besoin).

## 17/12 12:58 : correction d'un defaut (tableau des mots par longueur trop court pour p2 = 25, 26 dans les jeux decales, ou 4 verifications sont atteintes) ;
touche seulement la passe delta de D1, relancee depuis le debut ; les passes de base (p2 <= 24 testable) ne sont pas concernees.
