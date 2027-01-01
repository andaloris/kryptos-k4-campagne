# W9-B - plan declare AVANT tout calcul sur K4 (16/12/2026, horloge machine : 21:57)

## Hypothese
K4 = deux etages de substitution qui gardent la lettre i en face de la lettre i (lot B de la carte W7-C : un etage est un
masque, des alphabets libres, ou un tableau a alphabet mot-cle). Chance a priori : 0,05 % pour l'ensemble. Code de W7-C et
W8-A copie ici (common.js, enc.js, lib8.js) ; nouveaux solveurs ecrits ici.

## Conventions (reprises de W7-C / W8-A)
- Chiffres : K4 + les 20 premiers melanges de work/W6-F/melanges.txt. Jeux : les 27 de work/W6-F/jeux.json, classes
  base > retrait (une lettre connue fausse) > delta (bloc 2 decale de -1/+1, seulement quand un etage a un indice de cle t).
  Positions 0-indexees (bloc 1 = 21-33, bloc 2 = 63-73). Indice de cle t(j) = j (j < 63), j + delta (j >= 63).
- Les 13 lettres claires distinctes (E A S T N O R H B L I C K) et les 14 lettres chiffrees distinctes aux positions connues
  (F L R V Q P N G K S Y T M Z) fixent le nombre d'inconnues d'un masque : 13 cote clair, 14 cote chiffre.
- Alphabets alpha : std ou KRYPTOS (KA). Formes : Vig y=x+k, Beau y=k-x, Var y=x-k.
- Alphabets mot-cle : work/W3-P7/alphabets.txt, 29 064 lignes, chacun dans les deux sens = 58 128 alphabets A.
  Quagmire a periode p, cle K_r (r = t mod p, inconnue libre), types : I (clair A, chiffre std), II (clair std, chiffre A),
  III (clair = chiffre = A) ; formes Vig (Ac(C)=Ap(x)+K) et Beau (Ac(C)=K-Ap(x)) ; Var = Vig avec -K. Type IV (deux mots
  independants) : couvert seulement sous forme « un cote libre » par {M,QG} (alphabet libre = masque).
- Un flux ajoute au QG (progressive, Gromark, cle courante, chiffres) est ajoute DANS L'ESPACE D'INDICES du QG (regle R2 de la
  carte : meme tableau = additif), donc les deux ordres de la paire donnent le meme modele ; le cas « flux sur std/KA et QG sur
  A » (tableaux differents, non lineaire) n'est PAS couvert, declare.
- Test exact de coherence, une erreur toleree (retrait d'une des 24 lettres). Coincidence = systeme coherent sur au moins un jeu ;
  DISTINCTES = parametres sans le jeu. Testable : lfp = log10(1/FP) >= 4 (je compte aussi lfp >= 9). lfp = (equations - rang)
  x log10 26 pour les systemes lineaires et masques (compte des cycles fermes) ; (positions - couples (rang, lettre) distincts)
  x log10 26 pour les tests E3 (bijection par rang) ; (positions - classes) x log10 26 pour l'egalite par classe ;
  (positions - classes) x log10(26/10) pour une fenetre de 10 par classe.
- Hasard : memes tests sur les 20 melanges ; rang de K4 sur 21 pour le compte testable. Si la plupart des melanges sont
  coherents a un parametre donne : NON TESTABLE a ce parametre (pas une exclusion).
- Temoins : chiffres plantes par enc9.js (ecrit a part des solveurs), clair anglais de 97 lettres (clairs de W4-G ou CTRL de
  enc.js) portant les 24 lettres connues ; pour chaque sous-test un temoin juste (sort a la classe base avec ses parametres)
  et un temoin avec une lettre connue fausse (sort a la classe retrait, bon rang). Verification : verif_temoins.js.
- Candidat (HIT) : systeme coherent a la classe base (24/24) dont le clair est entierement fixe (QG avec flux connu et toutes
  les classes touchees) ET quadgrammes moyens > -5,2 (anglais -4,2, hasard -8,3) : arret et alerte en tete du rapport.
  Pour les autres sous-tests (clair non fixe) : jamais un candidat, seulement une probabilite par hasard.

## Les 15 modeles (equation, parametres, inconnues contre 24 contraintes)
B1 {M,W} (2 cases). Cle de mot kw[0..L-1] qui repart au debut de chaque mot du clair et boucle (offset o dans le mot, kw[o mod L]).
   Decoupages : EAST|NORTHEAST avec EAST a l'offset o0 d'un mot plus long (o0 = 0..21), ou EASTNORTHEAST d'un seul mot a l'offset o0 ;
   BERLIN, CLOCK mots separes (comme W6-G A) : 44 decoupages. L = 1..12.
   M>W : rho(P) + kw[o mod L] = alpha(C) (alpha std ou KA ; Beau, Var equivalents sous masque libre) : 2 variantes.
   W>M : y_c = alpha(P) + kw[..] ou kw - alpha(P) avec y = tau^-1 injective sur les lettres chiffrees : alpha x {Vig,Beau} : 4 variantes.
   Inconnues : 13 (ou 14) + L - 1 contre 24 : testable pour L <= 8 environ. Essais : 44 x 12 x 6 = 3 168 systemes par chiffre.
B2 {M,QG} (2 cases). M>QG : rho(P_j) + K_r = Ac(C_j), Ac dans A (58 128), rho libre ; QG>M : tau^-1(C_j) = Ap(P_j) + K_r (ou K_r - Ap),
   tau libre. Forme : Vig seul (M>QG), Vig et Beau (QG>M). p = 1..16. Inconnues 13 (14) + p - 1. E3 tue les periodes 1-7, 9, 10, 14, 15 :
   seuls p = 8, 11, 12, 13, 16 sont vivants. Essais : 58 128 x (1 + 2) x 16 = 2,8e6 systemes par chiffre et par jeu de cle.
B3 {Q,G} (2 cases). Alphabets libres par rang r = t mod p, cle progressive d par tour de p (meme periode). Q>G : A_r(P) = alpha(C) - d floor(t/p) ;
   G>Q : C = A_r(alpha(P) + d floor(t/p)). Test de bijection par rang (E3). p = 1..48, d = 0..25, alpha 2 : 48 x 26 x 2 x 2 = 5 000 systemes.
   d = 0 retombe sur E3 (controle). Inconnues : 26 par rang touche ; testable seulement si des lettres claires se repetent dans un rang.
B4 Q>AC (1 case). A_r(P_j) = D_j, D_j = alpha(C_j) -/+ alpha(C_{j-L}) pour j >= L (regle R4) ; test E3 par rang sur D. p = 1..48, L = 1..72,
   alpha 2 x {difference, somme} (Beau = Vig sous alphabets libres) : 13 800 systemes.
B5 {Q,GR} (2 cases). Q>GR : A_r(P) = alpha(C) -/+ g ; GR>Q : C = A_r(alpha(P) -/+ g) ; g = flux Gromark ACA base 10, amorces de 2 a 5 chiffres
   (111 100) ; test E3 par rang. p = 1..24, alpha 2, signe 2 : 8 variantes x 111 100 x 24 = 2,1e7 systemes par jeu de cle.
B6 {Q,RK} (2 cases). Meme chose avec le flux = fenetres de 97 lettres de work/W6-R/textes.txt (17 430 distinctes) : 8 x 17 430 x 24 = 3,3e6 systemes.
B7 G>M (1 case). tau^-1(C_j) = alpha(P_j) + K_r + d floor(t/p) (ou K_r + d floor(t/p) - alpha(P_j)), tau libre. p = 1..12, d = 0..25, alpha 2,
   forme 2 : 1 250 systemes. Inconnues : 14 + p - 1 + (d enumere) contre 24 : testable pour p <= 7.
B8 AP>M (1 case). tau^-1(C_j) = alpha(P_j) + alpha(P_{j-L}) (somme) ou alpha(P_j) - alpha(P_{j-L}) (difference ; Beau = Var sous masque libre),
   aux couples connus a distance L : L = 1..12 et 30..52 (les seuls ou des couples existent). 4 variantes. Fonction injective exigee.
B9 AC>M (1 case). s(C_j) = alpha(P_j) + s(C_{j-L}) (Beau equivalent) ou s(C_j) + s(C_{j-L}) = alpha(P_j) (Var), s = tau^-1 injective, j >= L,
   L = 1..72, alpha 2 : 4 variantes, systeme lineaire sur Z26 exact (Lin de common.js), injectivite.
B10 {G,QG} (2 cases, un modele). Ac(C) = Ap(P) + K_r + d floor(t/p) (Vig) ou K_r + d floor(t/p) - Ap(P) (Beau) ; types I, II, III, 58 128 alphabets,
   p = 1..14, d = 1..25 (d = 0 est E4 : controle). 58 128 x 6 x 14 x 25 = 1,2e8 systemes par jeu de cle.
B11 AP>QG (1 case). x_j = alpha^-1(alpha(P_j) op alpha(P_{j-L})) (Vig, Beau, Var ; alpha 2 : 6 formes), puis QG types I-III, formes 2 :
   e_j = Ac(C_j) -/+ Ap(x_j) egal par classe r = t mod p. L = 1..12, 30..52 ; p = 1..12. 58 128 x 6 x 6 x 35 x 12 = 8,8e8 systemes.
B12 {AC,QG} (2 cases). QG>AC : v_j = alpha^-1(alpha(C_j) op alpha(C_{j-L})) (6 formes), e_j = Ac(v_j) -/+ Ap(P_j) egal par classe ; L = 1..72, p = 1..14.
   AC>QG (autoclé calculee dans l'alphabet Ap du QG) : K_{r_j} -/+ K_{r_{j-L}} = difference connue (formes Vig, Beau seulement ; Var = somme, non couvert) :
   graphe de p noeuds, L = 1..72, p = 1..16. Systemes : 58 128 x 6 x ... voir res/*_essais.txt.
B13 {GR,QG} (2 cases, un modele). e_j = f_j(A) - s g_j egal par classe, g = flux Gromark (111 100 amorces), s = +-1, p = 1..16 ; pre-filtre : fenetre cyclique
   de 10 par classe (c'est B15), puis amorces sur les survivants.
B14 {RK,QG} (2 cases, un modele). e_j = f_j(A) - s h_j egal par classe, h = lettre de la fenetre de cle courante (alpha 2), p = 1..16 ; rencontre au milieu
   (index des differences du texte a l'ecart g multiple de p), puis verification complete de chaque candidat.
B15 {QG,N} (2 cases, un modele). e_j = f_j(A) = K_r + s g_j avec g_j chiffre quelconque 0-9 (non periodique) : e_j d'une meme classe dans un arc cyclique de 10 ;
   p = 1..16, types I-III, formes 2, 58 128 alphabets. lfp = (n - classes - 1) log10(2,6).

## Nombre d'essais prevu
Par chiffre (K4 + 20 melanges) et par jeu de cle : B1 3e3 ; B2 2,8e6 ; B3 5e3 ; B4 1,4e4 ; B5 2,1e7 ; B6 3,3e6 ; B7 1,3e3 ; B8 150 ; B9 300 ; B10 1,2e8 ;
B11 8,8e8 ; B12 ~1e9 ; B13/B15 ~1,4e7 + survivants x 2,2e5 ; B14 ~1e8 candidats verifies. Total de l'ordre de 5e12 si l'on compte 27 jeux x 21 chiffres.
Les programmes ecrivent les nombres exacts dans res/*_essais.txt. Calcul : 3 fils BelowNormal, aucun calcul de plus de 30 minutes d'un seul tenant.

## Critere
HIT : voir ci-dessus. CURIOSITE : K4 au rang 1 sur 21 pour un compte testable, avec sa probabilite corrigee du nombre de sous-tests. Sinon MORT dans la portee,
NON TESTABLE (la plupart des melanges coherents ou lfp < 4 sur toute la portee) ou PEU DISCRIMINANT (testable seulement sur un sous-ensemble etroit de parametres).
Limites deja declarees : alphabets seulement ceux de alphabets.txt (29 064 mots, deux sens) ; QG type IV complet non couvert ; flux sur un autre tableau que le QG non couvert ;
AC>QG en forme Var non couvert ; segmentation en mots limitee aux 44 decoupages ci-dessus.

## Amendement (16/12/2026, avant tout calcul sur K4, apres mesure du temps de calcul sur les temoins)
Machine chargee (96 % d'occupation par d'autres taches) : B12b AC>QG est limite de meme a L = 1..24 et p = 1..12 (au lieu de L 1..72, p 1..16) ; B12a QG>AC est limite a L = 1..24 (24 equations disponibles, les plus puissantes) et p = 1..12
(au lieu de L 1..72, p 1..14) ; B11 reste a p = 1..12, L = 1..12 et 30..52 (decoupes aux L qui ont au moins 6 couples connus). Les L plus grands et les p plus
grands de B12a sont NON COUVERTS, declares. Les autres portees sont inchangees. Temoins : un temoin par sous-test dont les parametres sont dans la portee.
Amendement 2 : B13 {GR,QG} limite a p = 1..12 (temps : a p = 16 les survivants du pre-filtre en fenetre depassent 5e5 par chiffre, 10 min par chiffre). p = 13..16 NON COUVERTS pour B13 ; B15 (sans amorces) reste a p = 1..16.
