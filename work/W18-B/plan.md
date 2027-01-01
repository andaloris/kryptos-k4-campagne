# W18-B plan, ecrit AVANT tout calcul sur K4 ou sur les melanges : 2026-12-18 20:58:53 +0100 (heure machine, commande date)
Aucun code de W18-B n'existe encore a cet instant. Lus : K4_BRIEF.md, results/W17-B.md, work/W17-B/plan.md, solveur.cs, verif_principale.js, chiffreur.js, analyse.js, prep.js, test_mitm.js,
work/W17-A/lib17.js et verif_principale.js (definition des flux Gromark), work/W9-C/ext.js. Copies dans ce dossier (donnees, pas de calcul) : jeux.tsv, fenetres.txt (md5 identiques a W17-B).
Rien n'a encore tourne dans W18-B.

## Hypothese (declaree au journal par la session principale)
Trois etages alignes (lettre i en face de lettre i) : UNE cle periodique libre + DEUX flux enumeres dont au moins un flux Gromark (GR).
  d_i = k[i mod p] + s1_i + s2_i (mod 26), i = position 0-based (lettres connues aux positions 21-33 et 63-73, jeux.tsv), p = 1..20,
  d_i = A[c_i] - A[p_i] ("c-p") ou A[c_i] + A[p_i] ("c+p"), A = alphabet std ou KRYPTOS, meme tableau pour les trois etages : 4 flux. Reste de la classe A1-f de work/W13-C/carte.md apres E58.
Systeme coherent = d_i - s1_i - s2_i constant sur chaque rang de cle ; v (verifications) = equations utilisables - rangs de cle touches.

## Definition exacte des flux (valeurs = rangs dans l'alphabet A du tableau, signe sg = +1 ou -1)
- AC(L,sg) : s_i = sg*A[c_{i-L}] (c = chiffre complet), L = 1..96, equation utilisable seulement si i >= L.
- AP(L,sg) : s_i = sg*A[p_{i-L}] (clair), L = 1..96, utilisable seulement si p_i ET p_{i-L} sont connus (lettres du jeu).
- RK(w,sg) : s_i = sg*A[R_w[i]], R_w = une des 17 430 fenetres distinctes de 97 lettres de work/W6-R/textes.txt (fenetres.txt) ; lettres lues dans l'alphabet du tableau.
- GR(g,sg) : s_i = sg*g[i], g[i] chiffre 0..9 (independant de l'alphabet). Amorces de 2 a 5 chiffres, deux regles : regle 1 : k[n] = k[n-L]+k[n-L+1] mod 10 ; regle 2 : k[n] = k[n-1]+k[n-L] mod 10 (L = longueur de l'amorce),
  222 200 flux engendres, 221 082 distincts sur 97 termes (fusion dans l'ordre : regle 1 puis 2, L 2..5, amorce croissante ; premier exemplaire garde). Fichier gr_flux.txt ecrit par prep18.js.
  Plusieurs flux peuvent coincider sur les seules 24 positions connues : chaque flux distinct est compte comme un systeme (meme traitement pour K4 et melanges).

## Lots (chacun = tous les systemes ci-dessous, pour chaque texte, jeu de base obligatoire)
G1 {AC,GR} : L 1-96, sg1 2, flux GR 221 082, sg2 2, 4 flux (a,f), p 1-20. Brute force exact, tous v >= 1.   Essais/texte : 96x2x221082x2x4x20 = 3,4e9.
G2 {AP,GR} : meme, AP(L) utilisable seulement si deux lettres connues (L parmi les ecarts entre positions connues). Brute force exact, tous v >= 1.
G3 {GR,RK} : 221 082 x 17 430 paires, 4 signes (tous les 4 : (+,+),(+,-),(-,+),(-,-)), 4 flux, p 1-20 : rencontre au milieu (table de hachage sur les differences des fenetres RK aux paires de positions consecutives d'un meme rang
             de cle, min(v,8) premieres paires, cles 64 bits ; recherche avec chaque flux GR et chaque signe ; verification complete). Seulement les p a v >= 6 (seuil de testabilite) ; AUCUNE restriction de portee.
G4 {GR,GR} : paires NON ORDONNEES de flux distincts, signes ++ et --, et +- dans les deux sens ((w1+,w2-) et (w2+,w1-) = deux systemes) ; 4 flux ; p 1-20 ; meme rencontre au milieu (table sur GR) ; v >= 6 ; sans restriction de portee.
Jeux de lettres : base (jeu 0) pour tous les lots ; les 24 jeux "une lettre retiree" seulement pour les lots dont la passe de base dure moins d'une minute (decision d'apres la mesure, en amendement).
Pour G3 et G4 la rencontre au milieu ne traite que v >= 6 : les comptes a v < 6 n'existent pas (non testables, hors verdict) ; G1 et G2 sont comptes a tous les v mais seuls v >= 6 comptent pour le verdict.

## Textes
K4 puis M01-M20 de work/W13-K/textes_nul.txt (21 textes).

## Criteres (fixes au journal avant calcul, recopies tels quels)
- Test de coherence exacte. Un systeme est TESTABLE s'il a 6 verifications ou plus.
- MORT pour un lot si K4 n'a aucun systeme coherent testable sur le jeu de base ; si le hasard en attend a certains niveaux (G3, G4), MORT si K4 n'en a pas plus que les melanges a chaque niveau.
- ALERTE si K4 a un systeme coherent a 8 verifications ou plus dans un lot ou aucun des 20 melanges n'en a a ce niveau ou au-dessus ; ou si une lecture directe hors mots connus (au moins 30 fenetres de 4 lettres dont une au moins n'est pas une lettre connue) depasse -5,2 ET le meilleur melange de 0,3.
- Un ex aequo avec un melange compte comme "un melange fait autant".
- Pour chaque lot : nombre attendu par hasard ; le verdict se lit contre les melanges, pas dans l'absolu.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : alors arret de tout, dit en premiere ligne du rapport. Jamais un clair devine presente comme une solution. Un negatif propre est un resultat.
Lecture directe : pour tout systeme coherent a v >= 6, clair fixe la ou le rang de cle et les flux sont connus (AP : recursif depuis les lettres connues), note = moyenne des quadgrammes (work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total)) sur les fenetres de 4 lettres fixees contenant au moins une position hors des 24 connues (>= 30 fenetres) ; variante stricte (aucune position connue) rapportee.

## Methode et ordre
1. Ce plan. 2. Code : prep18.js (flux GR, verifie contre 221 082 / 222 200 et contre les fenetres), solveur18.cs (copie etendue du solveur de W17-B), chiffreur18.js (ecrit a part, ne lit ni solveur18 ni gr_flux.txt : regenere les flux Gromark avec son propre code),
   test_mitm18.js (enumeration naive ecrite a part). 3. Tableau SANS texte (systemes par niveau v, attendu hasard sum 26^-v, plus petit v a partir duquel le lot attend moins de 0,1 systeme coherent par texte). 4. Validation rencontre au milieu / brute contre naif sur sous-ensembles.
5. Temoins plantes (>= 3 par lot dont >= 2 testables, au bord de la portee : grande periode, grand decalage), "retrouve" = systeme coherent ET clair relu exact sur les lettres fixees. 6. Regression. 7. Passe K4 + 20 melanges. 8. Rejeu des temoins avec le programme final. 9. Fiche.

## Regression, chiffres attendus (ecrits avant calcul)
(a) lot B6 de W17-B rejoue avec le moteur de rencontre au milieu de solveur18 (RK,RK) : memes comptes que work/W17-B/k4_B6_cnt.tsv, jeu de base : K4 0 systeme coherent ; en tout 5 sur les 20 melanges, tous a v=7 (M09 : 2, M12 : 1, M17 : 1, M20 : 1) ; tous les autres 0.
(b) GR seul + cle periodique, p 1-24, jeu de base (une des six paires de E34) : K4 aucun systeme coherent a v >= 6.
(c) {GR,GR} avec p = 1 (E38) : K4 0 systeme coherent (v = 23).

## Calcul
3 fils au plus, priorite basse, pas de carte graphique. Tout lot au-dela de 15 minutes : reduction de portee par amendement date, d'apres une mesure sur les melanges seulement.
Sorties : <prefixe>_cnt.tsv (par texte et jeu : id, jeu, lot, essais, comptes v=1..24), <prefixe>_hits.tsv (coherents a v >= 6 avec lecture directe), avancement_<nom>.txt (<fait> <total> <libelle>).

## Amendements
(aucun)

### Amendement du 2026-12-18 21:07:03 +0100 (avant tout passage sur K4 ou sur les melanges)
Ce qui a tourne depuis le plan, SANS K4 ni melanges : prep18.js (221 082 flux distincts sur 222 200 engendres ; fenetres.txt = 17 430 fenetres recalculees identiques), solveur18.cs compile (solveur18.exe md5 9b533fc2364d37fc13fb9542c52a8bd2),
tableau sans texte (tab_*_tableau.txt jeu de base ; tabAll_*_tableau.txt jeux 0-24), test_mitm18.js (enumeration naive ecrite a part, flux Gromark regeneres : G1 NG=150, G2 NG=400, G3 NG=400 x NW=500, G4 NG=250 ;
8 textes chacun, comptes par v et listes de systemes a v>=6 identiques au solveur, 0 ecart), chiffreur18.js (md5 8c2de19726760ccb15ef1d64ce46a4fa) -> temoins18.json et temoins sur chiffres plantes (G1 3 testables sur 3 retrouves, G2 2/2, G3 4/4, G4 4/4, R3 2/2 ; non testables : TG1_4, TG2_1, TG2_4, TR3_3).
Le programme n'a pas ete modifie apres ces essais. Les passes K4 + melanges utilisent ce solveur18.exe (toute modification ulterieure sera datee ici).
Durees mesurees sur les temoins (4 textes, 3 fils) : G1 32 s, G2 9 s, G3 14 s, G4 12 s. Decision provisoire : tous les lots en base sans restriction de portee ; les jeux a une lettre retiree seront decides d'apres la duree mesuree de la passe de base (regle : moins d'une minute).
Tableau sans texte (jeu de base, par texte, v>=6) : voir tab_G*_tableau.txt ; nombre attendu par hasard : G1 0,60 (v0 = 7), G2 0,28 (v0 = 7), G3 15,7 (v0 = 9 ; 15,4 a v=7), G4 99,4 (v0 = 10 ; 97 a v=7) ; B6 0,62 ; R3 6,7e-4.
Les attendus a v=7 de G3 et G4 viennent des seuls p=17 et 18 (v = 7). Les flux Gromark etant des chiffres 0-9, l'attendu 26^-v est approximatif : le verdict se lit contre les melanges.
Regression : (a) B6 par le moteur generique de solveur18 ; (b) R3 p 1-24 ; (c) G4 avec pmax = 1.

### Amendement du 2026-12-18 21:12:53 +0100 (apres la passe de base, avant les jeux retires)
Durees mesurees de la passe de base K4 + 20 melanges (3 fils) : G1 146 s, G2 52 s, G3 62 s, G4 65 s ; regressions B6 4 s, R3 2 s, G4 pmax 1 : 2 s. Regle "moins d'une minute" : seul G2 y satisfait.
Jeux a une lettre retiree : G2 seulement. 24 jeux x 52 s = 21 min depasse 15 min : portee reduite, d'apres la duree mesuree, aux jeux 1 a 12 (premiers couples, EAST NORTH...). G1, G3, G4 : jeux retires NON faits.
Regressions : (a) 21 textes identiques a work/W17-B/k4_B6_cnt.tsv (comparer_regA.js : essais et comptes), K4 0, 5 sur les melanges ; (b) R3 K4 0 ; (c) G4 pmax 1 K4 0. Le programme n'a pas change.
