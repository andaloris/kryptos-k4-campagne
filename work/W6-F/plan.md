# W6-F plan (declare AVANT tout calcul, 14/12/2026)

## Hypothese
Le vrai systeme de K4 est dans une famille deja "exclue" par un test EXACT (coherence sur les 24 lettres connues) et
il a echappe parce qu'UNE erreur se cache dans les donnees : (a) une des 24 lettres connues est fausse (lettre claire
ou lettre chiffree), ou (b) une lettre a ete omise (ou ajoutee) dans la gravure entre les deux blocs, ce qui decale
d'un cran l'indice de position du bloc 2.

## Les 27 jeux (positions 0-indexees : bloc 1 = 21..33, bloc 2 = 63..73)
- jeu 0 : base (24 couples). jeux 1-24 : base moins UN couple (E,A,S,T,N,O,R,T,H,E,A,S,T,B,E,R,L,I,N,C,L,O,C,K, dans l'ordre).
- jeu 25 : delta = -1 (bloc 2 recoit l'indice logique physique-1 : une lettre EN TROP dans la gravure, entre 34 et 62).
- jeu 26 : delta = +1 (indice physique+1 : une lettre OMISE dans la gravure).
- Les couples (clair, chiffre) ne changent pas dans 25/26 ; seul l'indice de CLE du bloc 2 change.
- Modeles dont la cle depend d'autres lettres (autoclef chiffre/clair) : la lettre manquante ou en trop a une place
  inconnue g ; on ENUMERE g (29 ou 30 valeurs) et on compte chaque (parametres, g) comme un essai ; le jeu "passe" si un g passe.
  Dans les jeux 1-24, pour l'autoclef sur le chiffre (M5) la lettre chiffree retiree devient aussi une inconnue libre
  (une lettre chiffree fausse contamine aussi l'equation k+L) ; pour les autres modeles le retrait du couple suffit.
- Hill 4x4 (dechiffrement, bloc chiffre entier en entree) : en plus, variante "chiffre faux" : toutes les equations du bloc de 4
  contenant la lettre chiffree k sont retirees (24 jeux supplementaires, notes Hill4c). Jeux 25/26 : les 4 lettres avant le bloc 2 sont
  prises avec la place de l'ecart g <= 59 (g de 60 a 62 non couvert, dit dans les limites).
- Les modeles sans dependance a la position absolue (fenetre de chiffres, W1-B H1) : jeux 25 et 26 NON APPLIQUES.

## Familles et portee (programmes reutilises, logique inchangee ; copies dans work/W6-F/ si l'entree des lettres connues doit changer)
F1 (priorite 1) W3-M mask.py : M1 masque+periodique p<=48, M2 deux passes, M3 progressive p 17-48 sans masque, M4 masque+progressive,
   M5 masque+autoclef chiffre (L<=96), M6 masque+autoclef clair. AJOUTS declares : M3x (progressive sans masque p=1..16 = portee E5),
   M5n, M6n (autoclefs sans masque, portee E5). Copie mask_f.py : seule la lecture des lettres connues et de l'indice change ;
   verification : jeu 0 sur K4 = sorties identiques a work/W3-M/mask.py (M1-M6).
   Statistique : systemes COHERENTS+injectifs+TESTABLES (FP<=1e-2, comme W3-M). Par jeu et au total ; "forts" = FP<=1e-4.
F2 E2 cle periodique simple p=1..52, 4 flux (std/KRYPTOS x C-P/C+P ; P-C equivalent a C-P) : e2_periodes_f.js adapte de work/W5-A/e2_periodes.js.
   Essai = (jeu, p, flux). Testable si contraintes>=1.
F3 Hill 2x2, 3x3 (W3-C hill.py importe, plain_known deja parametre, 40 systemes par jeu et par chiffre) ; Hill 4x4 (W3-H copie hill4_f.js, 9 632 systemes par jeu).
F4 Cles de chiffres : W1-B H1 (cle de chiffres non periodique, fenetre minimale ; un alphabet std/inverse/KRYPTOS/inverse, l'autre libre) :
   programme neuf fenetre.js (appariement exact), valide en retrouvant "12 (14 pour KA cote clair)" du brief sur la base. Gromark ACA base 10 y est une
   sous-classe (chiffres 0..9 = fenetre 10). Pas de jeux 25/26 (independant de la position).
   NON REJOUES d'avance (raisons) : W1-B H2 et H3 (code absent : work/W1-B n'existe pas) ; W3-P7 (6,6e14 couples par chiffre) ;
   W5-X Gromark de Bean a deux alphabets libres (recuit : 39 amorces x 24x300 000 iterations par chiffre, hors budget de 30 min pour 27 jeux x melanges).
   Quagmire non periodique a alphabets mot-cle : meme raison que W1-B H3.

## Hasard et temoins
- Melanges : permutations aleatoires (graine fixee) des 97 lettres de K4, recevant EXACTEMENT les memes 27 jeux (et les 24 jeux Hill4c).
  >= 30 melanges (F1 : 30 ; F2, F3, F4 : 200). Un resultat sur K4 ne compte que s'il depasse NETTEMENT les melanges ; on donne le rang de K4.
- Temoins ecrits a part en Node (temoins.js, chiffreur independant, d'apres les definitions de results/*.md) : pour chaque famille, un chiffre avec UNE lettre
  chiffree faussee parmi les 24, un avec UNE lettre supprimee entre 35 et 62 (1-indexe) ; au moins un avec lettre ajoutee si le modele s'y prete.
  Critere : le systeme plante est retrouve sous le BON jeu (retrait de la bonne lettre / bon decalage), et n'est PAS retrouve sous la base.
  Les temoins sont lances AVANT K4.
- Critere d'un vrai candidat : 23 ou 24 lettres connues justes ET le reste lisible en anglais. Une coherence n'est pas une solution.

## Machine
Python 3 (WSL, bibliotheque standard) pour F1 et Hill 2x2/3x3 ; Node pour le reste. Au plus 4 processus en parallele, priorite BelowNormal. Pas de GPU.
Sorties : fichiers dans work/W6-F/. Avancement : work/W6-F/avancement.txt.

## Essais attendus (par chiffre ; K4 + melanges)
F1 : environ 240 000 systemes (25 jeux x 5 608 + 2 jeux decales x ~4 072 + autoclefs x ~30 g). F2 : 27 x 52 x 4 = 5 616. F3 : 27 x 40 (Hill 2/3) ;
27 x 9 632 + 24 x 9 632 (Hill 4x4, 4x4c). F4 : 25 x 8 configurations.
