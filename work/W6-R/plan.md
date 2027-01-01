# W6-R : plan declare AVANT calcul (14/12/2026)

Hypothese : K4 = une transposition simple composee avec une CLE COURANTE lue dans les textes de la sculpture
(clairs K1-K3, chiffres K1-K3, tableau, morse), 97 lettres consecutives a partir d'un decalage quelconque.
Deja fait, non refait : cle courante sans transposition (E7, E13) ; avec 316 transpositions (E25/W4-E).
Portee nouvelle : la liste des 202 376 transpositions de W3-K / W4-K (generateur copie sans changement de
work/W4-K/stack2.cs : BuildTS(8, 48)). Cette liste contient deja chaque permutation ET son inverse (dedoublonnage
sur l'ensemble), donc "T et sens inverse" = les 202 376 entrees.

Textes (fichier textes.txt, fabrique par gen_textes.js depuis data/sources.txt, fautes d'origine conservees) :
 clairs  : pt:K1 (63 lettres, trop court), K2eng, K2cor, K3, K123eng, K123cor ;
 chiffres: ct:K1 (63, trop court), K2, K3, K123 ;
 tableau : tab:{rows,cols,diag,anti,boustro}_{full,body} (10 lectures) ;
 morse   : morse:E_0123456 (107). Les autres lectures du morse (76 a 81 lettres) sont trop courtes : non testees.
 Chaque texte dans les deux sens (direct et inverse). Fenetres de 97 lettres, tous decalages 0..L-97, dedoublonnees
 (sur le contenu). Les textes de moins de 97 lettres ne donnent aucune fenetre : declares non testes.
Formes : Vigenere (K=C-P), Beaufort (K=C+P), Variante (K=P-C) ; alphabet standard ou KRYPTOS (K lue comme index
 dans l'alphabet, C et P aussi) : 6 formes. Indexation de la cle : par la position du clair (couche avant la
 transposition) ou par celle du chiffre (apres) : 2 modes.
Convention de transposition (identique a stack2.cs) : le chiffre en position T[i] porte la lettre de clair i.
Critere : 24 lettres connues justes (EASTNORTHEAST positions 21-33, BERLINCLOCK 63-73, base 0). On compte aussi
 la distribution du nombre de lettres justes consecutives (a partir de la 1re lettre connue).

Essais prevus : 202 376 T x 12 (6 formes x 2 modes) x W fenetres distinctes (W calcule par le programme, environ
 2 x 10^4) = environ 5 x 10^10 ; le chiffre exact est ecrit par le programme dans temoin_log.txt / k4_log.txt.

Temoins : chiffreur ecrit a part en Node (temoins.js, qui ne partage aucun code avec le C#) ; au moins 5 chiffres
 plantes (clairs, chiffres, tableau, morse ; les deux indexations ; transpositions colonnes et rotation, directes
 et inverses, tirees de la liste). Le programme doit retrouver chacun a 24/24 AVANT le lancement sur K4.
Controle de hasard : meme programme sur 4 melanges aleatoires de K4 (memes cribs) : la distribution de K4 doit
 etre du meme ordre que celle des melanges et de l'attendu naif ; un ecart fort = bug.
Arret : si un candidat passe 24/24, le programme ecrit le dechiffrement des 97 lettres dans hit.txt, on s'arrete et
 on le signale en premiere ligne. Un passage n'est jamais presente comme une solution.
Calcul : 6 fils, priorite BelowNormal, pas de GPU. Points de reprise par blocs (checkpoint_<nom>.txt).
