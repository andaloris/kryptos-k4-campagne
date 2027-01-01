# W13-S plan (ecrit AVANT tout calcul sur K4)
Heure machine (commande date) : voir ligne "date" ci-dessous, ecrite par la commande au moment de la creation.

## Hypothese
d_i = k_1[i mod p_1] + ... + k_m[i mod p_m] (mod 26), cles toutes libres, meme tableau (std ou KRYPTOS) pour tous
les etages, lettre i du clair en face de la lettre i du chiffre, aucune transposition. Flux : d = c - p ou d = c + p
(indices dans l'alphabet) x 2 alphabets = 4 flux (Vigenere, Beaufort, Variante s'y ramenent).

## Portee
- m = 3 : tous les triplets 2 <= p1 < p2 < p3 <= 26 (2300). m = 4 : tous les quadruplets 2 <= p1 < ... < p4 <= 16 (1365).
- Jeu EQUIVALENT = une periode en divise une autre (se ramene a moins de cles) : compte, non teste.
- 27 jeux de mots connus de work/W6-F/jeux.json (0 = base ; 1-24 une lettre retiree ; 25-26 decalage du bloc 2).
- 201 textes : K4 + 200 melanges de work/W6-F/melanges.txt.

## Statistique
Une equation par lettre connue (coefficients 0/1, une inconnue par (cle, residu)). Gauss separe dans F_2 et F_13 ;
coherent mod 26 <=> coherent dans les deux (CRT). n = nombre de lettres connues du jeu ; rang2, rang13 ;
force = (n-rang2)*log10(2) + (n-rang13)*log10(13) = log10(1/proba de coherence par hasard).
Faux positifs attendus (jeu de base) = somme sur jeux testables x 4 flux de 10^-force.

## Lecture directe
Position fixee = sa ligne est dans l'espace engendre par les lignes connues, dans F_2 ET F_13. d_i donne par CRT,
clair = c - d ou d - c selon le flux. Fenetres de 4 lettres entierement fixees : si >= 30, scorees aux quadgrammes
(work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total)). Deux moyennes : toutes fenetres, et
HORS MOTS CONNUS (fenetres ne contenant AUCUNE des 24 positions connues, meme sur un jeu ou l'une est retiree) ;
la seconde est le critere ; elle n'est evaluee que si >= 10 telles fenetres. Jeux 25-26 : pas de lecture (indice de
cle ambigu). Meilleure lecture par texte = max sur systemes coherents (jeux 0-24).

## Criteres (fixes avant calcul)
- MORT pour un jeu de periodes de force >= 4 si K4 n'est coherent sur aucun flux (jeu de base). Jeux de force < 4 :
  NON TESTABLE ou FAIBLE (nombre de jeux coherents de K4, rang parmi 201).
- ALERTE : (a) jeu de force >= 4 coherent pour K4 sur le jeu de base ; (b) lecture directe hors mots connus
  > -5,2 ET superieure d'au moins 0,3 au meilleur des 200 melanges ; (c) jeux 1-26 : nombre de systemes coherents de
  force >= 4 de K4 superieur au maximum des melanges (alerte secondaire, rapportee telle quelle).
- Controles de regression : m=1, p 1-52 sur le jeu de base : aucune periode testable (>= 1 verification) coherente (E2) ;
  m=2, paires p1<p2<=52 : aucune paire a >= 3 verifications coherente (E39).
## Temoins (avant K4)
Chiffreur ecrit a part (encode.js, ne partage aucun code avec solve.js), 5 clairs de work/W4-G/clairs.txt, >= 8 temoins :
3 et 4 cles, les deux flux, les deux alphabets, un au bord de la portee (testable de force proche de 4), un avec une
lettre connue fausse (a retrouver sur le jeu "une lettre retiree"). Le solveur doit les declarer coherents a leurs
periodes et relire le clair la ou il est fixe. Si le solveur change apres, rejouer.
## Essais prevus
~ (jeux non equivalents) x 4 flux x 27 jeux x 201 textes, environ 5e7. Duree estimee : 5 a 15 minutes, un a trois fils, basse priorite.
Heure machine a l'ecriture : Fri Dec 18 17:21:33     2026
Fri Dec 18 17:26:54     2026
