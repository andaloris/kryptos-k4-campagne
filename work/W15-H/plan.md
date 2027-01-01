# W15-H : plan, Hill 2x2 affine PLUS un etage (ecrit le 2026-12-18 a 19:31, machine pc-utilisateur, avant tout calcul sur K4 hors regression)

## Hypothese
K4 = chiffre de Hill affine c = A.p + b (mod 26) sur blocs de 2 lettres (A inversible modulo 26, 157 248 matrices), plus UN etage :
cle periodique de blocs, cle par lettre, masque libre, autocle par le chiffre, transposition de la famille W5-C (194 240 engendrees,
112 592 distinctes sur les positions utiles). Lettres converties par l'alphabet std ou KRYPTOS, independamment cote clair (pa) et cote
chiffre (ac) : 4 combinaisons ; blocs commencant en position 0 ou 1 (2 phases). Lien lettre a lettre positionnel (cribs 0-indexes :
EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73). Un seul systeme sur les 97 lettres.

## Methode : le sens du dechiffrement (24 equations pour 6 inconnues au lieu de 22)
Soit D = A^-1 et e = -D.b. Chaque lettre claire connue en position q donne UNE equation p_q = D[r].z + e_r, ou z = bloc chiffre
(connu en entier, car les 97 lettres chiffrees sont connues) et r = rang de q dans son bloc. Les 24 lettres connues donnent 24
equations (2 de plus que les 11 blocs complets, grace aux deux blocs a moitie connus : 20-21, 62-63 en phase 0 ; 33-34, 73-74 en
phase 1). Inconnues de Hill seul : D (4) + e (2) = 6, donc 18 verifications. D doit etre inversible modulo 2 et modulo 13
(verifie apres la coherence).
Coherence : Gauss dans F_2 et F_13 (CRT). Verifications v = [(n - rang2) log2 + (n - rang13) log13] / log 26 (= equations - rang quand les
deux rangs sont egaux). Cellule TESTABLE : v >= 6.

## Lots et portee exacte
Regression (deja faite, voir plus bas) : H1 avec P = 1 (Hill affine seul), 4 combinaisons x 2 phases : doit etre incoherent.

**H1 (lot h1)** Hill + cle periodique LIBRE de P blocs, P = 1..8. Dechiffrement : p = D.z + w[j mod P], j = numero du bloc (compte
depuis la phase, bloc 0 = premier bloc complet), w vecteur libre. Inconnues 4 + 2P. Argument d'equivalence : cle AVANT Hill,
c = A(p + k_j) + b = A.p + (A.k_j + b) ; cle APRES, c = A.p + b + v_j ; dans les deux cas c = A.p + u_j avec u_j libre de periode P
en blocs, donc le modele couvre les deux (et le signe de la cle, Vigenere ou Beaufort : -A est inversible). Cle par lettre de periode
p PAIR : periode p/2 blocs, contenue dans P = p/2 <= 8 (p <= 16). Cle par lettre de periode p IMPAIR apres Hill : le vecteur de bloc j est
(k[(2j+phi) mod p], k[(2j+phi+1) mod p]), de periode p blocs : contenue dans P = p ; testable seulement pour p <= 7 (inconnues
4 + 2p, p = 9 ne donne que 2 verifications). Lot h1b (precis, cle par lettre AVANT Hill, periode p = 2..16) : p = D.z + u + key'[i mod p],
u = -D.b libre : inconnues 4 + 2 + p (rang un de moins si p pair), verifications ~ 18 - p. Cellules : h1 : 2x2x2x8 = 64 ; h1b : 2x2x2x15 = 120 par (texte, jeu).
**H2 (lots h2p, h2c)** Hill + masque monoalphabetique LIBRE. h2p (masque cote clair, tau injective de 26 lettres vers Z26) : tau(p) = D.z + e,
24 equations, enumeration de tous les D (157 248 verifies par le programme) et e. h2c (masque cote chiffre, sigma injective) :
sigma(c) = A.p + b sur les blocs de 2 lettres ENTIEREMENT connues (11 blocs, 22 valeurs), enumeration de A et b. Le masque doit etre
une fonction et injective. Symetrie : (D,e) -> (tD, te + c(1,1)) (t unite, c decalage) laisse tout invariant : orbites de 312 ; je fixe
e_0 = 0 (26 fois moins) et divise par 12 : 340 704 CLASSES a enumerer au lieu de 157 248 x 676 = 1,06e8 (equivalence verifiee sur un
temoin : 312 = 26 x 12 solutions brutes). Verifications v = -log26(nombre attendu de faux positifs par texte et cellule) =
-log26[340 704 x 26^-(equalites) x P_inj(d)], equalites = valeurs affectees - lettres distinctes d ; testable si v >= 6.
Cellules : 4 par lot (alphabet de l'autre cote x 2 phases) ; l'alphabet du cote masque est sans effet.
**H3 (lot h3)** Hill sur le flux D[i] = C[i] -/+ C[i-L] (indices dans l'alphabet ac), L = 1..96 : c_i = h_i -/+ c_(i-L), h = sortie de Hill.
Les lettres dont le bloc contient une position i < L sont laissees de cote. Inconnues D + e = 6. Cellules : 2x2x2(signe)x2(phases)x96 = 1 536 par (texte, jeu).
**H4 (lots h4a, h4b)** Hill + transposition T de la famille W5-C. Convention de W13-K : C[T[i]] = ... T[i] = position chiffree de la
lettre claire i. h4a (T APRES Hill) : Hill sur les blocs du CLAIR (positions s, s+1), puis C[T[i]] = h_i ; le bloc de Hill est donc
(C[T[s]], C[T[s+1]]) : connu en entier ; toutes les 24 equations restent utilisables. h4b (T AVANT Hill) : P'[T[i]] = P[i] ;
Hill dans le repere du chiffre : la lettre claire i est en position k = T[i], son bloc est (C[s], C[s+1]), s = k - ((k - phase) mod 2) ;
les 24 equations restent utilisables aussi. Dans les deux cas : 24 equations, 6 inconnues, 18 verifications, par T, par
alphabets, par phase. T identite = Hill seul (regression). Dedoublonnage des T par leurs valeurs aux positions utilisees
(h4a : 20-34 et 62-74 ; h4b : les 24 positions connues) : 112 592 groupes pour chacun des deux ordres.
Cellules : 112 592 x 8 = 900 736 par (texte, jeu, ordre). Jeux 0-24 seulement (pas de decalage pour H4).
**H5 (m = 3, seulement si tout le reste est fini et verifie)** h5a : Hill 3x3 sur D[i] (L = 1..96, 3 phases) ; h5t : Hill 3x3 + T (h4a et h4b, 3 phases).
12 inconnues, 24 equations : 12 verifications. A plus faible priorite ; s'il n'est pas lance, il sera dit non fait.

## Jeux de lettres connues et textes
Textes : K4 + les 20 premiers melanges (lignes 2 a 21 de work/W6-F/melanges.txt), fichier k4_et_20.txt (ids K4, S1..S20).
Jeu de base 0 obligatoire (cribs 0-indexes, 24 lettres) ; jeux 1-24 (une lettre connue retiree, lue de work/W6-F/jeux.json par son
numero : j-1) ; jeux 25 / 26 (bloc 2 decale de -1 / +1 dans le repere du clair, ce qui change la phase des blocs de BERLINCLOCK
par rapport a EASTNORTHEAST) pour h1, h1b, h3, h2p ; h2c, h4a, h4b : jeux 0-24 seulement. K4 et les 20 melanges sur tous les jeux utilises
dans les lots h1, h1b, h3, h2p, h2c, h4a, h4b si le calcul reste court (mesure : h4 ~0,9 s par texte et par jeu, h2 ~0,2 s).

## Essais comptes (previsions)
h1 : 64 cellules x 27 jeux x 21 textes = 36 288 systemes ; h1b : 120 x 27 x 21 = 68 040 ; h3 : 1 536 x 27 x 21 = 870 912 ;
h2p : 4 cellules x 340 704 classes x 27 jeux x 21 textes ; h2c : 4 x 340 704 x 25 x 21 ; h4a, h4b : 900 736 x 25 x 21 chacun (4,7e8 systemes par ordre).
Total de l'ordre de 1e9 systemes lineaires ou classes enumerees.

## Criteres fixes d'avance
1. Cellule TESTABLE : v >= 6. Les autres sont FAIBLES, jugees sur leur nombre seulement. Je donne pour chaque lot la part de
   cellules testables (K4, jeu de base).
2. MORT pour un lot : aucune cellule TESTABLE de K4 n'a de systeme coherent a D inversible.
3. Si K4 en a : nombre de verifications, nombre attendu par hasard (somme sur les cellules testables de 26^-v, borne haute, et moyenne des
   20 melanges), comptes des melanges, rang de K4 sur 21 textes, puis dechiffrement complet (Hill inverse) et note de quadgrammes
   HORS mots connus (work/W2-P4/quadgrams.txt ; fenetres de 4 lettres dont au moins une n'est pas une lettre connue ; au moins 30 fenetres).
4. ALERTE : (a) systeme coherent a v >= 8 pour K4, dans un lot ou aucun des 20 melanges (jeu de base) n'a de systeme coherent a v >= 8 ;
   ou (b) clair dechiffre de note hors mots connus > -5,2 ET > meilleur melange + 0,3. Une alerte est rapportee telle quelle,
   jamais presentee comme une solution. HIT = 24/24 ET 73 autres lettres lisibles en anglais (arret immediat).
5. Temoins : un temoin est testable s'il a v >= 6 dans sa vraie cellule.

## Ce qui a deja tourne avant ce plan (aucun sur K4, sauf la regression)
- Noyau lineaire : h15.exe selftest : 3 000 petits systemes (U = 1..3, n = 1..6, 979 coherents) compares a l'enumeration naive des
  26^U vecteurs : 0 ecart (nombre de solutions et validite de la solution particuliere et de la base) ; compte de GL2(Z26) = 157 248.
- Temoins plantes (chiffreur.js, separe du solveur) : h1 7, h1b 4, h2p 3, h2c 3, h3 5, h4a 4, h4b 4, h5a 4, h5ta 3, h5tb 3 (voir le
  tableau de la fiche) ; un premier passage avec pmax=8 pour h1b (cause : bornes) puis un second corrige ; une comparaison
  enumeration complete / e_0 = 0 pour h2p sur un temoin ; les sorties du premier passage sont dans tem/ (obsoletes), les definitives
  dans tw/. Les temoins sont a rejouer avec le programme final avant la fiche.
- Mesures de duree sur temoins : h4 ~3,5 s pour 4 textes ; h2 0,4 s pour 3 textes.
- REGRESSION sur K4 (jeu de base, h1 pmax=1) : 8 cellules (4 alphabets x 2 phases), 8/8 incoherentes, v = 18 chacune (rangs 6 / 6) :
  Hill affine seul est mort pour K4, conformement a E14, E19 ; fichiers reg/.
- Texte des melanges : k4_et_20.txt (ligne 1 = K4 verifie contre le brief).

## Amendement 1 (2026-12-18, 19:42 (heure machine)) : portee de H5 reduite pour tenir le budget de temps
Etat des calculs K4 deja termines a cet instant : h1, h1b, h3, h2p, h2c, h4a (K4 et melanges, jeux prevus). Aucun systeme coherent
inversible a v >= 6 pour K4 n'est apparu dans aucun d'eux (voir analyses dans analyse_r_*.txt) ; h4b est en cours. H5 (m = 3) n'a pas tourne.
Mesure : h4 en m = 2 coute 0,73 s par (texte, jeu) ; en m = 3 (12 cellules par T au lieu de 8, 12 inconnues) j'estime 3 s, soit
~26 min par ordre pour les 525 couples (texte, jeu) : trop pour un seul lot sans point de reprise. Portee retenue pour H5 :
h5a (autocle, m = 3, 3 phases, 2304 cellules par couple) sur K4 et 20 melanges, jeux 0-26 comme prevu ; h5ta et h5tb (T + Hill 3x3) :
K4 sur les jeux 0-24 et les 20 melanges sur le jeu de base seulement (45 couples par ordre, ~3 min). Criteres inchanges.

## Fin de campagne (voir results/W15-H.md)
Tous les lots ont tourne avec les portees du plan (amendement 1 pour H5). Temoins rejoues avec le programme final : tw3/ et temoins_resultats.tsv.
Analyses : analyse_r_*.txt ; nombres attendus : attendu.js. Aucun programme de W15-H en marche a la fin.
