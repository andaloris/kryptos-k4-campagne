
### W23-C : déclaration avant calcul (04:50) ; remplace la ligne « trois flux connus » ci-dessus
En relisant la carte, le groupe « clé progressive + mot-clé + flux » (A1-v1, plausibilité 2, point 4 de la liste) n'a
pas été traité ; il passe avant « trois flux sans inconnue » (plausibilité 1, point 6), qui reste à faire.
**W23-C (Sonnet) : deux clés périodiques libres + un pas progressif + un flux énuméré** (classes {AC,G,V} {AP,G,V}
{G,G,V} {G,RK,V} {G,GR,V}). Prolonge E57, qui n'avait testé le pas progressif que seul (lot A3) :
d_i = k1[i mod p1] + k2[i mod p2] + d*floor(i/q) + s*t_i, les 250 couples de périodes 2-26 de ppcm > 24 (55 à 6
vérifications ou plus), q = p1 ou p2, d 1-25, deux signes, 4 flux d (tableau std ou KRYPTOS, c-p ou c+p). Flux t :
autoclé par le chiffré (L 1-96), autoclé par le clair, second pas progressif, fenêtre de la sculpture (17 430),
Gromark (221 082) si le temps le permet. Jeux à lettre retirée pour les trois petits lots si le temps le permet.
Critères de E57 : test exact ; système testable à 6 vérifications ou plus ; MORT si K4 n'a aucun système cohérent à 6
ou plus ; ALERTE si K4 en a un là où aucun mélange n'en a à ce niveau, ou lecture au-dessus de -5,2 et du meilleur
mélange de 0,3. Régression : d = 0 redonne E57 A1 ; sans flux, E57 A3.
Attendu par hasard : 50 fois plus de systèmes que E57 par lot (25 pas, 2 périodes), soit environ 5,5e5 systèmes
testables pour l'autoclé par le chiffré, 3,8e8 pour la fenêtre, 4,9e9 pour Gromark ; à 6 vérifications pleines, 3e-9
par système : de l'ordre de 1 système cohérent par texte pour la fenêtre, 15 pour Gromark ; les mélanges mesurent.
Non couvert : {G,M,V} (masque + clé progressive + mot-clé, marge 1), un pas sur une troisième période.
Consigne : work/W23-V/consigne_W23-C.txt. Chance : sous 0,05 %. Coût : minutes à dizaines de minutes.
