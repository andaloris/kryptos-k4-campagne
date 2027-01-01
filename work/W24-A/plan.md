# W24-A plan, ecrit AVANT tout calcul sur K4 ou sur les melanges : 2026-12-19 05:36:51 +0100 (heure machine, commande date)
Aucun code de W24-A n'existe encore a cet instant. Lus : consigne_W24-A.txt, K4_BRIEF.md (E5, E12, E21, E32, E42, E58, E60, E62), JOURNAL.md vague 24, carte_v2.md D2, work/W17-B/plan.md (+ solveur/chiffreur), work/W18-B/prep18.js.
Rien n'a tourne dans W24-A. Tout est dans work/W24-A/ ; seule exception en lecture : work/W17-B/solveur.exe sera LANCE (sans rien y ecrire) pour la regression p = 1 de E58.

## Donnees et conventions communes
- Positions 0-indexees, lettre i du clair en face de la lettre i du chiffre. Connues K = {21..33} U {63..73} (24 lettres, work/W6-F/jeux.json). Jeu de base seulement (pas de jeux "une lettre retiree").
- Rang A(x) dans le tableau : std ABC..Z (a=0) ou KRYPTOS KRYPTOSABCDEFGHIJLMNQUVWXZ (a=1). 4 flux d, ordre fixe : 0 = (std, c-p), 1 = (std, c+p), 2 = (KRYPTOS, c-p), 3 = (KRYPTOS, c+p) ; d_i = A(C_i)-A(P_i) (c-p) ou A(C_i)+A(P_i) (c+p), mod 26, pour i dans K.
- Textes : K4 puis M01..M20 (work/W13-K/textes_nul.txt, 21 textes), memes lettres connues aux memes positions pour tous.
- Verification exacte : tout est un test de coherence exact (aucun score) ; un systeme est TESTABLE a 6 verifications ou plus.

## PARTIE 1 : cle a retroaction (classe D2)
k_i = d_i (un des 4 flux), connue sur K. x_j = A(C_j) (nature C ; definie pour j >= 0, equation exigeant i-L >= 0) ou A(P_j) (nature P ; exige i-L dans K). Inconnues dans Z26, enumerees exhaustivement (26^u candidats, sortie des qu'une equation echoue) : le test est exact.
Formes (equation i utilisable si tous les indices utilises existent, i dans K et chaque k_.. en indice dans K) :
 F1(L,N) : k_i = a k_{i-1} + b x_{i-L} + e                     L 1..96, N in {C,P} ; inconnues a,b,e ; <= 22 equations
 F2(L,N) : k_i = a k_{i-1} + b k_{i-2} + c x_{i-L} + e         L 1..96, N ; inconnues a,b,c,e ; <= 20 equations
 F3(m,L,N): k_i = a k_{i-m} + b x_{i-L} + e                    m in 2..12 et 30..52, L 1..96, N ; inconnues a,b,e (couples (i, i-m) dans K)
 F4(L1,L2): k_i = a k_{i-1} + b A(C_{i-L1}) + c A(P_{i-L2}) + e   L1 1..96, L2 1..12 (P_{i-L2} dans K) ; inconnues a,b,c,e
 F5(L,N) : F1 + g*i (i = position 0-indexee, mod 26)           inconnues a,b,e,g
Cellule = (flux d, forme, parametres, nature). Nombre de cellules : F1 768 ; F2 768 ; F3 26 112 ; F4 4 608 ; F5 768 (4 flux inclus). Total 33 024 cellules par texte.
Rang : eliminations de Gauss de la matrice des coefficients modulo 2 et modulo 13 (corps) : r2, r13 ; m = nombre d'equations. VERIFICATIONS v = m - max(r2, r13). Testable si v >= 6. Probabilite de coherence "par hasard" d'une cellule (approximation, les k figurent des deux cotes) : 2^-(m-r2) * 13^-(m-r13) ; attendu par hasard d'un lot = somme sur les cellules testables.
Solutions : enumerees (nombre nsol). DEGENERE : toute solution de la cellule a "pas de retroaction" (a=0 pour F1,F3,F4,F5 ; a=b=0 pour F2) ou "pas de texte" (b=0 pour F1,F3,F5 ; c=0 pour F2 ; b=c=0 pour F4). Une cellule est COHERENTE (compte pour le verdict) s'il existe une solution non degeneree ; les cellules ou seules des solutions degenerees existent sont comptees a part ("deg"). Par cellule coherente, drapeau LIBRE (rang = nb d'inconnues modulo 2 ET modulo 13, une seule solution : non forcee par la structure) ou FORCEE (rang inferieur : solutions multiples ou colonnes proportionnelles).
R0 (regression) : F1 avec a = 0 impose (inconnues b,e), les 768 cellules : doit donner, sur K4 et melanges, le verdict de E5 (aucune cellule coherente testable) ; sur un temoin autocle simple (a=0,b=+-1,e=0) la cellule a=0 est retrouvee. Les resultats de F1 complet (a libre) separent aussi les solutions a = 0.
Critere de lot : MORT si K4 n'a aucune cellule coherente non degeneree a v >= 6 ; ALERTE si K4 en a une et qu'aucun melange n'en a a ce niveau (ou lecture directe, voir plus bas). Compte par lot aussi pour les melanges (min/moy/max).
Lecture directe d'une cellule coherente a v >= 6 : propagation en avant depuis k_33 puis k_73 (k_i par la recurrence quand tous ses indices sont disponibles, P_i = A^-1(A(C_i) -+ k_i)), positions 34-62 et 74-96 seulement ; note = moyenne des quadgrammes (work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total)) sur les fenetres de 4 lettres lues contenant au moins une position hors K ; lue seulement si >= 30 fenetres.

## PARTIE 2 : trois flux connus sans cle libre
d_i = c + s1 t1_i + s2 t2_i + s3 t3_i (mod 26) sur les i de K ou les 3 flux sont definis ; c constante libre (elimine par differences a la premiere position utilisable ; c = 0 serait un cas particulier avec une verification de plus : rapporte pour les systemes coherents mais NON utilise pour le comptage). s = +1/-1.
Flux (t, avec le tableau a du flux d pour AC et RK) :
 AC(L) : t_i = A(C_{i-L}), L 1..96, defini pour i >= L seulement.
 RK(w) : t_i = A(R_w[i]), R_w = w-ieme des 17 430 fenetres de 97 lettres DISTINCTES de work/W6-R/textes.txt (dedoublonnage sur le contenu, ordre : lignes du fichier puis decalage croissant) ; fichier a moi : work/W24-A/fenetres.txt (recree par prep24.js, controle identique a work/W18-B/fenetres.txt).
 GR(g) : t_i = chiffre g_i (0..9, entier, pas de tableau) du g-ieme des 221 082 flux Gromark distincts a 97 termes (amorces 2 a 5 chiffres ; regle 1 : k[n]=k[n-L]+k[n-L+1] mod 10 ; regle 2 : k[n]=k[n-1]+k[n-L] mod 10 ; L = longueur de l'amorce ; ordre : regle 1 puis 2, L 2..5, amorce croissante, premier exemplaire garde) ; fichier work/W24-A/gr_flux.txt (recree par prep24.js, controle identique a work/W18-B/gr_flux.txt).
Un SYSTEME = ensemble de 3 flux distincts, chacun avec son signe : chaque terme (type, indice, signe). Dedoublonnage : au sein d'un type les indices sont DISTINCTS (AC : L distincts ; RK : fenetres distinctes ; GR : flux distincts) et les ensembles sont non ordonnes (un systeme compte une fois) ; donc deux fois le meme flux, de meme signe (= 2*t, hors modele) ou de signes opposes (= 0), sont ecartes. Les 4 combinaisons de signes entre flux distincts sont toutes comptees ; le flux Gromark nul (amorce 00) est garde mais son signe - est ecarte (meme flux que +) ; tout systeme coherent le contenant serait signale comme degenere.
Positions utilisables U = {i dans K : i >= Lmax}, Lmax = plus grand L parmi les AC du systeme (0 sans AC). n = |U| ; VERIFICATIONS v = n - 1 (c libre). Testable si v >= 6 (n >= 7). Coherent = d_i - sum s t_i constant sur U. Attendu par hasard : somme sur systemes testables de 26^-v (approximation uniforme ; pour GR, les valeurs 0..9 ne sont pas uniformes mod 26 : la lecture se fait contre les melanges).
Lots, dans l'ordre :
 T1 {AC,AC,AC} : C(96,3) x 8 signes x 4 flux = 4,6e6 systemes par texte ; enumeration directe.
 T2 {AC,AC,RK} : 4560 x 4 x 34 860 x 4 flux = 2,5e9 ; jointure (table des RK normalises par ensemble U).
 T3 {AC,RK,RK} : 192 x 6,08e8 x 4 = 4,7e11 ; jointure.
 T4 {RK,RK,RK} : 7,06e12 x 4 = 2,8e13 ; jointure (une fenetre fixee x table des fenetres, cle = les 8 premieres differences en octets).
 T5 {AC,AC,GR} : 18 240 x 442 164 x 4 = 3,2e10 ; jointure.
 T6 {AC,RK,GR} : 192 x 34 860 x 442 164 x 4 = 1,2e13 ; jointure.
 T7 {RK,RK,GR} : 6,08e8 x 442 164 x 4 = 1,1e15 ; jointure avec pre-filtre (les differences de Gromark sont dans [-9,9]).
 T8 {AC,GR,GR} : conditionnel (consigne : seulement si la mesure sur temoin tient en 15 minutes), 192 x C(442 164,2) ; sinon "non fait" avec le cout mesure. {RK,GR,GR} et {GR,GR,GR} : non faits d'avance (cout > 1e12 recherches par texte et par flux ; chiffre mesure donne dans la fiche).
 AP (autocle par le clair) : NON FAIT (consigne : seulement si le temps le permet ; non prevu).
Regression R0 (partie 2) : sans troisieme flux, c libre : {AC,AC} et {AC,RK} sur K4 + 20 melanges, comptes de systemes coherents par v identiques a work/W17-B (lots B1, B2) lances par work/W17-B/solveur.exe "run B1 0 <prefixe> textes 1 3" (p = 1) ; idem {RK,RK} (B6) si cela tient.
Lecture directe d'un systeme coherent a v >= 6 : d_i = c + sum s t_i pour tout i >= Lmax, P_i = A^-1(A(C_i) - d_i) (c-p) ou A^-1(d_i - A(C_i)) (c+p) ; note = moyenne des quadgrammes sur les fenetres de 4 lettres entierement dans [Lmax,96] et contenant au moins une position hors K ; lue si >= 30 fenetres (variante stricte : fenetres sans aucune position de K, rapportee).
Criteres de lot : MORT si K4 n'a aucun systeme coherent testable (v >= 6) ; ALERTE si K4 en a un la ou aucun melange n'en a a ce niveau, ou si la lecture directe depasse -5,2 ET le meilleur melange de 0,3 (ex aequo = le melange fait autant). NON DISCRIMINANT si les melanges en ont autant. CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : arret de tout, dit en premiere ligne.
Sorties demandees : par lot un TSV "texte, verifications, systemes coherents" (<lot>_cnt.tsv) et la liste des systemes coherents de K4 a v >= 4 (<lot>_k4_v4.tsv ; si un lot en depasse 2 millions de lignes : liste limitee a v >= 5 et comptes pour v = 4, par amendement date AVANT le calcul).

## Ordre de travail (obligatoire)
1 ce plan ; 2 prep24.js, w24a.cs (solveur C#), chiffreur24.js (temoins, ecrit a part, sans import du solveur), naif24.js (denombrement naif ecrit a part pour recompter), compilation ; 3 tableau SANS texte (systemes, testables, attendu par hasard par lot) ; 4 temoins plantes (au moins 3 par lot dont bords : valeurs extremes, signe -1, forme c+p, tableau KRYPTOS) ; 5 regression R0 ; 6 K4 + melanges ; 7 rejeu des temoins avec le programme final ; 8 fiche (< 300 mots, wc -w).
Calcul : 3 fils au plus, priorite basse (BelowNormal), pas de GPU, chaque lot <= 15 minutes (mesure sur temoin d'abord), aucun processus laisse en marche.

## Amendements
(aucun)

### Amendement du 2026-12-19 05:40:28 +0100 (avant tout calcul sur K4 ou melanges ; seuls prep24.js et la redaction du solveur ont eu lieu)
1. Regression partie 2 : lots a deux flux dans le meme solveur, c libre : AA = {AC,AC}, AR = {AC,RK}, RR = {RK,RK}, AG = {AC,GR} ; comparaison de AA et AR (et RR, AG si cela tient) aux comptes de work/W17-B (B1, B2, B6) et work/W18-B (G1) lances a p = 1.
2. Listes de K4 : v >= 5 integralement ; v = 4 limite aux 200 000 premieres lignes par lot (le reste compte dans le TSV de comptes), pour rester sous 200 Mo.
3. Tableau partie 1 : v generique = m - u (m equations, u inconnues) car les rangs reels dependent du texte ; les comptes reels de rang sont dans les sorties de passe.
4. Le flux Gromark nul (GR1_00) est GARDE dans les comptes ; son signe - n'existe pas ; tout systeme le contenant est marque DEG dans les listes (il se ramene a deux flux).
5. Pre-filtres de la jointure (octets de differences, filtre de Bloom sur 5 octets) : ils n'ecartent que des non-coherents ; chaque coherent est reverifie sur les 23 differences. Verifie par le denombrement naif (naif24.js) sur portee reduite.

### Amendement du 2026-12-19 05:43:21 +0100 (apres tableaux sans texte, avant tout calcul sur K4 ou melanges)
Tableaux sans texte ecrits : tableau_p1_sans_texte.txt, tableau_p2_sans_texte.txt. Partie 1, nombres REELS de cellules a >= 4 equations (la structure ecarte les cellules sans equation) : par flux F1 96, F2 95, F3 2 167, F4 586, F5 96, R0 96 ; x 4 flux. (Le plan disait 768, 768, 26 112, 4 608, 768 : bornes superieures ; seules comptent les cellules a m >= 4.) Attendu par hasard partie 1 (generique, v >= 6) : de l'ordre de 1e-7 a 3e-6 par forme.
Partie 2, attendu par hasard par texte (v >= 6), 4 flux, approximation uniforme : AA 3,6e-6 ; AR 9,4e-4 ; RR 7e-24 ; AG 1,2e-2 ; AAA 2,3e-4 ; AAR 0,12 ; ARR 16 ; RRR 8e-20 ; AAG 1,6 ; ARG 415 ; RRG 3e-18 ; AGG 2 600 (T8 en cas de temps). Les lots ARR, ARG, AGG ont donc des coherents a v = 6-7 attendus par hasard : la lecture se fait contre les melanges.
Controle de portee : option d'environnement W24_LISTALL=1 (liste les systemes de tous les textes, pour les temoins). Aucun autre changement.

### Amendement du 2026-12-19 05:56:39 +0100 (apres temoins, regression R0 et premieres passes K4 ; avant toute autre passe)
Faits depuis le plan, dans l'ordre (heures machine) : 05:42 tableaux sans texte ; 05:44-05:50 temoins partie 1 (23 testables retrouves sur 23) et partie 2 (45 sur 45 testables retrouves ; 1 non testable voulu), controle naif sur portee reduite (12 lots : ensembles identiques) ; 05:50 regression partie 2 (AA, AR, RR, AG : comptes par (texte, v >= 4) identiques a work/W17-B B1, B2, B6 et work/W18-B G1 lances a p = 1) ; 05:50:45 passe K4 + 20 melanges partie 1 (R0, F1 a F5) ; 05:51:03 a 05:54:44 passes K4 + 20 melanges partie 2 (AAA, AAR, ARR, RRR, AAG, ARG, RRG, AGG, et AA, AR, RR, AG a 05:50). Le lot AGG (T8 = {AC,GR,GR}) a ete mesure sur des temoins (7 s pour 4 temoins) puis passe en 22 s : FAIT.
Nouveau : le lot {RK,GR,GR} (RGG) est MESURE seulement (code ajoute dans w24a.cs : une branche, aucune autre ligne modifiee), sur 3 temoins plantes, pour chiffrer le cout ; il ne sera PAS passe sur K4 si la mesure depasse 15 minutes pour les 21 textes. Les passes K4 et temoins des lots deja faits sont REJOUEES avec l'executable final ; comptes attendus identiques.

### Amendement du 2026-12-19 06:10:08 +0100 (apres toutes les passes ; aucune passe K4 nouvelle apres celui-ci)
Mesure RGG ({RK,GR,GR}) : 3 temoins plantes retrouves 3 sur 3, 509 s pour 3 textes, soit environ 170 s par texte (3,7e8 recherches/s sur 3 fils) : 21 textes ~ 59 minutes, au-dessus de 15 minutes : NON FAIT sur K4. {GR,GR,GR} : non fait (cout > 1e16 recherches). Executable final : md5 bfeb0f3058e88bbf972a3d50bbb520fe (w24a.exe) ; rejeu complet de K4 + 20 melanges (parties 1 et 2) : comptes identiques aux premieres passes ; temoins rejoues : P1 23/23 testables retrouves, P2 45/45 testables retrouves (AR_4 non testable voulu, F3_5 non testable voulu).
Recomptage par la session principale : definitions exactes ci-dessus (section PARTIE 1 et PARTIE 2). Precisions : (a) flux d, ordre 0 = (std,c-p), 1 = (std,c+p), 2 = (KRYPTOS,c-p), 3 = (KRYPTOS,c+p) ; (b) systeme partie 2 = ensemble NON ORDONNE de flux distincts avec signes ; ordre canonique : AC par L croissant, fenetre par indice croissant dans fenetres.txt (indice d'objet = 2*w + (signe -)), Gromark par indice croissant dans gr_flux.txt (objet = 2*g + (signe -), objet (g=0,-) supprime) ; (c) v = n - 1, n = nombre de positions connues >= Lmax(AC) ; (d) partie 1 : v = m - max(rang mod 2, rang mod 13), cellules a m < 4 equations non creees, cellules a v < 4 non enumerees ; (e) les cellules (nature C, L=1) et (nature P, L=1) des formes F1/F5 sont des systemes equivalents (A(C_{i-1}) = k_{i-1} + A(P_{i-1}), solution (a,b,e) <-> (a+b,b,e) en c-p, (a+b,-b,e) en c+p) : comptees deux fois.
