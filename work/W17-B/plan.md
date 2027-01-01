# W17-B plan, ecrit AVANT tout calcul sur K4 ou sur les melanges : 2026-12-18 20:15:04 +0100 (heure machine, commande date)
Aucun code de W17-B n'existe encore a cet instant (seuls ont ete lus : K4_BRIEF.md, work/W13-C/carte.md, work/W7-C/streams.js et linear.js, results/W15-V.md, results/W6-R.md, work/W15-V/plan.md, work/W7-C/common.js et enc.js).
Rien n'a encore tourne dans W17-B.

## Hypothese (declaree au journal par la session principale)
Trois etages alignes, lettre i en face de lettre i, meme tableau : UNE cle periodique libre + DEUX flux enumeres.
  d_i = k[i mod p] + s1_i + s2_i (mod 26), i = position 0-based (les 24 lettres connues sont aux positions 21-33 et 63-73, jeux.json),
  d_i = A[c_i] - A[p_i] ("c-p") ou A[c_i] + A[p_i] ("c+p"), A = alphabet std ou KRYPTOS (A[x] = rang de la lettre x dans l'alphabet) : 4 flux.
  k inconnue (p rangs libres), p = 1..20. Systeme coherent = d_i - s1_i - s2_i constant sur chaque rang de cle.
  Verifications v = equations utilisables - rangs de cle touches (par construction : une equation par classe de rang apres la premiere).

## Definition exacte des flux (alphabet A du tableau, valeurs = rangs dans A ; signe sg = +1 ou -1)
- AC(L, sg) : s_i = sg * A[c_{i-L}], c = chiffre complet (connu partout), L = 1..96 ; equation utilisable seulement si i >= L (work/W7-C/linear.js T2 : "j - L < 0 : saute").
- AP(L, sg) : s_i = sg * A[p_{i-L}], p = clair ; equation utilisable seulement si p_i ET p_{i-L} sont connus (lettres connues du jeu), L = 1..96.
- RK(w, sg) : s_i = sg * A[R_w[i]], R_w = fenetre de 97 lettres des textes de la sculpture (work/W6-R/textes.txt, 42 lignes, 21 216 fenetres,
  17 430 distinctes SUR LE CONTENU ; dedoublonnage dans l'ordre des lignes), indice de fenetre = position i (work/W7-C/streams.js : arr[off + t], t = position).
  Les lettres sont lues dans l'alphabet du tableau (comme streams.js : Ax[lettre std]).
Pas d'amorce ni de decalage de phase : aucun flux ne depend d'autre chose que de c, du clair connu ou de la fenetre.

## Lots (chacun = tous les systemes ci-dessous, pour chaque texte, base 0 obligatoire)
B1 {AC,AC}  : 1 <= L1 < L2 <= 96, 4 combinaisons de signes, 4 flux, p 1-20 ; i >= L2 seulement.      Essais par texte : 4560 x 4 x 4 x 20 = 1 459 200.
B2 {AC,RK}  : L 1-96, 2 signes x 17 430 fenetres x 2 signes, 4 flux, p 1-20.                         Essais par texte : 96x2x17430x2x4x20 = 535 603 200.
B3 {AC,AP}  : L1 (AC) 1-96, L2 (AP) 1-96, 4 signes, 4 flux, p 1-20.                                   Essais par texte : 96x96x4x4x20 = 2 949 120... (voir tableau sans texte pour la portee reelle).
B4 {AP,AP}  : 1 <= L1 < L2 <= 96, 4 signes, 4 flux, p 1-20.                                          Essais par texte : 1 459 200.
B5 {AP,RK}  : L 1-96, 2 signes x 17 430 fenetres x 2 signes, 4 flux, p 1-20.                         Essais par texte : 535 603 200.
B6 {RK,RK}  : deux fenetres DISTINCTES de 17 430, signes ++, -- (paires non ordonnees) et +- (les deux orientations : (w1+, w2-) et (w2+, w1-) sont deux systemes), 4 flux, p 1-20.
              6,08e8 couples-signes par flux et par p = 4,9e10 systemes par texte. Methode : rencontre au milieu (meet in the middle) par table de hachage sur les
              6 premieres egalites de rang, puis verification complete ; AUCUNE restriction de portee. (Si le calcul depassait 15 min : restreindre, avec amendement.)
B7 un flux + cle progressive (G) : NON FAIT sauf temps restant (G + un flux : deja E34 / E37 / E38 ; le modele "periodique + progressive + flux" n'est pas specifie).
Exclu d'avance : tout lot a deux flux Gromark.
Jeux de lettres connues : base (24 lettres) pour tous les lots ; les 24 jeux "une lettre retiree" de work/W6-F/jeux.json (champ remove ; la lettre retiree devient
inconnue en CLAIR seulement : equation supprimee, et plus de p_{i-L} pour AP ; le chiffre reste connu, donc AC n'est pas touche, difference assumee avec W7-C)
seulement pour les lots dont la passe de base dure moins d'une minute (decision d'apres la mesure, notee en amendement).

## Textes
K4 puis M01-M20 de work/W13-K/textes_nul.txt (21 textes).

## Criteres (fixes par la session principale, recopies tels quels)
- Test de coherence exacte. Un systeme est TESTABLE s'il a 6 verifications ou plus.
- MORT pour un lot si K4 n'a aucun systeme coherent testable sur le jeu de base.
- ALERTE si K4 a un systeme coherent a 8 verifications ou plus dans un lot ou aucun des 20 melanges n'en a ; ou si une lecture directe hors mots connus (au moins 30 fenetres de 4 lettres dont une au moins n'est pas une lettre connue ; quadgrammes work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total)) depasse -5,2 ET le meilleur melange de 0,3.
- Un ex aequo avec un melange compte comme "un melange fait autant".
- Pour chaque lot : nombre attendu par hasard de systemes coherents testables (somme des 26^-verifications) ; le verdict se lit contre les melanges, pas dans l'absolu.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : arret de tout, dit en premiere ligne du rapport. Jamais un clair devine presente comme une solution.

## Methode et ordre (obligatoire)
1. Ce plan. 2. Code (solveur C#, chiffreur de temoins Node separe), puis tableau SANS texte (portee reelle : systemes a >= 6 verifications par lot, attendu hasard) ;
3. temoins plantes (>= 3 par lot, >= 2 testables, au bord de la portee ; "retrouve" = systeme coherent ET clair relu exact sur les lettres fixees) ;
4. regression (cf. ci-dessous) ; 5. passe K4 + 20 melanges, base puis jeux retires pour les lots rapides ; 6. rejeu des temoins avec le programme final ; 7. fiche (< 300 mots).
Lecture directe (pour tout systeme coherent a >= 6 verifications) : clair fixe lettre par lettre quand le rang de cle et les flux sont connus (AP : recursif) ;
note = moyenne des quadgrammes sur les fenetres de 4 lettres fixees contenant au moins une position hors des 24 connues (>= 30 fenetres) ; variante stricte rapportee (aucune position connue).

## Regression prevue
(a) s1 = s2 = 0 : cle periodique seule, p 1-52 sur le jeu de base : doit redonner E2 (aucune periode testable coherente pour K4).
(b) s2 = 0, s1 = fenetre de la sculpture (17 430), p 1-24, meme tableau : E34 / W7-C T1 {V,RK} : K4 0 coherent au jeu de base (melanges 0 aussi) ; mon test est un sous-ensemble (meme tableau).
(c) s2 = 0, s1 = AC(L 1-96), p = 1 : autoclé chiffre avec constante (E5 : mort, lags 1-96) ; attendu : K4 sans systeme a >= 6 verifications.
Chiffres a comparer, ecrits ici avant calcul : (a) 0 systeme testable (>= 6 verifs) coherent ; (b) 0 ; (c) 0.

## Amendements
(aucun)

### Amendement du 2026-12-18 20:24:25 +0100 (avant tout passage sur K4 ou sur les melanges)
Ce qui a tourne depuis le plan, SANS K4 ni melanges : prep.js (17 430 fenetres distinctes retrouvees, 25 jeux), solveur.cs compile (md5 d0a2f82206c26a03884085a386a2bfe8), tableau sans texte
(tab_*_tableau.txt, tabAll_*_tableau.txt : portee reelle), chiffreur.js (md5 e687071cb0b4353e4aab5596e5ae56b2) -> temoins.json, temoins sur chiffres plantes (B1-B6 tous retrouves, premier essai),
test_mitm.js (rencontre au milieu contre enumeration naive ecrite a part, 300 fenetres, 20 chiffres plantes + 4 aleatoires : 91 systemes contre 91, 0 ecart).
Une correction du solveur avant ces essais : la lecture directe amorce les chaines AP avec les lettres connues (sans cela AP ne fixait aucune lettre) ; aucun passage K4 avant.
Decision : durees mesurees sur les temoins (B2 : 2 s pour 4 textes sur 3 fils ; B6 < 1 s) : TOUS les lots passent sur le jeu de base ET sur les 24 jeux "une lettre retiree", sans restriction.
Regressions (sur K4 et melanges, apres les temoins) : R0 p 1-52, R1 p 1-24 (RK seul), R2 p = 1 (AC seul, lags 1-96) ; chiffres attendus : voir plus haut (tous 0 a v >= 6 pour K4).
Les passes K4 utiliseront le solveur de md5 ci-dessus ; toute modification ulterieure sera datee ici.

### Amendement du 2026-12-18 20:32:18 +0100 (apres une premiere passe K4 complete)
Une premiere passe K4 + melanges (20:24-20:32, run_k4.sh, anciens comptes copies dans ancien_passage/) a montre un DEFAUT DE SORTIE : les notes de lecture directe etaient ecrites
avec la virgule decimale (culture francaise), donc illisibles par analyse.js (notes comptees comme absentes). Les comptes de systemes coherents ne dependent pas de ce defaut.
Correction : culture invariante dans solveur.cs (md5 da80cbf8235136524c2c3aa351628632). Aucun autre changement de logique, de portee ni de critere. Les passes K4 et melanges, les regressions et les temoins
sont REJOUES en entier avec ce programme final ; les comptes doivent etre identiques aux anciens (verifie ci-dessous dans la fiche/rapport). Resultats de la premiere passe (avant rejeu) :
tous lots K4 a 0 systeme coherent a v >= 6 sur le jeu de base ; B6 jeux retires : K4 138 a v 6-7, melanges 46-2096.
