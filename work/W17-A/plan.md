# W17-A plan, ecrit AVANT tout calcul sur K4 ou sur les melanges : 2026-12-18 20:13:20 +0100 (heure machine, commande date ; sources lues a partir de 20:12)
Copies du noyau W15-V dans work/W17-A/ (rien modifie dans work/W15-V/) : lib15.js md5 33c1e037fe9121aba1e2eea2a0c77616 (identique a W15-V), noyau_test.js, tableau.js.
Ce qui a deja tourne dans W17-A : rien. Source : W15-V (E53, MORT pour les 55 couples testables avec cle courante de la sculpture), W13-C carte A1-e.

## Hypothese (declaree par la session principale)
Trois etages alignes, lettre i en face de lettre i, meme tableau : deux cles periodiques LIBRES plus un flux enumere s.
  d_i = k1[i mod p1] + k2[i mod p2] + s_i (mod 26), pour chaque lettre connue i (positions 0-indexees de jeux.json : 21-33, 63-73)
  d_i = idx(c_i) + sg*idx(p_i), sg = -1 (c-p) ou +1 (c+p) ; idx = rang dans l'alphabet du tableau, standard ou KRYPTOS : 4 flux (comme E39, E53).
  k1, k2 inconnues. Les trois formes Vigenere/Beaufort/Variant sont couvertes par les 4 flux et le signe du flux.

## Flux s (un lot chacun)
A1 autocle par le chiffre : s_i = sigma*idx(c_{i-L}), sigma = +1 ou -1, L = 1..96. Equations : lettres connues i >= L seulement (i < L : amorce inconnue).
A2 autocle par le clair : s_i = sigma*idx(p_{i-L}), sigma = +-1, L = 1..96. Equation seulement si la lettre i ET la lettre i-L sont connues (dans le jeu
   de lettres considere) ; les autres lettres apportent une inconnue libre, aucune verification. Le nombre de decalages L qui gardent >= 6 verifications
   (couple de periodes quelconque) est rapporte dans le tableau sans texte.
A3 cle progressive. Definition (W7-C enc.js, etage V avec glissement d : kval = key[t mod p] + d*floor(t/p) ; W3-M M3/M4 : C = s*P + k[i mod p] + d*floor(i/p),
   d 1..25 enumere, d = 0 = cle periodique pure) : s_i = d*floor(i/q), d = 1..25, avec q = p1 OU q = p2 (le glissement est attache a la periode de l'une des
   deux cles libres : la cle progressive EST l'une des deux cles k1 ou k2 avec son glissement ; pas de troisieme periode). Signe de d couvert par d et 26-d.
   Toutes les 24 lettres sont des equations. Non couvert : G de periode q distincte de p1, p2 (ce serait trois cles libres, W13-S sans glissement).
A4 Gromark (etage GR de W7-C / W9-C) : s_i = sigma*g_i, g = flux Gromark base 10, amorce de 2 a 5 chiffres, deux regles (R1 : k_n = k_{n-L}+k_{n-L+1} ;
   R2 : k_n = k_{n-1}+k_{n-L}, mod 10, L = longueur de l'amorce), flux identiques sur 97 termes fusionnes, g_i (0..9) ajoute comme rang. SEULEMENT si le calcul
   tient en 15 minutes ; sinon « non fait » avec le cout mesure (decision par amendement).

## Portee
- Couples (p1, p2) : les 250 de W15-V (2 <= p1 <= p2 <= 26, ppcm > 24). La consigne dit « aucune ne divise l'autre » mais renvoie aux 250 de W15-V, qui comptent
  5 couples ou p1 divise p2 ((5,25), (25,25), (2,26), (13,26), (26,26) : equivalents a UNE cle de periode 25 ou 26 plus le flux). Je garde les 250 et signale les 5 (aucun testable
  sans flux). Les couples a ppcm <= 24 (une seule cle de periode <= 24 + flux) relevent des tests a une cle (E34 : periodique + autocle chiffre/clair, progressive).
- Jeux de lettres connues : base (24 lettres) obligatoire ; puis les 24 jeux « une lettre retiree » de work/W6-F/jeux.json (sets 1-24, champ remove) si le calcul reste court ;
  jeux 25-26 (decalage) ignores. Une lettre retiree n'est ni equation ni source de clair (A2).
- Textes : work/W13-K/textes_nul.txt (K4 puis M01 a M20, 21 textes de 97 lettres).
- Tableaux : standard et KRYPTOS ; 4 flux ; sigma = +-1 (A1, A2, A4) ; d 1..25 (A3).
- Nombre d'essais : par lot, (couples a >= 1 verification) x (parametres) x 4 flux x 2 signes (sauf A3) x 21 textes x 25 jeux ; chiffres exacts dans tableau_sans_texte.txt
  et dans les sorties de calcul (amendement date si la portee change).

## Methode
Noyau de W15-V : coherence exacte par cycles du graphe biparti (noeud = rang de cle, arete = equation) ; verifications = nombre de cycles = n_equations - rang.
Le second membre est b_j = d_j - s_j (s calcule pour le lot). Systeme TESTABLE : >= 6 verifications. Pour A1/A2 le sous-ensemble d'equations depend de L : le graphe est recalcule par (jeu, ensemble d'equations, couple).
Temoins : chiffreur separe (chiffreur17.js, n'importe pas lib15.js ni le solveur), >= 3 temoins par lot dont >= 2 testables, parametres au bord de la portee ; « retrouve » = coherent ET clair relu exact
aux lettres fixees. Regression s = 0 : doit redonner W15-V a R = 0 (K4, jeu de base : coherent seulement (9,19) et (12,15), KRYPTOS c+p, 1 verification).
Lecture directe : pour un systeme coherent, clair relu aux positions fixees (cle connue aux deux rangs et flux defini en x), notee aux quadgrammes work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total).

## Criteres (recopies tels quels de la consigne de la session principale)
- Test de coherence exacte. Un systeme est TESTABLE s'il a 6 verifications ou plus (equations utilisables moins rang).
- MORT pour un lot si K4 n'a aucun systeme coherent testable sur le jeu de base.
- ALERTE si K4 a un systeme coherent a 8 verifications ou plus dans un lot ou aucun des 20 melanges n'en a ; ou si une lecture directe hors mots connus (au moins 30 fenetres de 4 lettres dont une au moins n'est pas une lettre connue ; quadgrammes work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total)) depasse -5,2 ET le meilleur melange de 0,3.
- Un ex aequo avec un melange compte comme « un melange fait autant ».
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : dans ce cas arreter tout et le dire en premiere ligne du rapport. Ne jamais presenter un clair devine comme une solution.
Verdict d'un lot : MORT / FAIBLE (K4 sans systeme testable... ou non testable : jugement sur le rang des comptes) / ALERTE.

## Amendements
(aucun)

### Amendement du 2026-12-18 20:20:12 (avant le passage K4 ; apres tableau sans texte, temoins, regression)
Deja fait avant ce passage : tableau sans texte (tableau_sans_texte.txt : A1 1 367 cellules (couple, L) a >= 6 verifications = 10 936 systemes, A2 116 cellules = 928 systemes,
A3 55 couples = 11 000 systemes, A4 55 couples x 221 082 flux x 8 = 9,7e7 systemes ; histogramme identique a W15-V), temoins plantes 16 (12 testables sur 12 retrouves, temoins17_out.txt),
regression s = 0 (regression17_out.txt : IDENTIQUE a W15-V/E39, y compris 10/200 et 6/200 melanges). Seul A2 : 5 decalages L (1 a 5) gardent >= 6 verifications ; A1 : L 1 a 29.
Decisions de portee pour le passage K4 : A1, A2, A3 sur le jeu de base ET les 24 jeux « une lettre retiree » (25 jeux, 21 textes). A4 : jeu de base seulement (cout mesure
sur un temoin : 19 s par texte et par jeu, soit environ 7 min pour 21 textes sur un fil ; les 24 jeux retires coutent 25 fois plus : NON FAIT). Verifications ajoutees : le calcul
compte les systemes coherents par niveau de verifications (tous niveaux >= 1) et lit directement (quadgrammes) tout systeme coherent a >= 4 verifications.
Note d'interpretation : dans A3 le parametre d n'est pas toujours determine (le test ne distingue que d modulo un diviseur quand les cycles ne contiennent que des multiples de 13) ;
chaque d compte comme un systeme, pour K4 comme pour les melanges.

### Amendement du 2026-12-18 20:29:23 (apres le passage K4)
Passages K4 + 20 melanges termines : A1, A2, A3 sur 25 jeux (lancement 20:20, quelques secondes chacun), A4 jeu de base (20:20-20:28, un fil). Ordre respecte : plan, tableau sans texte,
temoins, regression, puis passe K4 (aucun calcul sur K4 ou melanges avant 20:20, hormis la regression s = 0 qui lit K4 et les melanges par construction). Temoins rejoues avec lib17.js final
(md5 d5d69913eb679312400409057b069ddd, lib15.js inchange) : identiques, 12 testables sur 12. Aucun changement de portee ni de critere. Depouillement : analyse17.js -> analyse17.txt ; attendu17.txt.
