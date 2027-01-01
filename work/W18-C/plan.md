# W18-C : plan (écrit avant tout calcul sur K4 ou sur les mélanges)
Hypothèse déclarée au journal par la session principale : UNE transposition + DEUX étages alignés (reste bon marché de la section A2 de work/W13-C/carte.md).
A(x) = rang de la lettre x dans le tableau (std ou KRYPTOS), le même pour les deux étages. Convention : positions comptées à partir de 0 ; T[i] = position dans le chiffré
de la lettre claire i, donc C[T[i]] = (lettre en sortie du dernier étage appliqué au texte de rang i) ; clair connu : 24 lettres (21-33 EASTNORTHEAST, 63-73 BERLINCLOCK), jeu de base work/W6-F/jeux.json.
Données : K4 + M01..M20 = work/W13-K/textes_nul.txt ; quadgrammes work/W2-P4/quadgrams.txt ; transpositions work/W15-R/{w5c,route,rail,rot}.txt (lues en place).

## Lot C1 : clé périodique libre V (période p 1-20) + autoclé AC par le chiffré (y_i = x_i + s.y_{i-L}, L 1-96, s = +-1, amorce i<L libre) + transposition T
T = les 247 508 lignes des quatre fichiers, dédoublonnées sur la permutation ENTIÈRE (comptes avant et après dans le journal d'exécution).
Un étage « clé » = x -> x + k, k - x ou x - k : avec une clé libre, deux flux par tableau, A(c)-A(p) et A(c)+A(p) : 4 flux (std/KRYPTOS x 2).
Dérivations (refaites ici ; AUCUN désaccord avec l'énoncé ; une précision sur l'ordre (AC,V,T) et sur F4 plus bas).
Notation : R_t[j] = A(C_j) ; Y_i = A(C[T[i]]) ; D_j = R_j - s.R_{j-L} (j >= L). eps = +-1 : signe de la forme de clé (C = P+k : eps=+1 ; C = k-P : eps=-1 ; C = P-k : même classe que +1 avec k -> -k).
- F1, ordres (V,AC,T) et (AC,V,T). P -V-> X -AC-> Y -T-> C, donc Y_i = A(C[T[i]]) connu partout. AC : Y_i = X_i + s.Y_{i-L} (i >= L), d'où X_i = Y_i - s.Y_{i-L}. V : X_i = eps.A(P_i) + k[i mod p], donc
  k[i mod p] = X_i - A(P_i) (flux c-p) ou X_i + A(P_i) (flux c+p), pour i connu et i >= L. Ordre (AC,V,T) : X'_i = A(P_i) + s.X'_{i-L} ; Y_i = eps.X'_i + k_i ; d'où eps.(Y_i - s.Y_{i-L}) - k'_i = A(P_i)
  avec k'_i = eps.(k_i - s.k_{i-L}) ; k' a la période p mais n'est PAS libre : c'est l'image de k par (I - s.S^L). Le test à clé k' libre est donc NÉCESSAIRE, non suffisant (comme dit dans l'énoncé) ; les flux sont les
  mêmes (X-A(P) ou -(X+A(P))). Les systèmes F1 sont comptés une fois ; ceux qui ne valent que pour (AC,V,T) sont signalés par un test exact d'appartenance à l'image (Gauss mod 2 et mod 13) sur les survivants v >= 6.
- F2, ordres (T,V,AC) et (T,AC,V). P -T-> Q (Q[T[i]] = P[i]) puis V puis AC (ou AC puis V) : C_j = Z_j + s.C_{j-L}, Z_j = D_j (j >= L) ; V : k[j mod p] = D_j -/+ A(P_i), j = T[i] >= L.
  (T,AC,V) : même forme avec k' = image de k, test nécessaire (même remarque).
- F3, ordre (V,T,AC). P -V-> X (rang i, clé i mod p) -T-> Q -AC-> C. Q_j = D_j ; X_i = D_{T[i]} ; k[i mod p] = D_{T[i]} -/+ A(P_i), pour i connu et T[i] >= L.
- F4, ordre (AC,T,V) : FACULTATIF. P -AC-> X (X_i = A(P_i) + s.X_{i-L}) -T-> Q -V-> C, C_j = eps.Q_j + k[j mod p], donc eps.(C_{T[i]} - k[T[i] mod p]) = X_i : équation linéaire mod 26
  k[a] - s.k[b] = A(C[T[i]]) - s.A(C[T[i-L]]) - eps.A(P_i) (a = T[i] mod p, b = T[i-L] mod p ; sans les ranks l'équation pour i < L ; ici A(P) sur la partie claire). Gauss mod 2 et mod 13. Fait seulement si F1-F3 sont finis et que le temps tient.
Système cohérent = valeur constante sur chaque rang de clé ; v = équations utilisables - rangs de clé touchés (= nombre de paires chaînées) ; TESTABLE si v >= 6.
Systèmes comptés par texte = (permutation, L, s, flux (4), p) pour chaque forme ; les périodes multiples d'une période cohérente sont comptées à part (c'est le dénombrement de l'énoncé).
Coût estimé 5,7e8 vecteurs par texte (l'énoncé) ; mesure sur 2 mélanges AVANT tout K4, amendement daté si réduction.
Lecture directe d'un système cohérent à v >= 4 : lettres du clair fixées là où le rang de clé est touché ET le terme existe (i >= L en F1 ; T[i] >= L en F2/F3), remises dans l'ordre du clair ; score = moyenne du log10 des
quadgrammes sur les fenêtres de 4 lettres fixées dont une au moins n'est pas une lettre connue, au moins 30 fenêtres.
Régression C1 (chiffres attendus écrits ici avant lancement) :
 (a) SANS autoclé (terme s.Y supprimé, un seul L), F1 et F2 sur la famille W5-C seule (194 240 permutations avant dédoublonnage), p 1-20, jeu de base : K4 n'a AUCUN système coherent à v >= 6 pour p <= 16 (E6, E48) ;
     idem p 17-20 (E48 : ST mort aux périodes 17-24 à 5 vérifications ou plus) ; les mélanges : aucun non plus à v >= 6 attendu (attendu hasard < 0,1).
 (b) T = identité, F1 : redonne « clé périodique + autoclé par le chiffré » : à p = 1 les comptes par v de K4 et des 20 mélanges sont ceux de W17-B R2 (work/W17-B/k4_R2_cnt.tsv : K4 v=1 : 2 systèmes, rien à v >= 2 ;
     M01 1, M04 2 ...) ; K4 à p 1-20 n'a aucun système à v >= 6 (E34, E5).
 (c) validation du test rapide (chaînage de paires) contre un test naïf (dictionnaire de rangs) sur 300 permutations x 3 textes : comptes identiques.

## Lot C2 : masque libre (26!) + clé périodique libre (p 1-10) + transposition, T dans route.txt, rail.txt, rot.txt (53 268 lignes)
2 tableaux ; masque côté clair (noeud = lettre claire P_i, valeur = A(C[T[i]])) ou côté chiffré (noeud = lettre chiffrée C[T[i]], valeur = A(P_i)) ; clé indexée par la position claire i ou chiffrée T[i] ;
permutations dédoublonnées sur les 24 positions T[i] des lettres connues (comptes avant/après). Cellule = (groupe, p, tableau, côté, indexation) : 80 par groupe.
Test exact (E20/E27) : il existe k tel que mu(noeud) = valeur + k[rang] soit bien défini ET injective : graphe biparti noeuds-rangs avec potentiels (cycles), puis décalages des composantes pour l'injectivité.
Vérifications = arêtes - sommets + composantes (cycles indépendants). Cellule TESTABLE = au plus 1 mélange sur 20 cohérent. Noyau validé contre une énumération naïve de toutes les clés pour p <= 3.
Régression C2 (attendus écrits avant) : (a) T = identité : K4 incohérent pour p 1-12, jeu de base (E20 M1) ; (b) les colonnes de largeur 2-7 de w5c.txt (noms colonnes_w=2..7) : aucun système cohérent pour K4, p 1-10 (E27) ;
mélanges : p = 10 jusqu'à 5 cohérents sur 200 mélanges d'E27, donc ici 0 ou 1 sur 20.

## Critères (fixés au journal avant calcul, recopiés tels quels)
- Test de cohérence exacte.
- C1 : un système est TESTABLE s'il a 6 vérifications ou plus. C2 : une cellule est TESTABLE si au plus 1 mélange sur 20 y est cohérent ; donne aussi son nombre de vérifications.
- MORT pour un lot si K4 n'a aucun système cohérent testable sur le jeu de base ; là où le hasard en attend (C1 aux grandes périodes), MORT si K4 n'en a pas plus que les mélanges à chaque niveau de vérification.
- ALERTE si K4 a un système cohérent à 8 vérifications ou plus dans un lot où aucun des 20 mélanges n'en a à ce niveau ou au-dessus ; ou si une lecture directe hors mots connus (au moins 30 fenêtres de 4 lettres dont une au moins n'est pas une lettre connue)
  dépasse -5,2 ET le meilleur mélange de 0,3.
- Un ex aequo avec un mélange compte comme « un mélange fait autant ».
- Pour chaque lot : nombre attendu par hasard (C1 : somme des 26^-v sur les systèmes à v >= 6) ; le verdict se lit contre les mélanges, pas dans l'absolu.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : alors arrêt de tout, dit en première ligne du rapport. Jamais un clair deviné présenté comme une solution.

## Témoins plantés (chiffreur à part : chiffreur_c1.js, chiffreur_c2.js ; ils appliquent vraiment les étages dans l'ordre, ne lisent ni solveur ni générateur), AVANT K4
Au moins 3 par forme/ordre ou lot dont 2 testables (v >= 6), un au bord de la portée (p = 20 ou L grand). « Retrouvé » = système cohérent (même permutation entière, L, s, flux, p) ET clair relu exact sur les lettres fixées. Rejoués avec le programme final avant la fiche.

## Règles d'exécution
3 fils, priorité basse, pas de GPU ; avancement dans avancement_<nom>.txt ; tout lot au-delà de 15 minutes : réduction par amendement daté d'après une mesure sur mélanges seuls ; jeux « une lettre retirée » seulement si la passe de base dure moins d'une minute.
Fri Dec 18 21:00:33     2026

## Amendement daté (voir la date ci-dessous) : avant tout passage de K4 et des mélanges sur les familles NOUVELLES du lot C1 (route, rail, rot, w5c avec autoclé) et du lot C2 principal
Ce qui a tourné depuis le plan, avec ses résultats (aucun critère ni portée changés) :
1. Tableau SANS texte du lot C1 (c1.exe struct, tab_c1_struct.txt, 6 s) : 247 508 permutations lues, 247 088 distinctes après dédoublonnage sur la permutation entière
   (w5c 194 240 -> 194 100 ; route 14 760 ; rail 4 506 ; rot 34 002 -> 33 722). Systèmes testables attendus par hasard par texte (somme des 26^-v, v >= 6, p 1-20, L 1-96, s, 4 flux) :
   F1 0,338 ; F2 0,633 ; F3 0,747. Nombre de systèmes par niveau v et par forme : tab_c1_struct.txt (exemple F1 : v=6 9,7e7, v=8 1,3e8, v=11 1,5e8 ; F2 v=6 1,9e8 ...).
   (Le test rapide a été mesuré sur 2 mélanges : 30 000 permutations x 2 textes en 6 s ; la passe complète K4 + 20 mélanges est estimée à 10 minutes : pas de réduction de portée ; L 1-96 conservé.)
2. Précision de dérivation (non un désaccord) : l'énoncé écrit pour F4 « P_i = (C[T[i]] - k[T[i] mod p]) - s.(C[T[i-L]] - k[T[i-L] mod p]) » sans le signe eps de la forme de clé ; avec eps, l'équation linéaire est
   k[a] - s.k[b] = R[T[i]] - s.R[T[i-L]] - eps.A(P_i) (a = T[i] mod p, b = T[i-L] mod p) : deux flux (eps = +-1), ce qui revient à A(P_i) -/+ ...
3. Témoins C1 (chiffreur_c1.js, programme à part ; 13 témoins : 4 F1 testables + 1 bord non testable, 3 F2 testables + 1 bord, 4 F3 testables) rejoués sur les 247 088 permutations avec c1.exe (tem_c1_verif.txt) :
   12 retrouvés sur 12 en lecture (11 testables sur 11 retrouvés, v de 6 à 18, lettres fixées exactes 37 à 93, aucune fausse) ; F1e (p = 20, L = 64, v = 0) non testable, non retrouvé, déclaré.
   Incident : une première fournée de témoins était FAUSSE par un défaut du CHIFFREUR (les ordres écrits « ACVT », « TVAC », « TACV », « VTAC » étaient lus lettre par lettre, le C comptant comme une transposition) :
   2 retrouvés sur 12, causes trouvées dans le chiffreur, corrigé (ordre « AC » lu comme une étape), solveur inchangé ; la fournée corrigée a tout retrouvé (ci-dessus).
4. Témoins C2 (chiffreur_c2.js, à part ; 7 témoins, p de 2 à 10, 2 tableaux, 2 côtés, 2 indexations ; chacun avec 20 mélanges de ses lettres) : 7 retrouvés sur 7, tous testables (tem_c2_verif.txt), lecture exacte (lettres fixées 54 à 86, aucune fausse).
5. Noyau C2 contre énumération naïve de toutes les clés (p <= 3), 6 000 instances (dont plantées) x 2 jeux de permutations : 0 désaccord (c2self_self.txt, c2selfi_self.txt).
6. Régression C1 : (a) sans autoclé, F1 et F2 sur w5c, p 1-20 : AUCUN système cohérent à v >= 1, ni K4 ni mélanges (v >= 9 pour tout p <= 20 : 24 lettres, au plus 20 rangs ; attendu 26^-9) : régression vide mais conforme à E6/E48 ;
   (b) T = identité, F1, p = 1 : comptes par v des 21 textes IDENTIQUES à work/W17-B/k4_R2_cnt.tsv (504 cases, 0 écart) ; p 1-20 : K4 n'a aucun système à v >= 6 ; (c) test rapide contre test naïf : comptes et lectures identiques (3 tranches).
7. Régression C2 : (a) T = identité, p 1-12 : K4 incohérent (E20 M1 reproduit). (b) colonnes de largeur 2-7 de w5c (16 080 groupes), p 1-10 : côté CLAIR, p 1-9 : 0 cohérent (comme E27) ;
   p = 10 : UNE cellule cohérente pour K4 (colonnes_w=6_ordre=315420_sens=0_direct#11548, std, indexation i, 2 vérifications ; 0 mélange cohérent ; confirmée par une recherche exhaustive indépendante : 26 solutions = les 26 translations globales),
   alors que E27 notait 0 à p = 10 ; dans le bruit (les mélanges ont en moyenne 1,7 cellule cohérente à p = 10 sur cette famille), cause de l'écart avec E27 non élucidée (E27 comptait 548 216 systèmes par période sur d'autres familles en plus). Signalé, sans conséquence pour le lot principal.
   Côté chiffré (masque côté chiffré, hors E27) : K4 cohérent à partir de p = 6.
Durées : C1 complet estimé 10 min ; C2 quelques secondes.
Fri Dec 18 21:20:33     2026

## Amendement daté (fin de calcul ; aucun changement de critère ni de portée depuis le précédent)
Programmes finaux (md5) : c1.exe e350207badbb998f178e4148d8ca7556 (c1.cs 43395fdc...) ; c2.exe 985bd186afa996d0c355c7a652cd992d (c2.cs 79833123...). Témoins C1 et C2 rejoués avec ces programmes ; test du noyau C2 rejoué.
Ce qui a tourné depuis l'amendement précédent : (1) passe C1 K4 + 20 mélanges, jeu de base, 247 088 permutations, F1-F3, L 1-96, p 1-20 (run_c1.sh, 5 tranches, 8 min en tout, analyse_c1.txt) : 2,4e11 systèmes testés (1,14e10 par texte) ;
(2) passe C2 principale (route, rail, rot ; 50 462 groupes distincts sur les 24 positions : route 12 608, rail 4 202, rot 33 652 ; p 1-10 ; 80 cellules par groupe ; 8,5e7 cellules x textes ; 8 s) ;
(3) lot C2 sur les 24 jeux « une lettre retirée » (autorisé car la passe de base dure moins d'une minute ; 2,0e9 cellules x textes ; c2_sets_resume.txt) ; le jeu C1 « une lettre retirée » n'est PAS fait (la passe de base dure 8 minutes) ;
(4) témoins supplémentaires sans autoclé (3, retrouvés 3/3, tem_c1_noac_verif.txt) : le chiffreur accepte désormais « noac » (VT, TV) ; la régression (a) étant vide (v >= 9 pour tout p <= 20), ces témoins montrent que le chemin « sans autoclé » du solveur fonctionne.
F4 (AC, T, V) : NON FAIT. Coût estimé : graphe affine k[a] = s.k[b] + c par vecteur et par période (24 arêtes x 20 périodes, sans sortie rapide aux grandes périodes) = environ 1,3e13 opérations par texte pour 247 088 permutations, soit plus d'une heure
avec 3 fils ; au-delà de la règle des 15 minutes, et une réduction de portée n'aurait eu qu'une valeur marginale.
Remarque sur l'attendu par hasard de C1 (somme des 26^-v) : c'est une moyenne ; les systèmes à v >= 6 sont groupés (beaucoup de permutations de la famille W5-C coïncident sur les positions utilisées aux grands L), donc 0 sur 20 mélanges
n'est pas improbable alors que l'attendu est 0,34 à 0,75 par texte.
Fri Dec 18 21:36:42     2026
