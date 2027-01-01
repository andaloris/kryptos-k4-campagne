# W9-W : resultats detailles (17/12/2026 12:28, horloge machine)
Passes K4 : W1 12:19:12-12:22:38 (2 fils, BelowNormal, 262 paquets, k4_w1_avancement.txt) ; W2 et W3 12:22:55 (< 1 s) ; W4 12:23:07-~12:28 (1 fil). Plan : plan.md (ecrit le 16/12 23:56, complete le 17/12).
Aucune alerte. Aucun systeme coherent a 24/24 sur K4, dans aucune famille ; aucun avec une lettre retiree non plus.

## Temoins (code de chiffrement = enc.js, separe des solveurs ; mktemoins.js, graine fixe)
- W1 (tem_w1_*) : tw1a normal/I libre, tw1b passage par le blanc, tw1c roles inverses, tw1d I=KRYPTOS : les 4 anneaux plantes retrouves a 24/24 (BERLIN, EGYPT, WORLD, KRYPTOS ; x et I coherents). Versions a une lettre chiffree fausse (tw1be, tw1ce, tw1de) retrouvees sur le jeu "lettre retiree" du bon rang. tw1ae : l'alteration reste coherente (lettre isolee), pas informatif.
- W2 : tw2a/b/c retrouves en base ; tw2ae/be/ce retrouves sur le retrait de la paire touchee.
- W3 : tw3a/b/c retrouves ; tw3be, tw3ce retrouves sur le retrait (jeux 16 et 6). tw3ae : la lettre alteree n'est dans aucune paire entierement connue (p=6) : non informatif.
- W4 : tw4a (cote chiffre, L=7 et 14), tw4b (cote clair, L=5), tw4c (cote chiffre, L=6) retrouves ; erreurs retrouvees sur le retrait de rang 9, 16, 6.
- Temoin W1 "roles inverses" : une marche de 97 pas visite toujours les 27 cases ; le blanc est place sur une case non visitee par les 24 connus, et les lettres tombant sur le blanc ailleurs sont remplacees par Q. Cela montre aussi que ce systeme est a priori presque impossible pour un chiffre de 97 lettres sans blanc.
- Cause du blocage de mktemoins.js le 16/12 : tirage par rejet de ce temoin (aucun tirage ne pouvait aboutir). Remplace par une construction deterministe.

## W1 Wheatstone : 2 616 894 anneaux distincts (654 267 alphabets + std + KRYPTOS, 4 formes) x 9 variantes ~ 2,4e7 systemes par texte, 201 textes
K4 : 0 coherent en base et 0 avec une lettre chiffree retiree, dans les 9 variantes. 200 melanges : 0 (sauf 2 retraits sur un melange en roles inverses I libre). Resume : resultats_w1_comptes.txt.
FP analytique (full, 24/24) : I libre normal 5,4e-5 (log10 = 4,3), avec passage 5,5e-5 (4,3), roles inverses 2,0e-4 (3,7) ; une erreur tolerée 1,5e-2 / 1,5e-2 / 4,9e-2 (non testable au sens >= 4 pour un positif) ; I fixe 1,9e-25 (testable). Le negatif est exact : tout vrai systeme serait coherent.
Limites : lettre doublee sans effet sur les connus ; une lettre CLAIRE fausse n'est pas couverte ; I libre testable seulement en coherence (partition), les 97 lettres ne sont pas fixees ; O ne vient que de la liste de mots-cles (pas de permutation quelconque).
## W2 Slidefair : 324 systemes par texte (2 alph x 3 formes x 2 parites x 27 jeux)
K4 : au plus 1 paire concordante sur 11 (melanges : moyenne du max 1,4, max 4 ; K4 rang 194/201) ; 0 coherent base/retrait/delta ; melanges 0. FP ~ 26^-11 par systeme (~5e-15 au total) : testable. DEAD (la periode n'a meme pas ete abordee).
## W3 Portax : 648 systemes par texte (p 1..12, 2 alphabets, 27 jeux)
Validation du chiffreur sur l'exemple publie du site CryptoCrack : 48/52 lettres, les 52 lettres de blocs complets sont identiques ; les 4 dernieres (rangee incomplete "lege") non reproduites. La page ACA officielle ne donne que le titre (definition en PDF non telecharge). Reserve declaree.
K4 : 0 coherent base et retrait pour p 1..12 ; p=7 et 12 : aucune paire entierement connue (vacuite) ; p=11 : 1 seule paire (FP 4e-2, NON TESTABLE) ; p=1..6, 8..10 : FP base entre 1e-30 et 3e-7 (testable). Detail : resultats_w3.txt.
## W4 Cle interrompue par une lettre : 943 488 systemes bruts par texte, 189,6 M en tout (201 textes)
K4 : 0 coherent (base et retrait) pour chaque (cote, L), L 1-16, cotes chiffre et clair ; melanges 0. FP0 par (cote, L) de 3e-32 a 9e-8 : testable partout, y compris L=16. Detail : resultats_w4.txt.
Deja exclu avant : interruption par MOT (E31), non refaite.
## Ecarts
- W4 : pas de compteur d'avancement (5 min, un seul processus node) ; charge 91 % au lancement (seuil 88) ; W2/W3 lances a 100 % de charge (moins d'une seconde).
- Fiches lues : le mode "lettre retiree" de W1 est cote chiffre uniquement.
