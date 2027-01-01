# W7-C — carte des paires ordonnées d'étages alignés (14/12/2026)

Rédigée AVANT tout calcul sur K4. Décompte des états : `node compter_carte.js` -> `carte_compte.txt`.

## Étages élémentaires (tous gardent la lettre i en face de la lettre i)
| code | étage | clé |
|---|---|---|
| M | masque monoalphabétique quelconque (26!) | 1 alphabet |
| V | clé périodique, tableau std ou KRYPTOS (Vig, Beau, Var) | mot-clé, période p |
| Q | polyalphabétique périodique à alphabets libres (Porta compris) | p alphabets |
| G | clé progressive (période p, glissement d à chaque tour) | mot-clé + d |
| AP | autoclé par le clair, décalage L, amorce libre | amorce |
| AC | autoclé par le chiffré, décalage L | amorce |
| GR | flux Gromark (Fibonacci retardée, base 10 ou généralisée) | amorce de chiffres |
| RK | clé courante lue sur la sculpture (work/W6-R/textes.txt) | texte + décalage |
| W | clé qui repart à chaque mot du clair | mot-clé + découpage |
| GRID | clé de grille : ligne + colonne (F1 de W6-O) | 2 mots-clés + largeur |
| QG | tableau Quagmire à alphabets mot-clé (29 064), clé périodique | mot(s)-clé(s) + clé |
| N | AJOUTÉ : clé de chiffres non périodique 0-9 (Gronsfeld : date, coordonnées) | suite de chiffres |

## Règles de réduction (utilisées dans les justifications)
- R1. Q absorbe M et tout étage périodique : X∘Q et Q∘X, X ∈ {M, V, Q, QG}, = Q(ppcm). E3 tue les périodes 1-7, 9, 10, 14, 15, 17, 21, 25, 34, 42, 43, 45, 50 ; les autres sont non testables à alphabets libres (E3).
- R2. Deux étages « flux de clé » (V, G, GR, RK, W, GRID, N) sur le MÊME tableau commutent et s'additionnent : un seul flux k1 ± k2. Sur deux tableaux différents (std puis KRYPTOS), ce n'est plus linéaire : autre modèle.
- R3. Un masque libre absorbe le signe : sous M, Vigenère, Beaufort et Variante se confondent en partie.
- R4. Autoclé par le chiffré APRÈS un étage : le chiffré est connu partout, donc l'étage précédent se lit sur D_i = C_i ∓ C_{i-L} (test exact).
- R5. « Testable » = faux positifs attendus ≪ 1 sur toute la portée. Inconnues comptées contre les 24 contraintes.

## Cases (ligne = étage appliqué au clair en premier, colonne = second)
| paire | état | justification |
|---|---|---|
| M→M | ÉQUIVALENTE | = M seul (E1). |
| M→V | COUVERTE | E20 M1 : p 1-12, 14, 15, 17, 21, 22, 34, 42-45, std et KRYPTOS ; W6-F avec une erreur ; autres p non testables. |
| M→Q | ÉQUIVALENTE | = Q(p) (R1), E3. |
| M→G | COUVERTE | E20 M4 : p 1-12, 14, 21, 42, 43 ; W6-F avec une erreur ; reste non testable. |
| M→AP | COUVERTE | E20 M6 : L 1-12 et 43 ; W6-F avec une erreur ; autres L non testables. |
| M→AC | COUVERTE | E20 M5 : tous les L testables ; W6-F avec une erreur. |
| M→GR | COUVERTE | E12 (preuve de fenêtre, base 10, toute amorce, un alphabet quelconque) ; E21 (bases 12-26, alphabet mot-clé + alphabet libre). |
| M→RK | TESTÉE, RIEN | σ(P) = C ∓ t : fonction injective exigée sur 24 lettres ; E13 ne fait que std/KRYPTOS. -> T3 [E34, W7-C] |
| M→W | TESTÉE, RIEN | 12 valeurs de masque + L lettres de clé contre 24, découpage de E31(A). Faible. [E40, W9-B] |
| M→GRID | NON TESTABLE | 13 valeurs de masque + colonnes + lignes touchées (≥ 15 pour un empan de 54) − 2 ≥ 26 inconnues > 24. Mesuré (T6, témoins) : ~98 % des 4 700 systèmes cohérents, aucun à log10(1/FP) ≥ 4. Corrigé après les témoins, avant K4. |
| M→QG | TESTÉE, RIEN | ⊂ Q(p) (E3) ; aux p 8, 11, 12, 22 seul E20 (std/KRYPTOS) est fait, pas les 29 064 alphabets chiffrés. Faible. [E40, W9-B] |
| M→N | COUVERTE | E12 (fenêtre ≥ 12 décalages exigée, un alphabet quelconque). |
| V→M | COUVERTE | polyalphabétique périodique : E3 (périodes mortes) ; L1 (masque côté chiffré, aussi p 18 et 25). |
| V→V | COUVERTE | même tableau = V(ppcm) : E2, E20 M2 ; tableaux différents : E5 (p1+p2 ≤ 19) ; clés connues : E23, E26. |
| V→Q | ÉQUIVALENTE | = Q(ppcm) (R1), E3. |
| V→G | TESTÉE, RIEN | même tableau (R2) : k = a[i mod q] + c[i mod p] + d⌊i/p⌋ ; p + q inconnues ; si q divise p = G (E5, E20). [E37, W9-A] |
| V→AP | TESTÉE, RIEN | chaînes de décalage L : p inconnues contre jusqu'à 23 équations. -> T4 [E34, W7-C] |
| V→AC | TESTÉE, RIEN | R4 : clé périodique sur D, test exact. -> T2 [E34, W7-C] |
| V→GR | TESTÉE, RIEN | flux connu par amorce : résidu périodique, exact. -> T5 [E34, W7-C] |
| V→RK | TESTÉE, RIEN | flux connu par fenêtre : résidu périodique, exact. -> T1 [E34, W7-C] |
| V→W | TESTÉE, RIEN | q + L inconnues, découpage de E31(A). Faible. [E37, W9-A] |
| V→GRID | TESTÉE, RIEN | si q divise w = GRID (D1 de W6-O, mort) ; sinon q + w + lignes inconnues : testable aux petites tailles seulement. [E37, W9-A] |
| V→QG | ÉQUIVALENTE | = Q(ppcm) (R1) : E3 pour les ppcm morts ; le reste non testable à alphabets libres. |
| V→N | TESTÉE, RIEN | résidu dans une fenêtre de 10 par classe de la période. [E37, W9-A] |
| Q→M | ÉQUIVALENTE | = Q(p) (R1). |
| Q→V | ÉQUIVALENTE | = Q(ppcm) (R1). |
| Q→Q | ÉQUIVALENTE | = Q(ppcm) (R1). |
| Q→G | TESTÉE, RIEN | seulement si q = p : test de E3 sur C − d⌊i/p⌋, 26 valeurs de d. Faible. [E40, W9-B] |
| Q→AP | NON TESTABLE | y = σ_r(P) puis autoclé : ≥ 73 + 24 inconnues pour 97 − L équations (p ≥ 2) ; p = 1 = M→AP. |
| Q→AC | TESTÉE, RIEN | R4 : test de E3 sur D (périodes mortes de E3). [E40, W9-B] |
| Q→GR | TESTÉE, RIEN | test de E3 sur C − g, par amorce. Faible. [E40, W9-B] |
| Q→RK | TESTÉE, RIEN | test de E3 sur C − t, par fenêtre. [E40, W9-B] |
| Q→W | NON TESTABLE | alphabets libres + clé de mot : W6-O D3 ne trouve qu'une paire testable. |
| Q→GRID | NON TESTABLE | 26p + w + lignes inconnues ≫ 24. |
| Q→QG | ÉQUIVALENTE | = Q(ppcm) (R1). |
| Q→N | NON TESTABLE | alphabets libres + 10 valeurs par position : aucune égalité forcée. |
| G→M | TESTÉE, RIEN | masque côté chiffré : ~17 valeurs σ⁻¹ + p + 1 contre 24 ; petits p seulement. Faible. [E40, W9-B] |
| G→V | TESTÉE, RIEN | = V→G sur le même tableau (R2). [E37, W9-A] |
| G→Q | TESTÉE, RIEN | q = p : E3 sur (P + d⌊i/p⌋), 26 valeurs de d. Faible. [E40, W9-B] |
| G→G | TESTÉE, RIEN | p1 + p2 + 2 inconnues ; p1 = p2 = G (E5, E20). [E37, W9-A] |
| G→AP | TESTÉE, RIEN | comme V→AP plus une inconnue d. [E37, W9-A] |
| G→AC | TESTÉE, RIEN | R4 : clé progressive sur D (exemple de l'utilisateur). Inclus dans T2 (d libre). [E34, W7-C] |
| G→GR | TESTÉE, RIEN | résidu progressif par amorce. [E38, W9-C] |
| G→RK | TESTÉE, RIEN | résidu progressif par fenêtre. [E38, W9-C] |
| G→W | TESTÉE, RIEN | faible (découpage supposé). [E37, W9-A] |
| G→GRID | NON TESTABLE | p = w : = GRID (D1) ; sinon p + 1 + w + lignes > 24 aux tailles usuelles. |
| G→QG | TESTÉE, RIEN | Quagmire à clé progressive : E4 et W1-B H3 ne la couvrent pas. Faible. [E40, W9-B] |
| G→N | TESTÉE, RIEN | fenêtre par classe après glissement. Faible. [E37, W9-A] |
| AP→M | TESTÉE, RIEN | σ⁻¹(C_a) = P_a + P_{a−L} aux couples connus à distance L (22 pour L = 1) ; petits L seulement. Faible. [E40, W9-B] |
| AP→V | TESTÉE, RIEN | même tableau ; contient V→AP (clé dans l'image de 1 ± S^L). -> T4 [E34, W7-C] |
| AP→Q | NON TESTABLE | chaque (rang, lettre chiffrée) est une inconnue nouvelle dès p ≥ 2. |
| AP→G | TESTÉE, RIEN | comme AP→V plus d. [E37, W9-A] |
| AP→AP | TESTÉE, RIEN | même tableau : amorce de L1 + L2 lettres seule inconnue ; petits L1 + L2. [E37, W9-A] |
| AP→AC | TESTÉE, RIEN | R4 : autoclé clair sur D, exact. [E36, W8-A] |
| AP→GR | TESTÉE, RIEN | autoclé clair sur C − g, par amorce. [E38, W9-C] |
| AP→RK | TESTÉE, RIEN | autoclé clair sur C − t, par fenêtre. [E38, W9-C] |
| AP→W | TESTÉE, RIEN | faible. [E37, W9-A] |
| AP→GRID | TESTÉE, RIEN | aux couples à distance L : GRID sur C − P_a − P_{a−L} ; petits L. Faible. [E37, W9-A] |
| AP→QG | TESTÉE, RIEN | test de E4 sur les couples à distance L. Faible. [E40, W9-B] |
| AP→N | TESTÉE, RIEN | résidu dans [0, 9] aux couples à distance L ; petits L. [E37, W9-A] |
| AC→M | TESTÉE, RIEN | s(C_a) − s(C_{a−L}) = P_a : graphe sur 26 lettres, contraintes par cycles + injectivité. Faible. [E40, W9-B] |
| AC→V | TESTÉE, RIEN | même tableau : P = D − (k_r − b·k_{r−L}) ; linéaire. -> T2 [E34, W7-C] |
| AC→Q | NON TESTABLE | deux inconnues σ⁻¹ par équation dès p ≥ 2. |
| AC→G | TESTÉE, RIEN | comme AC→V plus d. Inclus dans T2. [E34, W7-C] |
| AC→AP | TESTÉE, RIEN | intermédiaire fixé par l'amorce de L2 lettres ; petits L2. [E36, W8-A] |
| AC→AC | TESTÉE, RIEN | aucune inconnue : (1 − S^L1)(1 − S^L2)C = P, test exact 26^-24. [E34, W7-C] |
| AC→GR | TESTÉE, RIEN | exact par amorce. [E36, W8-A] |
| AC→RK | TESTÉE, RIEN | exact par fenêtre. [E36, W8-A] |
| AC→W | TESTÉE, RIEN | faible. [E37, W9-A] |
| AC→GRID | TESTÉE, RIEN | différences de clé de grille : mêmes inconnues que GRID seul (D1 testable). [E37, W9-A] |
| AC→QG | TESTÉE, RIEN | non linéaire, 29 064 alphabets. Faible. [E40, W9-B] |
| AC→N | NON TESTABLE | D − P ∈ [−9, 9] : 19/26 par lettre, faux positifs ~1e-3 par système. Faible. [E36, W8-A : mesuré, 61 % des systèmes cohérents sur les mélanges] |
| GR→M | COUVERTE | W1-B H2 et W7-Q (clair sur 4 alphabets, chiffré libre, avec une erreur) ; E12 en base 10. |
| GR→V | TESTÉE, RIEN | = V→GR sur le même tableau. -> T5 [E34, W7-C] |
| GR→Q | TESTÉE, RIEN | test de E3 sur P + g, par amorce. Faible. [E40, W9-B] |
| GR→G | TESTÉE, RIEN | = G→GR sur le même tableau. [E38, W9-C] |
| GR→AP | TESTÉE, RIEN | par amorce, chaînes de décalage L. [E38, W9-C] |
| GR→AC | TESTÉE, RIEN | exact par amorce (R4). [E36, W8-A] |
| GR→GR | TESTÉE, RIEN | exact par couple d'amorces, mais ~1e10 couples. Coûteux. [E38, W9-C] |
| GR→RK | TESTÉE, RIEN | exact, ~1e5 amorces × 2e4 fenêtres. [E36, W8-A] |
| GR→W | TESTÉE, RIEN | faible. [E38, W9-C] |
| GR→GRID | TESTÉE, RIEN | GRID par amorce ; 1e5 × 9 400 systèmes, faux positifs à mesurer. Faible. [E38, W9-C] |
| GR→QG | TESTÉE, RIEN | E21 n'a pas de clé périodique en plus. Faible. [E40, W9-B] |
| GR→N | TESTÉE, RIEN | résidu dans [0, 9] exactement : (10/26)^24 par amorce. [E36, W8-A] |
| RK→M | TESTÉE, RIEN | σ⁻¹(C) = P ± t : fonction injective exigée. -> T3 [E34, W7-C] |
| RK→V | TESTÉE, RIEN | = V→RK sur le même tableau ; ordre utile si tableaux différents. -> T1 [E34, W7-C] |
| RK→Q | TESTÉE, RIEN | test de E3 sur P + t, par fenêtre. [E40, W9-B] |
| RK→G | TESTÉE, RIEN | = G→RK. [E38, W9-C] |
| RK→AP | TESTÉE, RIEN | par fenêtre, chaînes de décalage L. [E38, W9-C] |
| RK→AC | TESTÉE, RIEN | exact par fenêtre (R4). [E36, W8-A] |
| RK→GR | TESTÉE, RIEN | = GR→RK sur le même tableau. [E36, W8-A] |
| RK→RK | TESTÉE, RIEN | exact, ~3e8 couples de fenêtres. [E36, W8-A] |
| RK→W | TESTÉE, RIEN | faible. [E38, W9-C] |
| RK→GRID | TESTÉE, RIEN | GRID sur C − P − t par fenêtre. [E38, W9-C] |
| RK→QG | TESTÉE, RIEN | L5 (Barneyjm) n'a pas de clé périodique en plus. Faible. [E40, W9-B] |
| RK→N | TESTÉE, RIEN | résidu dans [0, 9] exactement, par fenêtre. [E36, W8-A] |
| W→M | TESTÉE, RIEN | faible (découpage supposé). [E40, W9-B] |
| W→V | TESTÉE, RIEN | = V→W. [E37, W9-A] |
| W→Q | NON TESTABLE | comme Q→W. |
| W→G | TESTÉE, RIEN | faible. [E37, W9-A] |
| W→AP | TESTÉE, RIEN | faible. [E37, W9-A] |
| W→AC | TESTÉE, RIEN | faible. [E37, W9-A] |
| W→GR | TESTÉE, RIEN | faible. [E38, W9-C] |
| W→RK | TESTÉE, RIEN | faible. [E38, W9-C] |
| W→W | ÉQUIVALENTE | = W(ppcm) ; dès ppcm ≥ 9 c'est une clé libre par rang dans le mot (mots connus ≤ 9 lettres) : E31(A). |
| W→GRID | NON TESTABLE | découpage + w + lignes ≫ 24. |
| W→QG | NON TESTABLE | 29 064 alphabets × découpages : faux positifs ≫ 1. |
| W→N | NON TESTABLE | 10 valeurs par lettre + clé de mot. |
| GRID→M | NON TESTABLE | ~17 valeurs σ⁻¹ + colonnes + lignes > 24 ; mesuré comme M→GRID (T6). |
| GRID→V | TESTÉE, RIEN | = V→GRID. [E37, W9-A] |
| GRID→Q | NON TESTABLE | comme Q→GRID. |
| GRID→G | NON TESTABLE | comme G→GRID. |
| GRID→AP | TESTÉE, RIEN | K(a) + K(a−L) connus aux couples à distance L ; petits L. Faible. [E37, W9-A] |
| GRID→AC | TESTÉE, RIEN | R4 : GRID sur D, exact (comme D1). [E37, W9-A] |
| GRID→GR | TESTÉE, RIEN | = GR→GRID. [E38, W9-C] |
| GRID→RK | TESTÉE, RIEN | = RK→GRID. [E38, W9-C] |
| GRID→W | NON TESTABLE | comme W→GRID. |
| GRID→GRID | NON TESTABLE | même largeur = GRID (D1) ; largeurs différentes : 2(w + lignes) > 24. |
| GRID→QG | NON TESTABLE | 29 064 alphabets × 9 400 grilles : faux positifs ≫ 1. |
| GRID→N | NON TESTABLE | inconnues de grille + 10 valeurs par lettre. |
| QG→M | TESTÉE, RIEN | symétrique de M→QG. Faible. [E40, W9-B] |
| QG→V | ÉQUIVALENTE | = Q(ppcm) (R1). |
| QG→Q | ÉQUIVALENTE | = Q(ppcm) (R1). |
| QG→G | TESTÉE, RIEN | faible. [E40, W9-B] |
| QG→AP | NON TESTABLE | chaînes sur des alphabets mot-clé inconnus : non linéaire, faux positifs ≫ 1. |
| QG→AC | TESTÉE, RIEN | R4 : test de E4 sur D. [E40, W9-B] |
| QG→GR | TESTÉE, RIEN | faible. [E40, W9-B] |
| QG→RK | TESTÉE, RIEN | faible. [E40, W9-B] |
| QG→W | NON TESTABLE | comme W→QG. |
| QG→GRID | NON TESTABLE | comme GRID→QG. |
| QG→QG | ÉQUIVALENTE | = Q(ppcm) (R1). |
| QG→N | TESTÉE, RIEN | fenêtre par classe ; W1-B H3 couvre la fenêtre seule. Faible. [E40, W9-B] |
| N→M | COUVERTE | E12 (fenêtre, un alphabet quelconque). |
| N→V | TESTÉE, RIEN | = V→N. [E37, W9-A] |
| N→Q | NON TESTABLE | comme Q→N. |
| N→G | TESTÉE, RIEN | = G→N. [E37, W9-A] |
| N→AP | TESTÉE, RIEN | résidu dans [0, 18] aux couples à distance L. Faible. [E37, W9-A] |
| N→AC | TESTÉE, RIEN | R4 : D − P ∈ [0, 9] exactement, test fort. [E36, W8-A] |
| N→GR | TESTÉE, RIEN | = GR→N. [E36, W8-A] |
| N→RK | TESTÉE, RIEN | = RK→N. [E36, W8-A] |
| N→W | NON TESTABLE | comme W→N. |
| N→GRID | NON TESTABLE | comme GRID→N. |
| N→QG | TESTÉE, RIEN | faible. [E40, W9-B] |
| N→N | ÉQUIVALENTE | = une clé de chiffres 0-18 : sur tableau std ou KRYPTOS, morte : 3 à 9 des 24 écarts sortent de [0, 18] selon la forme, donc morte même avec une erreur (carte_compte.txt) ; à alphabet libre, non tuée par E12 (fenêtre 19 ≥ 12). |

## Classement des cases vides et testables (plausibilité : faisable à la main, clé compacte et réutilisable)
Paires non ordonnées ; sur un même tableau les deux ordres sont un seul modèle (R2), un test couvre donc les deux cases.
1. {V, RK} : mot-clé + texte de la sculpture, deux clés réutilisables (K5), procédé de K1/K2 doublé. -> T1
2. {V ou G, AC} : mot-clé (ou progressive) + autoclé par le chiffré, classique des manuels. -> T2
3. {M, RK} : « masking technique » + clé courante. -> T3
4. {V, AP} : mot-clé + autoclé par le clair. -> T4
5. {V, GR} : Gromark + mot-clé. -> T5
6. ~~{M, GRID}~~ : NON TESTABLE (mesuré, voir la case). Remplacé par {AC, AC} : deux autoclés par le chiffré, clé = deux décalages, test exact sans inconnue. -> T7
Non testées (rang 7 et suivants) : listées dans results/W7-C.md et le rapport.

## Mise à jour du 17/12/2026 (session principale, maj_carte.js)
Chaque case vide et testable porte maintenant le test qui l'a traitée, entre crochets en fin de ligne.
« TESTÉE, RIEN » veut dire : morte dans la portée du test nommé (voir l'entrée du brief), pas morte en général ;
les coins peu contraints (grands retards, périodes proches de 26) restent non testables.
Cases « VIDE ET TESTABLE » rattachées à un test :
  E34, W7-C : 13
  E40, W9-B : 25
  E37, W9-A : 26
  E38, W9-C : 17
  E36, W8-A : 14
  non testable (mesuré) : 1
  total : 96
Cases restées « VIDE ET TESTABLE » : 0
