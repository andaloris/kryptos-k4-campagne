# W21-A plan, ecrit AVANT tout calcul sur K4 ou sur les melanges avec delta non nul : 2026-12-19 02:36:24 +0100 (heure machine, commande date)
Copies faites dans work/W21-A/ (rien modifie ailleurs) : lib15.js (md5 33c1e037...), lib17.js, run17.js, analyse17.js (W17-A) ; solveur18.cs (W18-B, md5 15167b47...), prep18.js, jeux.tsv, fenetres.txt (md5 a3885da4..., 17 430 fenetres), gr_flux.txt (221 082 flux) ;
jeux17B.tsv (jeux de W17-B, identique a celui de W18-B). Aucun calcul n'a encore tourne dans W21-A. Lus : consigne_W21-A.txt, K4_BRIEF.md (shared assumptions, E30, E53, E57, E58, E60), JOURNAL.md (vague 21), carte_v2.md D1 D2, plans de W17-A, W17-B, W18-B.

## Hypothese D1 (declaree au journal, vague 21)
Le texte grave (97 lettres) diffère du vrai chiffre par UNE lettre entre les mots connus (positions gravees 34 a 62, 0-indexees) : omise (delta=+1, vrai chiffre de 98 lettres, jeu 26 de work/W6-F/jeux.json)
ou en trop (delta=-1, 96 lettres, jeu 25). Les 24 couples (chiffre grave, clair) sont inchanges : EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73 du texte grave.
Definition exacte de delta : pour une lettre connue de position gravee pos, indice vrai idx = pos + delta si pos >= 63, idx = pos si pos <= 33 (convention de work/W13-S/lib.js cribs, deja appliquee par work/W15-V/lib15.js).
TOUT ce qui depend de la position se lit en idx, jamais en pos : rang de cle = idx mod p (p, p1, p2) ; lettre de fenetre R_w[idx] ; chiffre Gromark g[idx] (flux a 97 termes, idx <= 74) ; pas de la cle progressive floor(idx/q).
Les lettres chiffrees, elles, restent lues en pos (c[pos]). Les autocles (AC, AP) sont HORS portee. delta = 0 doit redonner les comptes d'origine.
Dedoublonnage des flux, inchange : Gromark = 221 082 flux distincts sur les 97 premiers termes (regle 1 puis 2, longueur d'amorce 2..5, amorce croissante, premier exemplaire garde ; gr_flux.txt) ;
fenetres = 17 430 fenetres de 97 lettres distinctes sur le contenu, dans l'ordre des lignes de work/W6-R/textes.txt. Les flux n'etant pas dedoublonnes par rapport a idx, chaque flux distinct est un systeme, comme dans les lots d'origine, pour K4 et les melanges.
Comptage des verifications v : equations utilisables (24 ici, aucune lettre retiree) moins nombre de rangs de cle touches (A3 et A4 : cycles du graphe biparti des deux cles, definition de lib15.js ; L2, L3 : equations - rangs de cle, solveur de W17-B/W18-B) ; ces nombres changent avec delta parce que idx change les rangs du bloc 2.
Un systeme est TESTABLE a v >= 6.

## Lots (K4 + les 20 melanges de work/W13-K/textes_nul.txt, jeux 25 et 26 ; jeu 0 seulement pour la regression)
L1 : E57 A3 (k1[idx mod p1] + k2[idx mod p2] + d*floor(idx/q), q = p1 ou p2, d 1-25, les 250 couples de periodes, 4 flux, signe fixe : couvert par d) et A4 (+ flux Gromark g[idx], sigma +-1, 221 082 flux, 4 flux ; lib17.js scanLot modifie).
L2 : E58 B6 (une cle libre de periode 1 a 20 + deux fenetres de la sculpture R_w[idx], paires parmi 17 430, signes ++, --, +-, 4 flux, rencontre au milieu ; moteur B6 de solveur18 etendu).
L3 : E60 G3 (cle libre p 1-20 + Gromark g[idx] + fenetre R_w[idx], 4 combinaisons de signes) et G4 (cle libre + deux Gromark, paires non ordonnees ++, --, et +- dans les deux sens) ; solveur18 etendu.
Seuls v >= 6 sont comptes en B6, G3, G4 (meet in the middle, comme en W17-B / W18-B) ; A3 et A4 comptes a tous les niveaux.
Systemes par texte et jeu : donnes par le tableau sans texte (amendement date ci-dessous) ; essais totaux = systemes x 21 textes x 2 jeux decales.
Nombre attendu par hasard par texte (somme N_v 26^-v pour v >= 6) : inscrit dans les tableaux sans texte (tab21_*.txt) ; reference jeu de base d'origine : B6 0,62 ; G3 15,7 ; G4 99,4 ; A3, A4 : voir tableau (amendement).

## Criteres (recopies du journal et de la consigne)
- TESTABLE : 6 verifications ou plus. MORT pour un lot si K4 n'a aucun systeme coherent testable, ou pas plus que les melanges a chaque niveau la ou le hasard en attend (B6, G3, G4).
- ALERTE si K4 a un systeme coherent a 8 verifications ou plus la ou aucun des 20 melanges n'en a a ce niveau ou au-dessus ; ou si une lecture directe hors mots connus (au moins 30 fenetres de 4 lettres ;
  work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total) ; anglais vers -4,2, hasard vers -8,3) depasse -5,2 ET le meilleur melange de 0,3. Un ex aequo compte pour le melange.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : arret de tout, dit en premiere ligne. Jamais un clair devine presente comme une solution.
Lecture directe d'un systeme decale : clair relu aux positions fixees ; positions gravees 34-62 non lues ('?') ; position x >= 63 lue avec idx = x + delta (omise si idx >= 97).

## Seconde partie D2 : cle a retroaction (programme neuf retro21.js, quelques secondes)
kappa_i = A(C_i) - A(P_i) (C-P) ou A(C_i) + A(P_i) (C+P), A = std ou KRYPTOS : 4 flux. Positions connues 21-33, 63-73 ; transition = (i-1, i) tous deux connus : 12 + 10 = 22.
R1 : kappa_i = a*kappa_(i-1) + b*x_(i-L) + e, L 1-96, x = A(C) (defini si i >= L) ou A(P) (defini si i-L est une position connue), a,b,e dans 0..25 mod 26 ; b = 0 compte une seule fois (par flux, a, e : sans L ni x).
R2 : kappa_i = a*kappa_(i-1) + b*kappa_(i-2) + e, 20 transitions ((i-2, i-1, i) connus). R3 : kappa_i = a*kappa_(i-L) + e, L de 2 a 12 et de 30 a 52 (i et i-L connus).
Coherent = toutes les transitions utilisables sont justes. TESTABLE = transitions - 3 >= 6 (R1, R2) ; transitions - 2 >= 6 (R3). Rendu par modele et par texte : nombre de reglages coherents par nombre de transitions utilisables.
MORT si K4 n'a aucun reglage coherent testable ; ALERTE si K4 en a un la ou aucun melange. Regression : R1, a = 0, b = 1 ou 25 (e libre aussi) = autocle simple (E5 : rien pour K4), a verifier contre une enumeration naive ecrite a part.
Temoins : 3 par modele (a, b non nuls, L = 96 et L = 52 pour R1 ; R3 L = 52 aussi), plantes par un chiffreur separe (chiffreur_retro21.js).
Les melanges servent de reference (21 textes, K4 + M01-M20, memes cles connues aux memes positions). Jeu de base seulement pour la seconde partie.

## Methode et ordre (obligatoire)
1. Ce plan. 2. Code : lib21.js, run21.js (A3, A4), solveur21.cs (B6, G3, G4 ; jeux a 4 colonnes dont delta), chiffreur21.js (temoins D1, ecrit a part, n'importe aucun solveur), retro21.js + chiffreur_retro21.js. 3. Tableau sans texte (jeux 0, 25, 26).
4. Regression delta = 0 contre les comptes d'origine : A3 et A4 contre work/W17-A/res/k4_A3_comptes.tsv et k4_A4_comptes.tsv (jeu de base) ; B6 contre work/W17-B/k4_B6_cnt.tsv (jeu 0) ; G3 et G4 contre work/W18-B/k4_G3_cnt.tsv et k4_G4_cnt.tsv.
5. Temoins D1 plantes, au moins 3 par lot, delta = +1 et -1, bords g = 34, g = 62, periode 20, amorce Gromark de 5 chiffres, AVANT K4 decale. 6. Passes K4 + 20 melanges, jeux 25 et 26, L1, L2, L3, puis seconde partie.
7. Rejeu des temoins avec le programme final. 8. Fiche.
Calcul : 3 fils au plus, priorite basse, pas de carte graphique, lots de 15 minutes au plus ; les flux de A4 coutent 19 s par texte et par jeu (mesure W17-A) : trois jeux (0, 25, 26) en trois processus d'un fil.

## Amendements
(aucun)

### Amendement du 2026-12-19 02:48:59 +0100 (avant tout passage de K4 ou des melanges sur les jeux 25 et 26)
Fait depuis le plan, SANS passage de K4 ni des melanges sur un jeu decale : lib21.js (A3 : floor(idx/q) ; A4 : g[idx] ; lecture directe a idx ; delta = 0 inchange), run21.js, solveur21.cs (jeux.tsv a 4 colonnes ; ix = pos + delta pour pos >= 63 ; rang de cle, fenetre, Gromark et lecture lisent ix ;
chemins corriges vers work/W21-A/ ; solveur21.exe md5 7cbf19e19f602eecc4f95d2dfa73fbde ; un premier executable lisait encore les fichiers de W18-B : regression rejouee avec l'executable final), prep21.js (jeux.tsv, lignes 0-24 identiques a W18-B).
Tableaux sans texte : tab21_A3_A4_tableau.txt (tableau21.js), tab21_B6_tableau.txt, tab21_G3_tableau.txt, tab21_G4_tableau.txt (solveur21 tableau). Systemes par texte et jeu (v >= 6) : A3 11 000 / 11 400 / 12 600 (jeux 0 / 25 / 26) ; A4 9,73e7 / 1,008e8 / 1,114e8 ;
B6, G3, G4 : 4,86e10, 1,233e12, 7,820e12 pour les trois jeux (meme nombre de systemes, repartition des v differente). Attendu hasard par texte (v >= 6) : A3 4,9e-6 / 8,5e-6 / 1,4e-5 ; A4 0,043 / 0,075 / 0,127 ; B6 0,62 / 0,33 / 8,2 ;
G3 15,7 / 8,3 / 208 ; G4 99 / 53 / 1 318. Le jeu 26 attend beaucoup plus de systemes coherents a v = 6 (un couple de periodes y a 6 verifications) : le verdict se lit contre les melanges, a chaque niveau.
Regression delta = 0 (jeu 0, K4 + 20 melanges) : A3 contre work/W17-A/res/k4_A3_comptes.tsv (33 lignes, IDENTIQUE) ; A4 contre work/W17-A/res/k4_A4_comptes.tsv (99 lignes, IDENTIQUE, 233 462 592 systemes testes par texte) ;
B6 contre work/W17-B/k4_B6_cnt.tsv (et W18-B/k4_regA_B6_cnt.tsv), G3 contre work/W18-B/k4_G3_cnt.tsv, G4 contre work/W18-B/k4_G4_cnt.tsv (essais et comptes, IDENTIQUE, res/reg_solveur_log.txt).
Temoins D1 plantes par chiffreur21.js (code separe ; un premier jeu de temoins A4 avait un defaut de verification : le flux du temoin n'avait que 96 termes a delta = -1 ; corrige dans le chiffreur, chiffres identiques) :
A3 5/5, A4 5/5, B6 5/5, G3 5/5, G4 5/5 retrouves (delta +1 et -1, g = 34, 62, intermediaires, periode 20 et 1, amorces de 5 chiffres). Rejeu avec les programmes finaux avant la fiche.
Decisions de calcul : A4 = deux processus d'un fil (jeux 25 et 26 ; 20 s par texte et par jeu mesure) ; B6, G3, G4 = un fil, enchaines ; 3 fils au plus au total. Aucun changement de portee ni de critere.
Definition du comptage dans les sorties : comptes = nombre de systemes coherents par niveau de verifications v ; lecture directe : fenetres de 4 lettres fixees contenant au moins une position hors des 24 connues (>= 30).

### Amendement du 2026-12-19 03:02:45 +0100 (apres les passes ; definitions exactes pour le recomptage de la session principale)
Chronologie (heure machine) : plan 02:36 ; regression delta = 0 A3 02:36, A4 02:37-02:44, B6 G3 G4 (executable final) 02:45-02:47 ; temoins D1 finals 02:48 ; premieres passes K4 + melanges decalees 02:49 (A3 02:49, B6 02:49, G3 02:54, G4 02:58, A4 jeux 25 et 26 vers 02:57) ;
seconde partie : temoins 02:43, passe finale K4 + melanges 02:59. Incident : un essai de duree de retro21.js comptes sur K4 + melanges a tourne (7 s) AVANT les temoins de la seconde partie ; sa sortie a ete supprimee sans etre lue. Temoins et regression D2 ensuite, avant la passe finale.
Definitions exactes : (1) idx = pos + delta si pos >= 63, = pos si pos <= 33 ; les chiffres c[pos] et les lettres claires restent a pos. (2) Rang de cle d'une equation = idx mod p (p, p1, p2). (3) A3 : s = d * floor(idx / q), q = p1 ou p2 (un seul si p1 = p2), d 1-25, signe fixe +1, 4 flux (alphabet x C-P ou C+P) ;
A4 : s = sigma * g[idx], g = flux Gromark de gr_flux.txt (221 082 flux, dedoublonnes sur les 97 premiers termes dans l'ordre regle 1 puis 2, longueur d'amorce 2 a 5, amorce croissante, premier garde), sigma = +-1. (4) B6 : s = sg1 * A[R_w1[idx]] + sg2 * A[R_w2[idx]], fenetres de fenetres.txt (17 430, ordre des lignes de work/W6-R/textes.txt,
dedoublonnees sur le contenu), couples non ordonnes de fenetres distinctes pour ++ et --, ordonnes pour +- ; G3 : s = sg1 * g[idx] + sg2 * A[R_w[idx]], 4 combinaisons de signes ; G4 : s = sg1 * g1[idx] + sg2 * g2[idx], paires non ordonnees pour ++ et --, ordonnees pour +-. Cle libre de periode p 1-20, 4 flux.
(5) Verifications v : A3, A4 = nombre de cycles du graphe biparti (noeuds = rangs de k1 et k2, aretes = les 24 equations) ; B6, G3, G4 = 24 - nombre de rangs de cle distincts touches ; testable v >= 6 ; un systeme coherent compte une fois par (flux, parametres) ; B6, G3, G4 ne comptent que v >= 6.
(6) Lecture directe : positions gravees 34-62 non lues (delta != 0) ; x >= 63 lu a idx = x + delta, omis si idx >= 97 ; score = moyenne quadgrammes sur les fenetres de 4 lettres fixees contenant au moins une position hors des 24 connues, >= 30 fenetres.
(7) Seconde partie : kappa_i = A(C_i) + sg*A(P_i), 4 flux ; R1 : transitions i, i-1 connus (22), x_(i-L) defini (A(C) : i >= L ; A(P) : i-L position connue) ; b = 0 : modele R1b0, une fois par (flux, a, e) ; R2 : 20 transitions ; R3 : i et i-L connus, L 2-12 et 30-52.
Fichiers de comptes : res/k4_A3_comptes.tsv (jeux 25 et 26), res/k4_A4_j25_comptes.tsv, res/k4_A4_j26_comptes.tsv, res/k4_B6_cnt.tsv, res/k4_G3_cnt.tsv, res/k4_G4_cnt.tsv (jeux 25 et 26), res/k4_retro_comptes.tsv ; TSV « texte, verifications, systemes coherents » : res/tsv21_<lot>_j<jeu>.tsv ;
systemes testables de K4 : res/k4_testables21_<lot>_j<jeu>.tsv ; depouillement : analyse21.txt ; regression : res/reg_*_comptes.tsv, res/reg_*_cnt.tsv, res/reg_solveur_log.txt, res/k4_retro_reg.tsv et k4_retro_naive.tsv ; temoins : temoins21_*_final_out.txt, res/temF_*_verif.txt, temoins_retro21_final_out.txt.
