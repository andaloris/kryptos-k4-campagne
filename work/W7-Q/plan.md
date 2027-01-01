# W7-Q plan (declare AVANT tout calcul, 14/12/2026)

## Hypothese
Le vrai systeme de K4 est dans une famille de W1-B (H2 Gromark generalisee, H3 Quagmire III/IV non periodique) que le test
EXACT (24/24) a declaree morte, et il a echappe a cause d'UNE erreur dans les lettres connues (lettre connue fausse, ou
lettre omise/ajoutee entre 35 et 63). Le code de W1-B a disparu : je le recris d'apres results/W1-B.md et work/W3-P7/plan.md.

## Jeux (ceux de W6-F, lus dans work/W6-F/jeux.json, positions 0-indexees : bloc 1 = 21..33, bloc 2 = 63..73)
0 base ; 1-24 base moins un couple ; 25 : indice de cle du bloc 2 = position-1 ; 26 : indice = position+1.
Les couples (clair, chiffre) ne changent pas dans 25/26, seul l'indice de CLE du bloc 2 change.
H3 ne depend pas de la position (clef non periodique libre dans une fenetre) : jeux 25 et 26 NON APPLIQUES a H3 (25 jeux).

## H2 : Gromark generalisee (portee de W1-B, lecture explicite)
- Cle de chiffres k_n en base b = 2..26. Regle R1 : k_n = k_{n-L} + k_{n-L+1} mod b ; regle R2 : k_n = k_{n-1} + k_{n-L} mod b.
- Amorce = les L premiers chiffres (positions 0..L-1), TOUTES les amorces, L >= 2, b^L <= 4e6 (par couple (b,L)).
  Total mesure (compte.js) : 37 088 597 amorces par regle, 74 177 194 flux (b,L,regle,amorce) ; R1 et R2 coincident pour L=2 (compte deux fois).
  (L'enumeration de toutes les amorces couvre tout decalage de depart : les deux fenetres sont inversibles.)
- Clair : un des 4 alphabets (standard, inverse, KRYPTOS, KRYPTOS inverse), indice x = rang de la lettre claire.
- Chiffre : lettre chiffree = AC[(x + k_n) mod 26], AC permutation QUELCONQUE. Test = coherence d'une bijection partielle
  indice -> lettre chiffree (meme indice => meme lettre ; meme lettre => meme indice). Le signe de k et Beaufort/variante se
  ramenent a cette forme (AC libre, alphabet clair inverse) ; une constante ajoutee a k est absorbee par AC.
- Indice de cle d'un couple = sa position (+ delta pour le bloc 2 dans les jeux 25/26).
- Essais nominaux : 74 177 194 flux x 4 alphabets x 27 jeux = 8,0e9 (jeu de retrait traite par candidats exacts, voir h2.cs).
- Seuil : un flux/alphabet/jeu est CONSISTANT si les 23 ou 24 couples du jeu sont compatibles. Une consistance n'est pas un candidat :
  candidat = 23/24 lettres connues justes ET les 73 autres lisibles (quadgrammes > -5,2, work/W2-P4/quadgrams.txt), AC completee
  par recuit des lettres chiffrees non contraintes.
- Taux de faux positifs : non connu d'avance ; mesure par melanges (memes 27 jeux).

## H3 : Quagmire III/IV a alphabets de mots-cles, cle non periodique en fenetre courte
- Liste de mots : work/W3-P7/alphabets.txt (29 064 alphabets mot-cle distincts, mots >= 3 lettres de 8 livres PG du domaine public +
  mots de la sculpture ; contient l'alphabet standard, KRYPTOS, PALIMPSEST, ABSCISSA). La liste de 232 000 mots de W1-B
  n'est PAS sur disque : portee REDUITE a ce dictionnaire (29 064 alphabets). Rien n'est telecharge.
- Lecture LARGE du point ambigu de W1-B (« 232k alphabets x 50 mots de la sculpture ») : alphabet clair AP ET alphabet chiffre AC
  parcourent TOUS les deux la liste complete, chacun a l'endroit ou a l'envers (couvre Quagmire I-IV, Vigenere et Beaufort ;
  AP=AC = Quagmire III). Symetrie exacte : inverser les deux alphabets nie les decalages, donc AP a l'endroit seulement :
  29 064 x 58 128 = 1,69e9 couples (AP, AC, sens) par chiffre.
  Sous-ensemble ETROIT (lecture stricte de W1-B) : un des deux alphabets est un mot de la sculpture (liste EXTRAS de work/W3-P7/words.py,
  46 mots) : compte separement.
- Decalage d'un couple = rang_AC(lettre chiffree) - rang_AP(lettre claire) mod 26 (24 decalages).
- Seuils de W1-B : (W) les decalages tiennent dans une fenetre de <= 10 valeurs consecutives (cyclique) ; (D) <= 7 valeurs distinctes.
- Jeu j passe si les 23 (ou 24) decalages du jeu satisfont W ou D. Essais nominaux : 1,69e9 x 25 jeux x 2 seuils = 8,4e10.
- Pas de lecture du clair : la cle hors des 24 positions est libre, donc aucune consistance ici ne fixe les 73 autres lettres :
  une touche est une COHERENCE, pas un candidat ; on la compare aux melanges.

## Temoins (chiffreur ecrit a part : temoins.js ; solveurs h2.cs et h3.cs) -- lances AVANT K4
Clair de W6-F (97 lettres, 24 connues en place). Chaque temoin avec erreur ; verification par verif_temoins.js :
vrai jeu retrouve ET jeu de base non retrouve (la verification regarde la configuration plantee, pas les autres touches).
- H2 : 7 temoins (b,L,regle,alphabet) : faux x4, omise x2, ajoutee x1 ; la lettre chiffree fausse est prise parmi les lettres
  deja utilisees (conflit garanti en base).
- H3 : 5 temoins (fenetre x3, distinct x2) : faux x3, omise x1, ajoutee x1. Pour omise/ajoutee le test est independant de la
  position : le temoin doit etre retrouve en BASE aussi (c'est la justification de ne pas appliquer 25/26 a H3).
Si un temoin echoue : correction avant K4.

## Ordre des calculs
1 temoins -> 2 K4 sur les jeux (H2 puis H3) -> 3 melanges de work/W6-F/melanges.txt (lignes 2..) : 3 si K4 donne 0 coherent,
sinon jusqu'a 20. Coincidences DISTINCTES (modele + parametres, fusionnees entre jeux ; H2 : (b,L,regle,amorce,alphabet) ; H3 : (AP,AC,sens)).

## Charge
6 threads au plus, priorite BelowNormal, pas de GPU, chaque run < 15 min (melanges H3 par lots). Avancement : work/W7-Q/avancement.txt.
