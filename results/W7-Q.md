# W7-Q : W1-B H2 (Gromark générale) et H3 (Quagmire non périodique) rejouées avec UNE erreur
**Hypothèse** : une lettre connue fausse, omise ou ajoutée (jeux de W6-F) cachait un système de H2 ou H3. Plan : work/W7-Q/plan.md.

**Portée**
- H2 : bases 2-26, L>=2, b^L<=4e6, règles R1 et R2 (R2 omise à L=2, identique), toutes amorces ; clair sur 4 alphabets ; alphabet chiffré libre (cohérence de bijection). 74 170 994 flux x 4 x 27 jeux = 8,0e9 essais nominaux.
- H3 : liste work/W3-P7/alphabets.txt (29 064 mots-clés ; la liste de 232k de W1-B n'est pas sur disque). Lecture large : AP et AC parcourent toute la liste, chacun à l'endroit ou à l'envers (1,69e9 couples) ; seuils fenêtre <=10 ou <=7 valeurs ; 25 jeux (25/26 sans objet : la clé est libre) = 8,4e10 essais nominaux. Sous-ensemble étroit : un alphabet = mot de la sculpture (36 mots).

**Témoins** (chiffreur temoins.js, solveurs h2.cs et h3.cs) : 12/12 retrouvés sous le bon jeu, pas sous la base (H3 omise et ajoutée : retrouvés en base, attendu).

**K4 contre mélanges (coïncidences distinctes)**
| | K4 | mélanges |
|---|---|---|
| H2 | 0 | 0 (3 mélanges seulement) |
| H3 total | 650 | 87 à 7 799, médiane 464 (20), rang 8/21 |
| H3 fenêtre / base 24/24 / sculpture | 43 / 11 / 2 | rangs 7, 9, 7 sur 21 |

**Verdicts**
- H2 : MORT dans la portée, sur les 27 jeux.
- H3 : MORT dans la portée : K4 est dans le bruit (cohérences par hasard, de l'ordre de 10^3 par chiffre). Aucune ne fixe les 73 autres lettres : pas un candidat. Test peu discriminant à cette portée large.

**Non fait** : dictionnaire de 232k mots ; L=1 ; amorces au-delà de 4e6 par (b,L) (jusqu'à 5e8, comme W3-P7) ; mélanges H2 au-delà de 3 ; lecture du clair des touches H3 ; jeux 25/26 pour H3.

**Reprise** : `work\W7-Q\lancer.bat k4` (ou mel_a), `h3.exe ..\W3-P7\alphabets.txt mel_b.txt h3_hits_mel_b.txt h3_prog_mel_b.txt 6`, puis `node analyse.js k4 mel_a mel_b` ; témoins : `node temoins.js` puis `node verif_temoins.js`.
