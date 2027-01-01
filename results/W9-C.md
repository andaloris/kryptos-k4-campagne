# W9-C : lot A2 de la carte W7-C, 9 modeles a un etage externe (GR, RK)

**Hypothese** : K4 = deux etages alignes dont un flux externe connu a un parametre pres (Gromark par amorce, cle courante de la sculpture par fenetre) : {G,GR} {G,RK} {AP,GR} {AP,RK} {GR,GR} {GR,W} {GR,GRID} {RK,W} {RK,GRID} (17 cases). A priori 0,1 %.

**Portee exacte** : GR = amorces de 2 a 5 chiffres, deux regles (221 082 flux distincts) ; RK = 17 430 fenetres ; p 1-24, retards AP 1-96, decoupages W6-G, grilles w 2-48 ; alphabets std/KRYPTOS (4 ou 8 combinaisons) ; 4 signes, deux ordres pour AP ; 27 jeux (une erreur tolerable). Test exact sur Z2 x Z13 ; {GR,GR} par rencontre au milieu. Plan : work/W9-C/plan.md.

**Essais** : par chiffre 2,3e9 ; 3,6e8 ; 4,1e10 ; 6,5e9 ; 2,1e13 couples ; 5,0e10 ; 1,1e11 ; 8,0e9 ; 1,8e10 ; 21 chiffres.

**Temoins** : 27/27 retrouves (juste, lettre fausse, decalage, pour chaque modele).

**Meilleur contre le hasard** : {GR,GR}, {GR,W}, {RK,W} : 0 coincidence pour K4 comme pour les 20 melanges. Autres : a lfp >= 4, K4 a des centaines a des dizaines de milliers de coincidences, les melanges autant (rang K4 de 2 a 21) ; au seuil corrige du nombre de flux (lfp >= 9,1-9,95) : 0 partout. Aucun clair fixe au-dessus de -7,2 (anglais -4,2). Aucune alerte.

**Verdict** : MORT dans la portee : {GR,GR}, {GR,W}, {RK,W} ; {G,GR}, {G,RK} (84 et 88 structures sur 96, au seuil fort) ; {AP,GR}, {AP,RK} (406 et 476 structures sur 616) ; {GR,GRID}, {RK,GRID} (680 et 784 sur 1040). Reste : PEU DISCRIMINANT ou NON TESTABLE (94 % des structures AP sous le seuil coherentes sur K4 comme sur les melanges). Aucun HIT.

**Suites (speculatives)** : 1. {RK,RK} et {GR,RK} avec des textes hors sculpture (Carter) ou des amorces de 6 chiffres. 2. Restreindre G, AP, GRID a des parametres a priori plausibles pour retrouver du pouvoir de test.
