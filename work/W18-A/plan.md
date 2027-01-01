# W18-A plan : masque libre + DEUX flux enumeres (reste de la classe A1-d, apres E59)
Ecrit le Fri 18/12/2026 20:59:54 (commande `date`), AVANT tout calcul sur K4 ou sur les melanges.
Seuls fichiers presents a l'ecriture : ce plan. Rien n'a tourne. Tout changement ensuite = amendement date en fin de fichier.

## Hypothese (declaree au journal par la session principale)
Trois etages alignes (lettre i du clair en face de la lettre i du chiffre) : un masque monoalphabetique LIBRE mu (une des 26!)
+ DEUX flux enumeres. Tableau std ou KRYPTOS (le meme pour tout le systeme) ; A(x) = rang de x dans le tableau.
Flux (valeurs ajoutees mod 26, signe + ou -) :
- AC(L) : A(C[i-L]), L 1-96, utilisable si i >= L ; lu sur le chiffre final : seulement quand c'est le DERNIER etage.
- RK(w) : A(t_w[i]), t_w = l'une des 17 430 fenetres distinctes de 97 lettres de work/W6-R/textes.txt (dedoublonnage sur le
  contenu, dans l'ordre des lignes).
- GR(g) : g[i], chiffre 0-9 ; amorces de 2 a 5 chiffres, 2 regles (k[n]=k[n-L]+k[n-L+1] ; k[n]=k[n-1]+k[n-L] mod 10) :
  222 200 engendres, 221 082 distincts sur 97 termes (ordre : L, amorce, regle ; premier occurrence gardee).
- PG(q,d) : d*floor(i/q) mod 26, q 2-26, d 1-25 ; dedoublonne sur les 24 positions (q croissant, puis d croissant).
Positions i 0-indexees. Jeu de base : 21-33 EASTNORTHEAST, 63-73 BERLINCLOCK (24 lettres, 13 lettres claires distinctes).
Textes : work/W13-K/textes_nul.txt (K4 puis M01-M20 ; positions connues identiques, lettres chiffrees melangees).

## Places du masque et test (exact)
- (P) mu(P_i) = D_i, D_i = A(C_i) + s1 x_i + s2 y_i. COHERENT si lettre claire -> D est une fonction INJECTIVE sur les
  positions utilisables (meme lettre claire <=> meme D). Le signe de A(C) est fixe a + (le signe global est absorbe par -mu).
- (C) C_i = mu(E_i), E_i = A(P_i) + s1 x_i + s2 y_i. COHERENT si E -> lettre chiffree est une fonction injective
  (E_i = E_j <=> C_i = C_j). Flux RK, GR, PG seulement (pas d'AC : il n'est pas le dernier etage).
- (M) mu(A(P_i) + s1 x_i) = A(C_i) + s2 y_i. COHERENT si premiere valeur -> seconde valeur est une fonction injective
  (f_i = f_j <=> g_i = g_j). x parmi RK, GR, PG ; y parmi AC, RK, GR, PG.
Cellule = (flux, signes, tableau) ; paire de flux de meme famille = paire non ordonnee de flux distincts (x < y) en (P) et (C) ;
en (M) paire ORDONNEE (premier etage, second etage) de flux distincts. Un flux seul : 2 signes x 2 tableaux.
v = positions utilisables - valeurs distinctes du cote « depart » de la fonction (P : lettres claires ; C : valeurs E, c'est-a-dire
lettres chiffrees ; M : valeurs f). L'injectivite s'ajoute sans etre comptee.

## Methode
(P) et (C) : une cellule coherente impose des egalites D_i = D_j (resp. E_i = E_j) entre positions de meme lettre claire (resp. de meme
lettre chiffree) ; arbre couvrant : v egalites, LINEAIRES : s1 (x_i - x_j) + s2 (y_i - y_j) = -b_e (b_e = A(C_i)-A(C_j) en (P),
A(P_i)-A(P_j) en (C)). Rencontre au milieu : table triee sur le vecteur des dy, recherche avec s2(-b - s1 dx) ; les survivants
passent le test complet (egalites + injectivite) ecrit separement ; le hachage ne fait qu'engendrer des candidats (pas de faux negatif).
(M) : coherence <=> la partition des positions par valeur de f est IDENTIQUE a la partition par valeur de g ; jointure sur
la partition canonique (f ne depend pas du texte, g en depend). Les cas a AC sont enumeres directement avec sortie au premier echec.
Les flux a AC ou PG (peu nombreux) sont enumeres directement. Tous les chemins se terminent par le meme test complet.
Lecture directe d'une cellule K4 coherente et testable : le masque est connu sur les lettres couvertes ; plaintext partiel relu
aux positions dont la valeur est dans l'image du masque ; fenetres de 4 lettres lues dont une au moins n'est pas une lettre connue ;
note moyenne en log10 (work/W2-P4/quadgrams.txt, compte/total, plancher log10(0,01/total)) si au moins 30 fenetres.

## Lots, par ordre de priorite
L0 regression + flux seul : (P) AC seul ; (P) RK seul ; (P) {RK,RK} reduit aux 2 070 fenetres de E59 ; (P) {AC,RK} ; GR seul et
   PG seul en (P) et (C) ; RK seul en (C).
L1 (P) {RK,RK} : 17 430 fenetres, paires non ordonnees, 4 signes, 2 tableaux : 1,2e9 cellules.
L2 (P) {GR,RK} (3,1e10 cellules), {GR,GR} (1,95e11), {AC,GR} (1,7e8).
L3 (C) {RK,RK}, {GR,RK}, {GR,GR}.
L4 PG avec AC (P seul), RK, GR, PG (P et C).
L5 (M) : {RK puis RK}, {RK puis AC}, {GR puis AC}, {PG puis AC}, puis {RK,GR} {GR,RK} {GR,GR} {RK,PG} {GR,PG} {PG,RK} {PG,GR} {PG,PG}
   si le cout tient (jointure : tres bon marche). Ce qui n'est pas fait sera dit.
Jeux : base pour tous les lots. Jeux a une lettre retiree (24) seulement pour les lots dont la passe de base dure moins d'une minute.

## Chiffres attendus pour la regression (L0), AVANT lancement
- (P) AC seul : 96 x 2 x 2 = 384 cellules ; K4 coherent dans 108 cellules, dont TESTABLES : 1 sur 275 testables
  (W17-C, regression 3 = W14-M p=1 cote clair, 8 064 cellules comparees, 0 ecart).
- (P) {AC,RK} : 13 386 240 cellules ; testables 9 568 203 ; K4 coherent 3 725 091 dont testables 12 182 (v 1 : 7 899 ; v 2 : 4 283) ;
  melanges 3 695 619 a 3 755 901 ; ALERTES 0 (W17-C c3_resume.txt).
- (P) {RK,RK} reduit aux 2 070 fenetres de E59 (ids pt:K1 pt:K2eng pt:K2cor pt:K3 ct:K1 ct:K2 ct:K3, directs et |rev) :
  2 141 415 paires x 4 x 2 = 17 131 320 cellules ; K4 coherent 0 ; chaque melange 0 (W17-C C5).
- (P) RK seul (masque + une fenetre, E34 T3 {M,RK}) : K4 coherent 0 et melanges 0 sur le jeu de base (E34 ; ses 21 216 flux
  different un peu des 17 430 fenetres : meme verdict attendu, pas les memes denominateurs).
- GR seul, PG seul : pas d'attendu anterieur ; la reference est le programme naif ecrit a part (naif18.js), identite exigee cellule par cellule.
- Rencontre au milieu vs enumeration naive : identite exigee des listes de cellules coherentes, sur sous-ensembles de quelques
  centaines de flux (K4, melanges, chiffres plantes, chiffres aleatoires).

## Criteres (fixes au journal par la session principale ; recopies tels quels)
- Test de coherence exacte.
- Une cellule est TESTABLE si au plus 1 melange sur 20 y est coherent ; donne aussi son nombre de verifications et signale les cellules a 6 verifications ou plus.
- MORT pour un lot si K4 n'est coherent dans aucune cellule testable du jeu de base, ou seulement dans des cellules a 0-2 verifications ou les melanges le sont autant.
- ALERTE si K4 est coherent dans une cellule a 8 verifications ou plus ou aucun des 20 melanges ne l'est ; ou si une lecture directe hors mots connus (au moins 30 fenetres de 4 lettres dont une au moins n'est pas une lettre connue) depasse -5,2 ET le meilleur melange de 0,3.
- Un ex aequo avec un melange compte comme « un melange fait autant ».
- Le verdict se lit contre les melanges, pas dans l'absolu.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : alors arret de tout, dit en premiere ligne du rapport. Jamais un clair devine presente comme une solution. Un negatif propre est un resultat.
Conventions : MORTE = testable et K4 incoherent ; rang equitable leave-one-out (testable si au plus 1 des 19 AUTRES melanges y est coherent) rapporte a cote, comme en W17-C ; nombre de cellules coherentes attendu par hasard = moyenne mesuree sur les melanges.

## Temoins plantes (avant K4)
Chiffreur ecrit a part : enc18.js (Node ; aucun code du solveur ; indices par indexOf ; flux regeneres a partir de leur description).
Clairs : work/W4-G/clairs.txt (cribs aux bonnes positions). Au moins 3 temoins par lot lance, dont 2 testables (testabilite mesuree
sur les 20 melanges seulement), parametres au bord de la portee (grand L, amorce de 5 chiffres, derniere fenetre, q=26 ...).
« Retrouve » = cellule coherente ET masque / clair relu exact. Temoins rejoues avec le programme FINAL avant la fiche.
## Calcul
3 fils au plus, priorite basse, pas de GPU, ne toucher a aucun programme non lance par moi. Tout lot > 15 min : portee reduite par amendement date, d'apres une mesure sur les melanges seuls. Avancement dans avancement_<nom>.txt.
Programmes : w18.cs (C#, solveur), naif18.js (Node, reference naive), enc18.js (Node, chiffreur de temoins).
## Amendements
(aucun a l'ecriture)

### Amendement 18/12/2026 21:16 (AVANT tout test de coherence sur K4 ; ce qui a tourne depuis l'ecriture du plan)
- Ecrit et mis au point : w18.cs (solveur), enc18.js (chiffreur de temoins), naif18.js (reference naive), valid18.sh, valid_wit18.sh, tableau_cells.js.
  Catalogues verifies : RK 17 430 fenetres (2 070 avec rk2070=1), GR 221 082, PG 575 (apres dedoublonnage sur les 24 positions), AC 96.
- Tableau sans texte : tableau_sans_texte.txt (nombre de cellules par lot, verifications).
- Rencontre au milieu (P)/(C) : exige au moins 4 aretes d'egalite par texte (v >= 4). En (P) v = 11 partout. En (C) v depend du texte (nombre de
  lettres chiffrees distinctes aux 24 positions) ; un texte a moins de 4 aretes est SIGNALE et non traite (jamais observe a 24 lettres : v 5-12).
- Validation contre l'enumeration naive (naif18.js, test par comparaison de toutes les paires de positions, autre langage) : 54 configurations
  sur sous-ensembles aleatoires (jeu complet de 24 lettres et jeu reduit aux 16 premieres lettres pour rendre les coherences frequentes), 42 configurations
  avec un temoin plante en texte 0 : IDENTIQUE partout, sauf (C) a 16 lettres pour les textes a moins de 4 aretes (limite declaree ci-dessus).
  Fichiers : valid18_sortie.txt, valid_wit18_sortie.txt.
- Temoins plantes (temoins18.tsv, 170 chiffres, 34 familles de lots, ecrits par enc18.js) : 156 retrouves sur 156 testables dans le catalogue
  (14 ecartes : flux PG absents du catalogue apres dedoublonnage) ; chaque famille a 3 a 5 temoins retrouves, tous testables ; lettres relues toutes justes.
  Sortie : temoins_sortie.txt. A rejouer avec le programme FINAL avant la fiche.
- Mesures de duree et de taille faites sur les 20 melanges SEULS (texts_melanges.txt, texte 0 = M01) : toutes les passes de base < 5 s (MITM, jointure)
  sauf {AC,GR} (93 s) ; aucun lot > 15 min, aucune portee reduite. Jeux a une lettre retiree : faits pour les lots dont la passe de base dure < 60 s.
- Ordre de passage sur K4 : L0 (regression) puis L1, L2, L3, L4, L5.

### Amendement 18/12/2026 21:44 (apres les passes ; aucun resultat n'a modifie un critere)
- Passes faites dans cet ordre apres l'amendement precedent : regression L0 sur K4 (identique aux chiffres attendus : AC seul 108 / 275 / 1 ; {AC,RK} 13 386 240 / 9 568 203 /
  3 725 091 / 12 182 (v1 7 899, v2 4 283) / melanges 3 695 619-3 755 901 / LOO 5 804-20 450 ; {RK,RK} 2 070 fenetres 17 131 320 / 0 / 0 ; RK seul 0 / 0), puis L1-L5, base, puis
  24 jeux a une lettre retiree (tous les lots sauf {AC,GR} en (P) et en (M) : 60 s par passe de base).
- Capacite de la liste de cellules K4 pour la lecture directe portee de 400 000 a 1 500 000 (la lecture de {GR puis AC} avait ete tronquee) ; ajout d'une ligne de reporting
  (cellules coherentes testables a v >= 3 et v >= 4, par texte). Passe de base refaite avec le programme final : les 35 resumes sont identiques aux premiers sur les chiffres de tete
  (res_pass1/ = premiere passe). Temoins rejoues avec le programme final : identiques (temoins_sortie_final.txt).
- Incident : une copie de run_base18.sh lancee avec l'ancien executable (compilation du nouveau en echec) a ete arretee par moi apres 3 lots, puis relancee en entier : sans effet sur les chiffres.
- Limite de la rencontre au milieu (C) : au moins 4 aretes par texte ; observe : 5 a 12 a 24 lettres (jamais de texte ecarte sur les 24 jeux retires non plus).
- Clair relu en lecture directe : aucune cellule K4 testable n'atteint 30 fenetres sauf un cas ({GR puis GR}, sans couple 22 : -7,40 sur 39 fenetres).
