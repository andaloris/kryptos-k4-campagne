# W9-E marche 2 : détail des résultats (17/12/2026, plan2.md écrit à 12:03, calculs 12:04-12:15)

## Partie A : statistiques de K4 (sim.js stats -> stats_k4.txt ; P0 sur 10^7 chiffrés uniformes, analyse2.txt)
| Stat | Définition (plan2.md) | K4 | P0 uniforme | P mélanges de K4 |
|---|---|---|---|---|
| S1 | queue P(m7 >= 5 \| d = 6) | 0,00112 | 1,4e-4 | 1,3e-4 |
| S1tous | min sur les modules 2-26 | 0,00112 (q = 7) | 3,3e-3 | 3,1e-3 |
| S2 | paires de bigrammes verticaux égaux, largeur 21 | 11 (attendu 4,2) | 6,5e-3 | 1,6e-3 |
| S3 | paires égales, 24 valeurs Beaufort std | 22 | 4,8e-3 | 4,8e-3 |
| S3max | max sur 8 flux | 22 (c'est S3) | 3,6e-2 | 3,6e-2 |
| S4 | même clé Vig std à distance 38 (9 paires) | 2 | 4,4e-2 | 4,5e-2 |
| S5 | points fixes C = P | 2 | 0,24 | 0,27 |
| S6 | motif K?KKK (28-32), post hoc | 1 | 5,5e-5 | 5,3e-5 |
| JA = S1 et S2 | | | 2,8e-6 | 0 / 2e6 |
| JB = S3, S4, S5 | | | 5,6e-5 | 6,8e-5 |
Corrections : regarder tous les modules multiplie S1 par 23 ; prendre la meilleure des 8 variantes multiplie S3 par 7,5.

## Partie B : 88 sous-familles x 200 000 chiffrés (sim.js ; analyse2.txt donne tout le tableau)
LR = P_F(au moins aussi extrême que K4) / P0. LR(J) = LR(JA) x LR(JB) (indépendance conditionnelle déclarée).
| Famille | LR S1 | S2 | S3 | S4 | S5 | LR(J) | Exclue ? |
|---|---|---|---|---|---|---|---|
| Clé interrompue par mot, Beau std | 0,67 | 13 | 210 | 3,2 | 1,1 | 5 500 | oui, E31 A |
| G1 p7 Beau std | 3,0 | 4,2 | 210 | 0,95 | 1,0 | 3 900 | oui, E2 |
| G3c Beau std, clé iid sur 4 lettres | 0,84 | 6,0 | 210 | 1,6 | 1,05 | 1 700 | oui (voir plus bas) |
| G3c 6 lettres | 1,1 | 3,3 | 210 | 1,4 | 1,0 | 1 400 | oui (idem) |
| G3c 12 lettres | 1,1 | 1,6 | 120 | 1,2 | 1,0 | 710 | NON |
Seuil déclaré (LR(J) >= 100 et LR >= 3 sur 3 des 5 stats) : franchi seulement par la clé interrompue (Beau et Vig) et
G1 p7 Beau std, toutes EXCLUES exactement (E31 A, E2). Leur LR vient de S3 (et, pour la clé interrompue, des mots
connus qui recommencent la clé, ce qui force des coïncidences à distance 38 : K4 en aurait 5, il en a 2).
Limite : l'événement « au moins aussi extrême » récompense une famille qui produit TROP de structure.
- C1 n'est la trace de rien : une vraie période 7 rend le motif des doublets 3 fois plus probable au mieux (LR S1 <= 3,0,
  toutes familles) ; S2 <= 14 (clé interrompue, exclue), <= 6 ailleurs. C4 : LR S4 <= 22 pour des clés de période
  19 ou 38 (E2) ou à redémarrage (E31), 11 pour QIII p19 (non exclue, mais LR(J) 170 et une seule stat). Le meilleur LR(JA) (C1 seul) est 21 (G1 p7 Beau std).
- Remarque du brief : une clé en langue naturelle donne bien le taux de coïncidence (P(S3 >= 22) = 0,15 pour une clé
  anglaise, substituée ou non) mais tue le motif K?KKK (0 sur 200 000, ou 1 sur 200 000 substituée : LR <= 0,27).
  Les clés à petit alphabet donnent les deux (S6 : 1,5e-2 pour 4 lettres, 5e-4 pour 12). MAIS les 24 valeurs Beaufort
  de K4 utilisent 12 lettres distinctes (B C D E G J K L O R T U) : tout alphabet de clé de moins de 12 lettres est
  EXCLU exactement ; à 12 l'alphabet est imposé, la plus grande lacune circulaire vaut 7 (fenêtre de 20 : pas une clé à
  chiffres). Le LR de 710 de G3c-12 ne porte que sur S3 (une seule stat) : c'est C3 reformulée, pas une explication
  conjointe. Corrigé des 8 variantes (x 1/7,5) et des 88 familles, il ne reste rien de décisif.
- Témoins (20 par famille plantée, traités comme K4) : G3c 6 lettres rang médian 3/88 (LR(J) 4e5) ; G4 QIII p19 rang 10
  (LR 4,9) ; G1 p7 KRY Vig rang 45 (LR 1,4) ; G2 {7,19} std rang 78 (LR 1,0). La méthode discrimine les clés
  Beaufort concentrées (type C3), PAS les structures périodiques : S1, S2, S4 ne sont pas des empreintes d'un étage
  périodique. Écart au critère du plan (top 5 pour chaque témoin) : rempli pour 1 famille sur 4.

## Partie C : famille F1 de W9-I (f1.cs, chiffreur séparé chiffreF1.js)
Non couverte avant : E25/E27 traitent la décimation comme transposition du TEXTE ; D2 de W6-O, les rotations simples
(reprises ici comme contrôle). 23 880 indexations (19 368 décimations mod 97/98/99, 4 512 rotations simples et doubles
de grilles incomplètes w 2-48, et réciproques) x L 2-26 x 4 flux = 1,78e9 systèmes sur K4 + mélanges, 27 jeux.
Témoins 3/3 : juste (décimation n98, KRY Vig, L 11, 17 vérifications), lettre fausse (rejeté au jeu de base, retrouvé
au jeu « sans E@30 » avec le mot SHADOWS), juste (décimation n97, std Variante, L 23).
K4 au jeu de base : 20 systèmes à 3 vérifications (mélanges : 1,9 en moyenne, rang 7/201), mais c'est UNE classe
(décimation a = ±28 mod 97, L = 24, Beaufort std, b décalé) dans le flux C+P où C3 double déjà les coïncidences.
Aucun à 4+ au jeu de base ; 1 à 4 vérifications aux jeux 15 et 22 (rot2 w17,3, L 26 ; mélanges 0 et 4,6). Elle
disparaît dès qu'on retire la lettre 24, 27, 31, 65 ou 69. Clair fixé : 85 lettres, -8,04 à -8,29 par quadgramme ;
meilleur de tous les systèmes cohérents, tous jeux : -7,72 (hasard -8,3 ; anglais -4,2). Aucune alerte. MORT dans la
portée.
