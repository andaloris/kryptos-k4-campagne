# W8-B plan (écrit le 14/12/2026 à 23:31 d'après l'horloge de la machine, AVANT tout calcul sur K4)

## Hypothèse (journal 23:27)
La clé de K4 est une suite calculée à partir de la position i (0 à 96) par une règle courte, un seul étage, sur tableau
standard ou KRYPTOS. Le linéaire en i est déjà exclu (E5, E20) : non refait. Chance a priori 0,1 %.
Littérature (work/W4-L/litterature.md) : aucune clé polynomiale, congruence linéaire, suite arithmétique ni Fibonacci modulaire
publiée sur K4 (seule la ligne 30, « congruence mod 97 » de Scott, grade B, un seul cas ciblé). Portée gardée entière.

## Flux
12 flux = alphabet du clair (std/KRYPTOS) x alphabet du chiffré (std/KRYPTOS) x forme (C-P, C+P, P-C). La suite k(i) est un
nombre mod 26 ; le flux dit quelle valeur k_requise on déduit de chaque couple connu (positions 0-indexées 21..33 et 63..73).
B1 et B7 : la famille contient l'opposé de chaque suite, donc P-C fait double emploi avec C-P : on ne lance que C-P et C+P
(8 flux, P-C compté une seule fois, c'est-à-dire pas du tout en plus).

## Familles et nombre de suites (essais K4 = suites x flux)
B1 polynôme degré<=3, a2 ou a3 non nul : 456 300 suites x 8 flux
B2a (a*i+b mod m) mod 26, m 27..120 : 577 019 suites x 12 flux
B2b (a*i^2+b*i+c mod m) mod 26, m 2..60 : 3 348 899 suites x 12 flux
B3 (s*g^i mod m) mod 26, m 27..128, g,s 1..m-1 : 685 355 x 12
B4 congruence linéaire x(i+1)=a x(i)+c mod m, x(0) libre, m 26..128 : 68 055 911 x 12 (x(0)=état à i=0, k(i)=x(i) mod 26)
B5 Fibonacci mod m 27..128, graines (x0,x1) libres, x(0)=x0 : 701 063 x 12
B6 floor((a i+b)/c) mod 26, c 2..60, a 1..26c, b 0..c-1 : 1 919 034 x 12
B7 polynôme degré<=2 (17 576, tous degrés <=2) + masque libre, 4 configurations (masque avant, chiffré std ou KRYPTOS ;
   masque après, clair std ou KRYPTOS ; signe équivalent car le masque absorbe -1) ; exact avec injectivité.
Les doublons entre paramètres (même suite par des chemins différents) sont comptés comme des essais séparés.

## Tests
Cohérence sur les 27 jeux de work/W6-F/jeux.json : jeu base (24 couples) ; 24 jeux sans un couple ; bloc 2 indexé i-1 ou i+1.
Équivalent : mismatches (bloc1 + bloc2 à i) = 0 -> exact ; = 1 -> tolérant (un couple retiré) ; bloc1 = 0 et bloc2 à i-1 ou i+1 = 0 -> tolérant (décalage).
Hasard : mêmes tests sur les 20 mélanges (lignes 2 à 21 de work/W6-F/melanges.txt), ligne 1 = K4 (vérifiée = K4).
Meilleur nombre de lettres justes (24 - mismatches, jeu base, suite à indice i) par texte, max sur suites et flux.
B7 : la mesure « lettres justes » est la somme, par lettre claire (ou chiffrée), du plus gros groupe de valeurs égales (sans injectivité) ;
  niveau de base sans effet = 13 groupes. Faux positifs mesurés sur les mélanges ; NON TESTABLE si > 1 % des systèmes cohérents.
Témoins : T.cs (chiffrement, séparé de B.cs) fait pour chaque famille un témoin sans erreur et un avec une lettre chiffrée connue
fausse ; ils sont ajoutés comme textes à la recherche (donc détectés au bon flux ou non). Résultat : temoins_B*.txt.
Critère de hit : 24/24 + 73 lettres lisibles en anglais (quadgrammes > -5,2 puis lecture). Sinon : curiosité avec probabilité par hasard.
Plafond : 30 min de calcul ; 8 fils ; < 1 Go.
