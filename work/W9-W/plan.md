# W9-W plan (ecrit AVANT tout calcul sur K4)
Heure lue a l'horloge de la machine (Get-Date) au moment de l'ecriture : voir la ligne "HEURE" en bas (ajoutee a l'ecriture).

## Cadre commun
Positions 0-indexees, clair connu : [21..33] EASTNORTHEAST, [63..73] BERLINCLOCK (24 lettres). 27 jeux de `../W6-F/jeux.json`
(base, 24 retraits, bloc 2 decale de -1/+1). Hasard : `../W6-F/melanges.txt` ligne 1 = K4, lignes 2-21 = 20 melanges officiels ; je mesure
aussi les 180 suivants (200 en tout) pour les familles peu couteuses. Les delta +-1 n'ont d'effet que sur W2 (parite des paires) et W3
(place dans le bloc) ; sur W1 et W4 l'etat est libre ou deduit du texte : seuls 25 jeux sont distincts.
Alerte : 24/24 justes ET clair fixe a 97 lettres avec quadgramme moyen > -4,8, ou clair partiel lisible. Aucun systeme coherent a 24/24 attendu.
"Testable" : log10(1/FP) >= 4, FP = nombre attendu de systemes coherents sur un chiffre uniforme (analytique, sommes sur tous les systemes essayes).
Si FP est plus grand mais qu'aucun systeme coherent n'apparait sur K4 a 24/24, le negatif reste un negatif (tout vrai systeme serait coherent) ;
je note alors la valeur de FP, qui ne sert qu'a juger un eventuel positif.

## W1 Wheatstone (programme w1.cs / w1.exe)
Definition : anneau clair de 27 cases (blanc = 0, O[j] = j+1), anneau chiffre de 26 (I). pas_i = (o(p_i)-o(p_{i-1})) mod 27, 0 -> 27 ; s_i = s_{i-1}+pas mod 26 ;
c_i = I[s_i]. Etat initial de chaque bloc libre. Variantes (9) : {normal sans passage par le blanc, normal avec passage (T->N, N->C : pas = 27-o(prev)+o(cur)),
roles inverses (anneau clair 26 = O, anneau chiffre 27 avec blanc)} x {I libre (partition : meme s <=> meme lettre, decalage relatif des blocs libre),
I standard, I KRYPTOS}. Anneaux O : 654 267 alphabets mots-cles + standard + KRYPTOS, 4 formes chacun (tel quel, lecture inverse, permutation inverse, les deux),
dedoublonnes (~2,6 M). Lettre doublee (27 pas ou 0) : sans effet sur les 24 connus (aucune lettre doublee dans les deux blocs) ; je le note, je ne le balaie pas.
Controle a la main : O standard, I libre : N, O (positions 25, 26) -> pas 1 -> deux s distincts alors que le chiffre est Q, Q : contradiction (le programme doit
donner 0 coherent pour O standard, ce que je verifie).
Essais : environ 2,6 M anneaux x 9 variantes = 2,4e7 systemes par texte, x (26 ou 27) decalages relatifs pour I libre, x 21 textes (K4 + 20 melanges officiels ; 201 si le temps le permet).
Jeu avec une lettre retiree : la lettre CHIFFREE est retiree du test, le clair reste dans la chaine des aiguilles (une lettre claire fausse n'est pas couverte : limite declaree).
FP attendu (I libre) : somme analytique (26)_q/26^24 sur les systemes (q = classes de s) -> sortie _fp.txt ; estime a l'avance entre 1e-3 et 1e-1 (non testable au sens >= 4 pour I libre,
testable pour I fixe : ~ N x 26^-22 ~ 1e-24).
Temoins : tw1a (normal, O=BERLIN, I libre aleatoire), tw1b (passage par le blanc, O=EGYPT), tw1c (roles inverses, O=WORLD, blanc sur une case non visitee par les connus),
tw1d (I = KRYPTOS fixe, O = KRYPTOS) + versions tw1?e avec une lettre chiffree connue fausse. Il faut les retrouver (base pour les justes, jeu "une lettre retiree" pour les erreurs).

## W2 Slidefair (w2.js)
c = T^-1_k(b), d = T_k(a), si c == a : c = a+1, d = b+1 ; T(k,x) = x+k (Vig), x-k (Var), k-x (Beau), rangs std ou KRYPTOS. Paires (i,i+1), debut pair ou impair.
Test exact : une paire entierement connue est concordante si un k reproduit (c,d) (invariant c+d = a+b en Vig). 11 paires entierement connues par parite. Pas de periode avant coherence.
Essais : 2 alphabets x 3 formes x 2 parites x 27 jeux = 324 par texte, 201 textes. FP (base) ~ 26^-11 par systeme (~1e-15 au total).
Temoins : tw2a/b/c + versions erreur.

## W3 Portax (w3.js)
Definition ACA lue sur la page CryptoCrack (cryptocrack, site Google "cipher-types/substitution/portax") dont l'exemple (cle PORTAX, "Everyone is entitled to be stupid, but some abuse the privilege")
donne MPJWPT XQYIWD WANGJL NENOID WWMKCN PEGYCO IAVIXG QOLANK JIKW. La page ACA officielle (cryptogram.org/resource-area/cipher-types/) ne donne que le titre
"PORTAX (period times 16-24 lines deep, 8-12 lines paired)" avec un PDF que je ne telecharge pas : la definition ACA n'a donc pas ete lue dans sa source officielle.
Definition retenue (deduite de la description et AJUSTEE sur l'exemple) : blocs de 2p lettres (2 rangees de p), paire verticale (a dessus, b dessous), cle de la colonne = lettre K,
glissement s = floor(rang(K)/2) ; table 4 rangees (R1 A-M fixe, R2 N-Z, R3 ACE..Y, R4 BDF..Z glissantes) ; a dans R1/R2, b dans R3/R4, coins opposes du rectangle ;
meme colonne -> les deux autres lettres de la colonne (haut, bas). Validation (valid_portax.js) : 48 lettres sur 52 identiques ; les 4 dernieres (rangee incomplete "lege") ne suivent
aucune regle publiee que je connaisse (completion inconnue) et n'interviennent pas dans K4 (blocs complets seulement).
Verdict de portee : le chiffreur est valide sur les blocs complets de l'exemple publie (par un site tiers, pas la page ACA) ; la definition ACA de reference n'est pas lue directement. Je lance W3 avec cette reserve.
Test exact : par colonne de cle (t mod p), intersection non vide des glissements (13) admis par les paires entierement connues. p = 1..12, std/KRYPTOS (rangs), 27 jeux. FP par systeme = 13^colonnes x 676^-paires.
Essais : 2 x 12 x 27 = 648 par texte. Temoins tw3a/b/c + erreur.

## W4 Cle interrompue (w4.js)
Mot-cle de longueur L = 1..16. Indice repart a 0 juste apres (after) ou sur (on) chaque occurrence de X (26) dans le CHIFFRE (indice deduit partout) ou le CLAIR (indices de depart des 2 blocs inconnus,
L^2 combinaisons). Flux : rang std/KRYPTOS de chaque cote (4) x Vig/Beau/Var (3) = 12. Test exact : meme indice => meme lettre de cle ; jeux : base + 24 retraits.
Essais : cote chiffre 26x2x16x12 = 9 984, cote clair 26x2x1496x12 = 933 504, soit 943 488 systemes bruts par texte (distincts par partition : moins). 201 textes.
FP analytique par (cote, L) : somme 26^-(24 - classes) ; les grands L (>= 11-12 cote clair) seront non testables.
Temoins tw4a/b/c + erreur.

## Limites annoncees
Calculs W1 : 2 fils, BelowNormal. Aucun calcul > 30 min d'un seul tenant (W1 est decoupe par paquets, relancable avec pas). Charge mesuree avant tout calcul > 1 min.
HEURE : 16/12/2026 23:56:22
Reprise 17/12 12:2x : temoins W1 passes le 17/12 00:13 (tous retrouves, voir resultats.md) ; portee W1 inchangee (654 267 alphabets, 2,6 M anneaux, ~15 s pour 8 textes : pas de reduction necessaire). Boucle sans fin de mktemoins : tirage par rejet du temoin 'roles inverses' (la marche de 97 pas visite toujours les 27 cases, le blanc est toujours touche) ; remplace par une construction deterministe, aucune boucle non bornee.
