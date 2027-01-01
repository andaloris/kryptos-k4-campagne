# W9-A - plan declare AVANT tout calcul sur K4 (16/12/2026, horloge machine 21:58)

## Hypothese
K4 = deux etages de substitution alignes (lettre i en face de la lettre i), lot A1 de la carte W7-C : 14 modeles, 26 cases
vides et testables, tous SANS source externe. Chance a priori estimee : 0,1 % pour l'ensemble.

## Cadre commun (code copie de W7-C : common.js ; moteur nouveau : sym.js, w9_lin.js, w9_dig.js)
- Chiffres : K4 + 20 premiers melanges de work/W6-F/melanges.txt. Jeux : les 27 de work/W6-F/jeux.json (base, une lettre
  connue retiree 24 fois, bloc 2 decale de -1 / +1). Indice de cle t(j) = j (j<63), j+delta (j>=63) ; retards d'autocle
  en positions gravees (convention W7-C). Une lettre retiree = la lettre CLAIRE connue est fausse : on supprime l'equation de
  cette position ; le clair calcule par la chaine d'autocle n'utilise jamais la lettre connue, donc pas de contamination.
- Alphabets : clair indexe dans a_P, chiffre dans a_C, (a_P, a_C) dans {std, KRYPTOS}^2 (4 combinaisons : « rang standard ou
  KRYPTOS de chaque cote »). Toute l'arithmetique des etages se fait sur ces indices (mod 26). Pour l'autocle, la lettre de
  cle est l'indice de l'entree de l'etage (AP) ou de sa sortie (AC) dans cette meme arithmetique.
- Un etage : y = s*x + e*k (Vig : s=+1,e=+1 ; Beau : s=-1,e=+1 ; Var : s=+1,e=-1). Etage a cle libre (V, G, W, GRID) : seules
  les formes Vig et Beau sont enumerees (Var = Vig avec la cle changee de signe). Etage AP/AC : les 3 formes. Deux etages a
  cle libre : seul le signe total S = s1*s2 compte (2 formes). Ordre de composition : un seul modele quand les deux etages
  sont des flux de cle libres (R2) ; les deux ordres quand AP ou AC est present.
- Test exact : on dechiffre symboliquement (clair = expression lineaire des inconnues + du chiffre) aux 24 positions connues ;
  systeme lineaire sur Z26 = Z2 x Z13 ; coherence exacte, tolerance d'une lettre connue fausse par l'espace nul a gauche
  (equivalent a retirer l'equation) ; jeux 25-26 : structure recalculee avec t decale.
- Testable : lfp = log10(1/FP) = m2*log10(2) + m13*log10(13), m_p = (equations utilisees - rang) dans le corps p ;
  testable si lfp >= 4 SUR LE JEU CONSIDERE. Les systemes sous le seuil sont comptes a part (non testables) ; sur un
  echantillon on mesure leur taux de coherence sur K4 et les melanges.
- Hasard : memes tests sur les 20 melanges. Coincidences distinctes = (modele, ordre, formes, parametres, alphabets), tous jeux
  confondus, classees base > retrait > delta ; rang de K4 sur 21.
- Clair fixe : si le systeme coherent determine les 97 lettres, note en quadgrammes (work/W2-P4/quadgrams.txt, convention W6-F).
  Si le clair n'est pas determine, il n'est pas note (jamais un candidat).
- ALERTE : 24 lettres connues justes (jeu de base) ET clair fixe ET quadgramme moyen > -5,2 ; (une lettre retiree : meme note, signale
  comme candidat a 23). Arret, signale en tete du rapport, rien soumis.
- Temoins (AVANT K4) : chiffres plantes par enc9.js (chiffreur a part, sens chiffrement ; le solveur dechiffre symboliquement),
  clair anglais de 97 lettres portant les 24 lettres connues ; par modele : un temoin juste (retrouve au jeu de base) et un
  temoin dont la lettre CLAIRE connue a une position est fausse (retrouve au jeu qui retire cette position). Un modele n'est
  declare « mort » que si ses temoins sont retrouves ; sinon « non valide ».

## Les 14 modeles : equation, parametres, inconnues, essais
Notation : x0 = clair, x1 = sortie de l'etage 1, C = chiffre (indices) ; kappa = flux de cle de l'etage ; B = retard.
Inconnues : parametres du flux + amorces d'autocle (L chiffres/lettres par etage d'autocle) ; contraintes : 24.

1. {V,G} : C = S*x0 + a[t mod q] + c[t mod p] + d*floor(t/p). q,p 1-24. Inconnues q+p+1 (jauge -1). 576 x 2 formes. Ordre unique.
2. {V,W} : C = S*x0 + a[t mod q] + w[idx_j mod Lw]. W = la cle repart a chaque mot du clair, decoupages de W6-G (A : EAST|NORTHEAST ou
   EASTNORTHEAST, debut du mot de EAST s = 0-21 en 0-indexe, Lw 1-12) ; q 1-24. 24 x 528 x 2 structures. Inconnues q+Lw.
3. {V,GRID} : C = S*x0 + a[t mod q] + A[(t+o) mod w] + B[floor((t+o)/w)]. q 1-24, w 2-48, o 0..w-1 (1175 couples). Inconnues q+w+lignes.
4. {V,N} : C = S*x0 + a[t mod q] + e*n_j, n_j chiffre 0-9 non periodique. q 1-24. Test : par classe de la periode, les residus tiennent
   dans un arc de 10 (le signe e de N est absorbe par a). Inconnues q ; contrainte : (10/26) par lettre au-dela de q.
5. {G,G} : C = S*x0 + c1[t mod p1] + d1*floor(t/p1) + c2[t mod p2] + d2*floor(t/p2). p1<=p2, 1-24. Inconnues p1+p2+2.
6. {G,W} : comme 2 avec G(p), p 1-24.
7. {G,N} : C = S*x0 + c[t mod p] + d*floor(t/p) + e*n_j ; p 1-24, d 1..25 enumere (d=0 est {V,N}), puis arc de 10 par classe.
8. {G,AP} : G puis AP : y = s1 x0 + kG, C = s2 y + e2 y_{j-L} ; AP puis G : y = s1 x0 + e1 x0_{j-L}, C = s2 y + kG. p 1-24, L 1-96,
   formes 2 x 3, deux ordres. Inconnues p+1 + L (amorce) dont la plupart sans equation.
9. {AP,AP} : y = s1 x0 + e1 x0_{j-L1} ; C = s2 y + e2 y_{j-L2}. L1<=L2 1-96 (les polynomes de retard commutent : l'ordre ne
   change le systeme que sur les L1+L2 premieres lettres, ou les amorces libres absorbent), 9 formes. Inconnues L1+L2 amorces.
10. {AP,W} : AP + W, deux ordres, L 1-96, W comme 2 (528 decoupages), 6 formes. Hors des mots connus la cle de W est une inconnue
    fraiche par position (decoupage inconnu), donc seules les paires (j-L, j) toutes deux dans les mots connus contraignent. Faible.
11. {AP,GRID} : AP + GRID(w 2-48, o), deux ordres, L 1-96, 6 formes. Inconnues w + lignes + L.
12. {AP,N} : AP puis N : n_j = e2 (C_j - s2 (s1 x0_j + e1 x0_{j-L})) dans [0,9] aux couples (j-L, j) connus (verification pure) ;
    N puis AP : x1 = chaines de retard L a amorce libre (26 valeurs par chaine), n_j = e1 (x1_j - s1 x0_j) dans [0,9]. L 1-96, 9 formes.
13. {AC,W} : comme 10 avec la cle auto du chiffre ; 2 ordres, L 1-96, 6 formes.
14. {AC,GRID} : comme 11, 2 ordres, 6 formes.

Essais prevus (structures, avant les 4 alphabets et les 27 jeux ; chiffres exacts ecrits par les programmes) :
1 : 1,2e3 ; 2 : 2,5e4 ; 3 : 5,6e4 ; 4 : 4,8e1 x 4 ; 5 : 6e2 ; 6 : 2,5e4 ; 7 : 1,2e3 ; 8 : 2,8e4 ; 9 : 4,3e4 ; 10 : 6,1e5 ; 11 : 1,35e6 ;
12 : 1,7e3 ; 13 : 6,1e5 ; 14 : 1,35e6. Environ 3,6e6 structures x (3 indices de decalage) x 4 alphabets x 21 chiffres.

## Portee non couverte (declaree d'avance)
Retards d'autocle > 96 sans objet (97 lettres). Periodes > 24. Largeurs > 48. Decoupages en mots autres que ceux de W6-G.
Les structures a lfp < 4 ne sont pas des exclusions (« non testable »).

## Criteres
HIT : voir ALERTE. CURIOSITE : K4 au rang 1 sur 21 pour les coincidences distinctes testables d'un modele, avec sa probabilite
corrigee par les 14 modeles. Sinon : MORT dans la portee (temoins retrouves, K4 dans le bruit), PEU DISCRIMINANT (temoins
retrouves mais les melanges ont autant de coincidences), ou NON TESTABLE (lfp < 4 presque partout, ou presque tous les
melanges coherents).
