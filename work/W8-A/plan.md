# W8-A - plan declare AVANT tout calcul sur K4 (14/12/2026, horloge machine : voir derniere ligne)

## Hypothese
K4 = deux etages de substitution qui gardent la lettre i en face de la lettre i (hypothese declaree au journal a 23:27).
Deuxieme rang de la carte W7-C (work/W7-C/carte.md) : les paires dont le test est exact et peu couteux.
Chance a priori estimee : 0,1 % pour l'ensemble.

## Conventions (reprises de W7-C, code copie : common.js, enc.js)
- Chiffres : K4 + les 20 melanges (lignes 2-21 de work/W6-F/melanges.txt), memes tests, memes code.
- Jeux : les 27 de work/W6-F/jeux.json (base ; lettre retiree 1-24 ; bloc 2 decale de -1/+1).
  Une lettre retiree = le couple (clair, chiffre) de cette position est faux : on supprime les equations qui
  utilisent ce chiffre (equation en a ; et en a+L quand le chiffre sert de cle d'autocle a la distance L).
  Jeux 25-26 (delta) : seulement quand un etage a un indice de cle t(j) (RK, GR) ; t(j)=j+delta pour j>=63.
  Pour A1 et A4 (pas d'indice de cle : cle de chiffres libre, autocle) : jeux 0-24 seulement, delta sans objet.
- Tableaux std et KRYPTOS pour chaque etage, formes Vig / Beau / Var (y=x+k ; y=k-x ; y=x-k), les deux ordres
  d'etage quand ils different. Flux RK = 17 430 fenetres distinctes de 97 lettres de work/W6-R/textes.txt (38 textes
  de >=97 lettres, endroit et envers). Flux GR = 111 100 amorces de 2 a 5 chiffres (k_n = k_{n-L'} + k_{n-L'+1} mod 10),
  tous gardes meme s'ils donnent le meme flux (comme W7-C).
- Coincidence = systeme coherent sur au moins un jeu. Coincidences DISTINCTES = parametres du modele sans le jeu.
  Classe : base > retrait > delta.
- Testable : lfp = log10(1/taux de faux positifs du systeme) >= 4 (convention W7-C) ; je donne aussi le compte lfp >= 9
  (declare ici, avant K4). lfp = n_eq * log10(26) pour une egalite exacte de lettre ; n_eq * log10(26/10) pour un
  residu de chiffre dans 0-9 ; fenetre cyclique de 10 : FP = 26 (10^n - 9^n) / 26^n.
- Candidat (HIT) = coherent + clair entier fixe + quadgrammes >= -5,2 (anglais -4,2, hasard -8,3) + 24/24 : arret.
  Clair fixe : A2, A3 de la lettre L a la fin ; A5, A6 en entier ; A1, A4, A7 : clair NON fixe, donc jamais un candidat,
  seulement une probabilite par hasard.
- Temoins : chiffres plantes avec enc.js (code de chiffrement ecrit a part des solveurs), clair de controle anglais de
  97 lettres portant les 24 lettres connues. Pour chaque test : un temoin juste (sort au jeu de base) et un temoin avec
  une lettre chiffree connue fausse (sort au jeu qui retire cette lettre). Fichier tem/verif.txt.

## Portee exacte
A1 {N, AC} : AC = autocle par le chiffre, retard L 1-96 ; N = cle de chiffres libre non periodique.
   N puis AC : y = AC^-1(C) exact, n_j = y_j (-) P_j doit etre dans 0-9 (stricte) ou dans un arc cyclique de 10
   (chiffres + constante, Vig et Beau seulement : Var = Vig sous arc). AC puis N : n_j - n_{j-L} contraint par propagation
   d'ensembles de candidats le long des chaines (stricte et arc) ; faible a priori (lfp approx e*log10(26/19) < 4).
A2 {RK, AC} : les 17 430 fenetres, deux ordres, L 1-96, 36 combinaisons de tableaux et formes. Systemes balayes
   seulement si >= 6 equations valides (j >= L), soit L <= 68 ; L 69-96 declare NON TESTABLE.
A3 {GR, AC} : memes regles avec les 111 100 flux.
A4 {AP, AC} : autocle par le clair (L1) et par le chiffre (L2), 1-96 chacun, deux ordres. AP puis AC : y connu par le
   chiffre, propagation du clair le long des chaines mod L1. AC puis AP : amorces inconnues, graphe de contraintes,
   coherence des cycles. Seuls les systemes avec lfp >= 4 comptent comme testables.
A5 {RK, RK} : paires de fenetres (w1, w2), 36 combinaisons de formes ; rencontre au milieu (table des signatures
   de la fenetre 2, groupes de 8 positions) ; une erreur tolerable ; delta +-1 sans erreur.
A6 {GR, RK} : memes principes, residu en chiffres : on parcourt les fenetres et on cherche les flux dans une table.
A7 {RK, N} et {GR, N} : residu dans 0-9 (stricte) ou arc cyclique de 10, les deux ordres, 36 combinaisons de formes.
Hasard : memes tests sur les 20 melanges. Rang de K4 sur 21 sur le compte testable (lfp >= 4).

## Essais prevus (par chiffre, avant les 27 jeux)
A1 ~2e4 ; A2 ~8,5e7 ; A3 ~5,4e8 ; A4 ~6,6e5 ; A5 ~1,1e10 ; A6 ~1,4e11 ; A7 ~1,9e7. Total ~1,5e11 systemes par chiffre,
21 chiffres. Calculs repartis en 8 processus au plus, moins de 30 minutes en tout ; les chiffres exacts sont ecrits par
les programmes dans res/*_essais.txt.

## Critere
HIT : voir ci-dessus. CURIOSITE : K4 au rang 1 sur 21 pour le compte testable, avec probabilite corrigee par le nombre
de tests (7 tests, ~12 sous-tests). Sinon MORT dans la portee, ou NON TESTABLE si presque tous les melanges sont coherents.
14/12/2026 23:36:55

## Addendum (14/12/2026, apres la passe principale, sans changer ce qui est compte)
La passe principale n'ecrivait et ne notait que les systemes coherents avec n_eq >= 8 (A2, A3). Aucun systeme de K4 n'atteint
ce seuil, donc aucune note de clair fixe. Pour donner quand meme la meilleure note d'un clair fixe, A2 et A3 sont relances
avec le seuil de notation abaisse a n_eq >= 3 (lfp >= 4), memes systemes, memes comptes, fichiers res/A2s_* et res/A3s_*.
Aucun essai en plus : les comptes de res/A2_*, res/A3_* font foi.
23:52:59
