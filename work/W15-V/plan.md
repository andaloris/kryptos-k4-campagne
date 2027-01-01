# W15-V plan, ecrit AVANT tout calcul sur K4 ou sur les melanges : 2026-12-18 19:23:51 +0100 (heure machine, commande date)
md5 de lib15.js au moment du plan : 33c1e037fe9121aba1e2eea2a0c77616

## Hypothese
Trois etages ALIGNES additionnes : d[i] = k1[i mod p1] + k2[i mod p2] + s*R[i] (mod 26), k1 et k2 cles periodiques LIBRES, R = l'une des 17 430
fenetres de 97 lettres de W6-R (textes de la sculpture, lues comme cle courante), s = +1 ou -1, d = c-p ou c+p, tout dans le meme alphabet
(std ou KRYPTOS) : 4 flux x 2 signes = 8 variantes par fenetre. Pas de transposition. Position i = indice de cle ET indice de R.

## Portee exacte
- Couples de periodes 2 <= p1 <= p2 <= 26 : 325. ppcm <= 24 : 75 couples, NON traites (la somme k1+k2 est une cle unique de periode <= 24 ;
  E34 couvre "periodic key (p 1-24) + running key from the sculpture", std et KRYPTOS, toutes formes, 27 jeux, K4 contre 20 melanges : l'affirmation
  de la consigne est EXACTE d'apres le brief). ppcm > 24 : 250 couples, dont 5 ou p1 divise p2 (p2 = 25 ou 26 : equivalents a UNE cle de periode 25
  ou 26 plus R ; E34 s'arrete a 24, donc ils sont bien nouveaux) ; aucun de ces 5 n'est testable.
- Table sans texte : tableau_couples.tsv, tableau_resume.txt. Resultat : 55 couples TESTABLES (>= 6 verifications au jeu de base), 195 NON TESTABLES
  (0 a 5 verifications ; 118 en ont 0). Verifications = 24 - rang = nombre de cycles du graphe ; recoupe avec l'elimination de Gauss mod 2 et mod 13
  de W13-S/lib.js : 0 desaccord sur 325 couples x 27 jeux.
- 27 jeux de lettres connues de work/W6-F/jeux.json : base (21-33 EASTNORTHEAST, 63-73 BERLINCLOCK, base 0), 24 jeux a une lettre retiree,
  2 jeux ou le bloc 2 est decale de -1 ou +1. Convention du decalage : pour pos >= 63 l'indice de cle ET l'indice dans R valent pos + delta
  (ils se decalent ensemble ; le chiffre reste lu a pos).
- Textes : K4 + 20 melanges = lignes 1 a 21 de work/W6-F/melanges.txt (ligne 1 verifiee = K4). Interpretation de "les 20 premiers" : 20 melanges.
- Fenetres : 17 430 retrouvees exactement (W6-R/textes.txt, fenetres de 97 lettres distinctes sur le contenu, les 21 textes de >= 97 lettres, dans les deux sens).

## Nombre d'essais
Par texte et par jeu : 17 430 fenetres x 8 variantes x (couples a >= 1 verification) ; au plus 17 430 x 8 x 250 = 3,49e7. Sur 21 textes et 27 jeux : au plus
1,98e10 systemes (les cellules a 0 verification ne sont pas lancees). Esperance de systemes coherents par hasard et par texte et par couple a c
verifications : 139 440 x 26^-c (6 verif. : 4,5e-4 ; 5 : 1,2e-2 ; 1 : 5 363).

## Methode et validations deja faites (aucune ne touche K4 ni les melanges)
1. Noyau (coherence par cycles du graphe biparti, matrice totalement unimodulaire) valide contre enumeration naive : noyau_test.js, 610 cas
   (couples (2,3) (3,3) (2,4) (3,4) (4,5) (2,7), avec et sans R, s=+-1, seconds membres aleatoires, plantes, plantes bruites) : 0 desaccord (noyau_test_out.txt).
   Une premiere version du test avait 38 desaccords, tous dus a une erreur du TEST (cas a 0 verification mal traites), corrigee avant ; le noyau n'a pas ete modifie.
2. Table des couples (tableau.js) : voir ci-dessus.
3. Temoins plantes : temoins.js (chiffreur separe, n'importe pas lib15.js), 12 temoins, clairs de W4-G/clairs.txt, fenetres de 12 textes differents,
   8 variantes couvertes, 11 couples testables (6 a 11 verifications) et 1 non testable (3,26) : temoins_out.txt : 11 sur 11 testables retrouves
   (bonne fenetre, bonne variante, lecture directe sans erreur aux positions fixees) ; le non testable (0 verification) est coherent d'office. A rejouer
   avec le programme final.
4. Mesure de duree : run_temoins.js (12 couples, 17 430 fenetres, 1 texte chacun) : 0,17 s. Estimation du passage K4 : quelques minutes.
5. Reste a faire APRES ce plan : regression R nul (regression.js), puis run_k4.js, puis analyse.js, puis rejeu des temoins.

## Regression obligatoire (R nul, K4, jeu de base) : elle ne donne que des chiffres deja connus
E39 (W9-E, paires.js, jeu de base, 200 melanges) : pour meme tableau (STD/KRY, difference/somme) et 2 <= p1 <= p2 <= 26, K4 est coherent dans les cases
(9,19) KRY somme et (12,15) KRY somme, a 1 verification (melanges coherents 10 et 6 sur 200), aucune case a 2 verifications ou plus ; les paires declarees
(7,19) (7,20) (7,21) (14,19) (19,20) (19,21) ont 3, 5, 11 ... verifications, K4 incoherent, 0 melange. regression.js compare couple par couple (verifications,
K4 coherent ou non, nombre de melanges coherents) et doit etre IDENTIQUE.

## Criteres fixes d'avance
- TESTABLE : couple a >= 6 verifications (au jeu considere). MORT : couple testable ou K4 n'a aucune fenetre coherente (reporte au jeu de base, et sur les 27 jeux).
- Si K4 a des systemes coherents : nombre de verifications, nombre attendu par hasard (fenetres x variantes x 26^-verifs, somme sur les couples), comptes des
  melanges (min, moyenne, max), rang de K4 sur 21 ; puis lecture directe.
- ALERTE : systeme coherent a >= 8 verifications pour K4 sans equivalent chez les melanges (aucun melange coherent au meme niveau), OU lecture directe HORS mots
  connus (fenetres de 4 lettres fixees contenant au moins une lettre hors des 24 positions connues, au moins 30 fenetres ; quadgrammes de W2-P4/quadgrams.txt,
  log10(compte/total), plancher log10(0,01/total)) > -5,2 ET >= 0,3 au-dessus du meilleur melange. Variante stricte rapportee en plus (aucune lettre connue dans la fenetre).
  Anglais vers -4,2, hasard vers -8,3. Une alerte est rapportee telle quelle, jamais comme une solution.
- NON TESTABLES (< 6 verifications) : seulement le rang de K4 contre les melanges (comptes de systemes coherents par niveau de verifications).
- Arret immediat si un candidat passe 24/24 ET un clair lisible en anglais.

## Amendements
(aucun)

### Amendement du 2026-12-18 19:25:10 +0100 (apres le passage K4)
Ce qui avait tourne sur K4 depuis le plan : regression.js (identique a E39), run_k4.js (63 s en tout, 3 285 cellules jeu x couple a >= 1 verification, 9,6e9
systemes), analyse.js, verif_croisee.js (recompte independant par Gauss de W13-S, 404 cellules couple x texte, 0 desaccord). lib15.js inchange (meme md5).
Temoins rejoues avec le programme final : identiques (11 sur 11 testables). Aucun changement de portee ni de critere.
