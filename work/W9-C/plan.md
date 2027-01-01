# W9-C : plan declare AVANT tout calcul sur K4 (16/12/2026, horloge machine 22:43 ; temoins en cours, aucun calcul K4)

## Hypothese
K4 = deux etages de substitution alignes (lettre i en face de la lettre i), lot A2 de la carte W7-C : 9 modeles dont un etage est un flux
EXTERNE connu a un parametre pres, GR (Gromark par amorce) ou RK (cle courante lue sur la sculpture, par fenetre), sur le meme tableau que l'autre etage
(17 cases). Chance a priori : 0,1 % pour l'ensemble. Code : moteur de W9-A copie (sym.js, modifie : etage externe `EXT`), chiffreur enc9c.js,
nouveau solveur w9c_lin.js (precalcul du flux et du chiffre separes), w9c_gg.js (rencontre au milieu pour {GR,GR}).

## Cadre commun
- Chiffres : K4 + 20 premiers melanges de work/W6-F/melanges.txt. 27 jeux de lettres connues (base, une lettre retiree x24, bloc 2 decale +-1) :
  base et retrait exacts (une erreur toleree), decalage +-1 de l'indice de cle du bloc 2 sans erreur. Indice de cle t(j) = j (j<63), j+delta (j>=63).
- Flux. GR : amorces de 2 a 5 chiffres, DEUX regles (R1 k_n = k_{n-L}+k_{n-L+1}, R2 k_n = k_{n-1}+k_{n-L}), mod 10 : 222 200 flux, 221 082 distincts
  (les flux identiques sont fusionnes : une seule coincidence). RK : les 17 430 fenetres de 97 lettres des textes de work/W6-R/textes.txt (comme W8-A).
- Alphabets : GR : (clair, chiffre) dans {std, KRYPTOS}^2, 4 combinaisons ; RK : (clair, chiffre, cle) dans {std, KRYPTOS}^3, 8 combinaisons. Toute
  l'arithmetique se fait sur les indices de ces alphabets (convention W9-A) ; valeur du flux GR = le chiffre 0-9, de RK = rang de la lettre dans son alphabet.
- Signes : etage libre + flux externe : C = S*x + (cle libre) + E*g, S, E = +-1, 4 variantes (elles couvrent Vig/Beau/Var x deux ordres). Etage libre = autocle
  AP : deux ordres x 3 formes x 3 formes. Systemes dont l'espace nul (apres fusion des structures equivalentes) est identique : une seule coincidence.
- Test exact : espace nul a gauche du systeme (24 equations) sur Z2 x Z13 ; f = Y.b ; coherence exacte, une lettre connue fausse tolere par cand.
  lfp = log10(1/FP) = m2*log10 2 + m13*log10 13 (m = equations - rang). **Testable** : lfp >= 4 sur le jeu considere (convention W7-C/W8-A/W9-A) ;
  seuil CORRIGE du nombre de flux et d'alphabets essayes : lfp >= 4 + log10(flux x alphabets) = 9,95 (GR), 9,14 (RK), donne aussi (colonne "fort").
  Les structures sous le seuil sont echantillonnees (1/736 des flux GR, 1/58 des fenetres RK) pour mesurer leur taux de coherence ; elles ne sont pas des exclusions.
- Hasard : memes tests sur les 20 melanges. Rang de K4 sur 21. Famille NON TESTABLE si la plupart des melanges sont coherents.
- Clair fixe : le systeme coherent fixe les 97 lettres -> note en quadgrammes (work/W2-P4/quadgrams.txt). **ALERTE** : 24 lettres connues justes (jeu de base) ET
  clair fixe ET quadgramme moyen > -5,2 (une lettre retiree : meme note, signale a 23). Arret, rien soumis.
- Temoins (avant K4, par un chiffreur a part, enc9c.js ; flux Gromark et lecture des textes reecrits dans mk_temoins9c.js) : par modele un temoin juste, un temoin
  a lettre claire connue fausse, un temoin decale (+-1). 27 temoins. Un modele n'est declare mort que si ses temoins sont retrouves.

## Les 9 modeles : equation, parametres, inconnues, essais
Notation : x = clair, g_t = flux au rang t(j), kappa = cle de l'etage libre. 24 contraintes (lettres connues). Essais = parametres x flux x alphabets x 27 jeux, par chiffre.
| # | modele | equation | parametres balayes | inconnues | structures uniques (testables) | essais (par chiffre) |
|---|---|---|---|---|---|---|
| B1 | {G,GR} | C = S x + c[t mod p] + d floor(t/p) + E g_t | p 1-24, d libre ; 4 signes ; 221 082 amorces ; 4 alphabets | p+1 | 96 (96) | 2,3e9 |
| B2 | {G,RK} | idem, g = fenetre RK | p 1-24 ; 4 signes ; 17 430 fenetres ; 8 alphabets | p+1 | 96 (96) | 3,6e8 |
| B3 | {AP,GR} | AP puis GR : y = s0 x + e0 x_{j-L}, C = s1 y + e1 g ; ou GR puis AP | L 1-96 ; 18 formes x 2 ordres ; amorces ; 4 alphabets | L (amorce AP, 1 par chaine) | 1026 (616) | 4,1e10 |
| B4 | {AP,RK} | idem avec RK | L 1-96 ; 18 formes ; 17 430 fenetres ; 8 alphabets | L | 1026 (616) | 6,5e9 |
| B5 | {GR,GR} | C = S x + a g1 + b g2 | couples d'amorces (221 082^2), 3 types (somme, difference, somme opposee) x S ; 4 alphabets | 0 | exact : 24 contraintes | 2,1e13 systemes |
| B6 | {GR,W} | C = S x + w[idx_j mod Lw] + E g_t | 528 decoupages W6-G (1 ou 2 mots, debut s 0-21, Lw 1-12) ; 4 signes | Lw | 480 (480) | 5,0e10 |
| B7 | {GR,GRID} | C = S x + A[(t+o) mod w] + B[floor((t+o)/w)] + E g_t | w 2-48, o 0..w-1 ; 4 signes | w + lignes | 1088 (1040) | 1,1e11 |
| B8 | {RK,W} | idem B6 avec RK | idem ; 17 430 fenetres ; 8 alphabets | Lw | 480 (480) | 8,0e9 |
| B9 | {RK,GRID} | idem B7 avec RK | idem | w + lignes | 1088 (1040) | 1,8e10 |
Total : environ 2,1e13 systemes B5 et 1,3e11 pour les autres, par chiffre ; 21 chiffres. {G,*} : les periodes multiples contiennent les periodes plus courtes
(G(p) englobe G(q), q divise p) : les coincidences d'une meme famille sont donc correlees ; je le signale sans corriger.
B5 : (S, type) = (2, 3) ; paires non ordonnees pour somme et somme opposee, ordonnees pour la difference ; table de hachage sur 12 positions, une erreur
tolerable par la moitie restante ; un couple coherent fixe le clair entier. Criteres B5 : probabilite de faux positifs par couple (10/26)^24 = 5e-11 si les
flux etaient aleatoires, mais ils sont structures (recurrences) : c'est le niveau des melanges qui fait foi.

## Portee non couverte (declaree d'avance)
Amorces de plus de 5 chiffres ; bases autres que 10 ; autres regles de recurrence ; textes de cle autres que ceux de W6-R ; periodes > 24 ; largeurs > 48 ;
decoupages en mots autres que ceux de W6-G ; retards d'autocle > 96 sans objet. Les structures sous lfp 4 ne sont pas des exclusions.
Cases de la carte non traitees ici : celles qui n'ont pas de flux externe (lot A1, W9-A) et {RK,RK}, {GR,RK} (W8-A), {RK,AC}, {GR,AC} (W8-A), {RK,N}, {GR,N} (W8-A).

## Criteres
HIT = alerte ci-dessus. CURIOSITE : K4 au rang 1 sur 21 pour le compte de coincidences testables d'un modele, avec sa probabilite corrigee par les 9 modeles.
Sinon : MORT dans la portee (temoins retrouves, K4 dans le bruit des melanges, structures testables), PEU DISCRIMINANT (les melanges ont autant de coincidences
que K4 avec une lettre retiree), NON TESTABLE (presque tous les melanges coherents, ou lfp < 4).
