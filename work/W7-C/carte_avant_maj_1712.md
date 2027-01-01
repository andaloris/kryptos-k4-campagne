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
| M→RK | VIDE ET TESTABLE | σ(P) = C ∓ t : fonction injective exigée sur 24 lettres ; E13 ne fait que std/KRYPTOS. -> T3 |
| M→W | VIDE ET TESTABLE | 12 valeurs de masque + L lettres de clé contre 24, découpage de E31(A). Faible. |
| M→GRID | NON TESTABLE | 13 valeurs de masque + colonnes + lignes touchées (≥ 15 pour un empan de 54) − 2 ≥ 26 inconnues > 24. Mesuré (T6, témoins) : ~98 % des 4 700 systèmes cohérents, aucun à log10(1/FP) ≥ 4. Corrigé après les témoins, avant K4. |
| M→QG | VIDE ET TESTABLE | ⊂ Q(p) (E3) ; aux p 8, 11, 12, 22 seul E20 (std/KRYPTOS) est fait, pas les 29 064 alphabets chiffrés. Faible. |
| M→N | COUVERTE | E12 (fenêtre ≥ 12 décalages exigée, un alphabet quelconque). |
| V→M | COUVERTE | polyalphabétique périodique : E3 (périodes mortes) ; L1 (masque côté chiffré, aussi p 18 et 25). |
| V→V | COUVERTE | même tableau = V(ppcm) : E2, E20 M2 ; tableaux différents : E5 (p1+p2 ≤ 19) ; clés connues : E23, E26. |
| V→Q | ÉQUIVALENTE | = Q(ppcm) (R1), E3. |
| V→G | VIDE ET TESTABLE | même tableau (R2) : k = a[i mod q] + c[i mod p] + d⌊i/p⌋ ; p + q inconnues ; si q divise p = G (E5, E20). |
| V→AP | VIDE ET TESTABLE | chaînes de décalage L : p inconnues contre jusqu'à 23 équations. -> T4 |
| V→AC | VIDE ET TESTABLE | R4 : clé périodique sur D, test exact. -> T2 |
| V→GR | VIDE ET TESTABLE | flux connu par amorce : résidu périodique, exact. -> T5 |
| V→RK | VIDE ET TESTABLE | flux connu par fenêtre : résidu périodique, exact. -> T1 |
| V→W | VIDE ET TESTABLE | q + L inconnues, découpage de E31(A). Faible. |
| V→GRID | VIDE ET TESTABLE | si q divise w = GRID (D1 de W6-O, mort) ; sinon q + w + lignes inconnues : testable aux petites tailles seulement. |
| V→QG | ÉQUIVALENTE | = Q(ppcm) (R1) : E3 pour les ppcm morts ; le reste non testable à alphabets libres. |
| V→N | VIDE ET TESTABLE | résidu dans une fenêtre de 10 par classe de la période. |
| Q→M | ÉQUIVALENTE | = Q(p) (R1). |
| Q→V | ÉQUIVALENTE | = Q(ppcm) (R1). |
| Q→Q | ÉQUIVALENTE | = Q(ppcm) (R1). |
| Q→G | VIDE ET TESTABLE | seulement si q = p : test de E3 sur C − d⌊i/p⌋, 26 valeurs de d. Faible. |
| Q→AP | NON TESTABLE | y = σ_r(P) puis autoclé : ≥ 73 + 24 inconnues pour 97 − L équations (p ≥ 2) ; p = 1 = M→AP. |
| Q→AC | VIDE ET TESTABLE | R4 : test de E3 sur D (périodes mortes de E3). |
| Q→GR | VIDE ET TESTABLE | test de E3 sur C − g, par amorce. Faible. |
| Q→RK | VIDE ET TESTABLE | test de E3 sur C − t, par fenêtre. |
| Q→W | NON TESTABLE | alphabets libres + clé de mot : W6-O D3 ne trouve qu'une paire testable. |
| Q→GRID | NON TESTABLE | 26p + w + lignes inconnues ≫ 24. |
| Q→QG | ÉQUIVALENTE | = Q(ppcm) (R1). |
| Q→N | NON TESTABLE | alphabets libres + 10 valeurs par position : aucune égalité forcée. |
| G→M | VIDE ET TESTABLE | masque côté chiffré : ~17 valeurs σ⁻¹ + p + 1 contre 24 ; petits p seulement. Faible. |
| G→V | VIDE ET TESTABLE | = V→G sur le même tableau (R2). |
| G→Q | VIDE ET TESTABLE | q = p : E3 sur (P + d⌊i/p⌋), 26 valeurs de d. Faible. |
| G→G | VIDE ET TESTABLE | p1 + p2 + 2 inconnues ; p1 = p2 = G (E5, E20). |
| G→AP | VIDE ET TESTABLE | comme V→AP plus une inconnue d. |
| G→AC | VIDE ET TESTABLE | R4 : clé progressive sur D (exemple de l'utilisateur). Inclus dans T2 (d libre). |
| G→GR | VIDE ET TESTABLE | résidu progressif par amorce. |
| G→RK | VIDE ET TESTABLE | résidu progressif par fenêtre. |
| G→W | VIDE ET TESTABLE | faible (découpage supposé). |
| G→GRID | NON TESTABLE | p = w : = GRID (D1) ; sinon p + 1 + w + lignes > 24 aux tailles usuelles. |
| G→QG | VIDE ET TESTABLE | Quagmire à clé progressive : E4 et W1-B H3 ne la couvrent pas. Faible. |
| G→N | VIDE ET TESTABLE | fenêtre par classe après glissement. Faible. |
| AP→M | VIDE ET TESTABLE | σ⁻¹(C_a) = P_a + P_{a−L} aux couples connus à distance L (22 pour L = 1) ; petits L seulement. Faible. |
| AP→V | VIDE ET TESTABLE | même tableau ; contient V→AP (clé dans l'image de 1 ± S^L). -> T4 |
| AP→Q | NON TESTABLE | chaque (rang, lettre chiffrée) est une inconnue nouvelle dès p ≥ 2. |
| AP→G | VIDE ET TESTABLE | comme AP→V plus d. |
| AP→AP | VIDE ET TESTABLE | même tableau : amorce de L1 + L2 lettres seule inconnue ; petits L1 + L2. |
| AP→AC | VIDE ET TESTABLE | R4 : autoclé clair sur D, exact. |
| AP→GR | VIDE ET TESTABLE | autoclé clair sur C − g, par amorce. |
| AP→RK | VIDE ET TESTABLE | autoclé clair sur C − t, par fenêtre. |
| AP→W | VIDE ET TESTABLE | faible. |
| AP→GRID | VIDE ET TESTABLE | aux couples à distance L : GRID sur C − P_a − P_{a−L} ; petits L. Faible. |
| AP→QG | VIDE ET TESTABLE | test de E4 sur les couples à distance L. Faible. |
| AP→N | VIDE ET TESTABLE | résidu dans [0, 9] aux couples à distance L ; petits L. |
| AC→M | VIDE ET TESTABLE | s(C_a) − s(C_{a−L}) = P_a : graphe sur 26 lettres, contraintes par cycles + injectivité. Faible. |
| AC→V | VIDE ET TESTABLE | même tableau : P = D − (k_r − b·k_{r−L}) ; linéaire. -> T2 |
| AC→Q | NON TESTABLE | deux inconnues σ⁻¹ par équation dès p ≥ 2. |
| AC→G | VIDE ET TESTABLE | comme AC→V plus d. Inclus dans T2. |
| AC→AP | VIDE ET TESTABLE | intermédiaire fixé par l'amorce de L2 lettres ; petits L2. |
| AC→AC | VIDE ET TESTABLE | aucune inconnue : (1 − S^L1)(1 − S^L2)C = P, test exact 26^-24. |
| AC→GR | VIDE ET TESTABLE | exact par amorce. |
| AC→RK | VIDE ET TESTABLE | exact par fenêtre. |
| AC→W | VIDE ET TESTABLE | faible. |
| AC→GRID | VIDE ET TESTABLE | différences de clé de grille : mêmes inconnues que GRID seul (D1 testable). |
| AC→QG | VIDE ET TESTABLE | non linéaire, 29 064 alphabets. Faible. |
| AC→N | VIDE ET TESTABLE | D − P ∈ [−9, 9] : 19/26 par lettre, faux positifs ~1e-3 par système. Faible. |
| GR→M | COUVERTE | W1-B H2 et W7-Q (clair sur 4 alphabets, chiffré libre, avec une erreur) ; E12 en base 10. |
| GR→V | VIDE ET TESTABLE | = V→GR sur le même tableau. -> T5 |
| GR→Q | VIDE ET TESTABLE | test de E3 sur P + g, par amorce. Faible. |
| GR→G | VIDE ET TESTABLE | = G→GR sur le même tableau. |
| GR→AP | VIDE ET TESTABLE | par amorce, chaînes de décalage L. |
| GR→AC | VIDE ET TESTABLE | exact par amorce (R4). |
| GR→GR | VIDE ET TESTABLE | exact par couple d'amorces, mais ~1e10 couples. Coûteux. |
| GR→RK | VIDE ET TESTABLE | exact, ~1e5 amorces × 2e4 fenêtres. |
| GR→W | VIDE ET TESTABLE | faible. |
| GR→GRID | VIDE ET TESTABLE | GRID par amorce ; 1e5 × 9 400 systèmes, faux positifs à mesurer. Faible. |
| GR→QG | VIDE ET TESTABLE | E21 n'a pas de clé périodique en plus. Faible. |
| GR→N | VIDE ET TESTABLE | résidu dans [0, 9] exactement : (10/26)^24 par amorce. |
| RK→M | VIDE ET TESTABLE | σ⁻¹(C) = P ± t : fonction injective exigée. -> T3 |
| RK→V | VIDE ET TESTABLE | = V→RK sur le même tableau ; ordre utile si tableaux différents. -> T1 |
| RK→Q | VIDE ET TESTABLE | test de E3 sur P + t, par fenêtre. |
| RK→G | VIDE ET TESTABLE | = G→RK. |
| RK→AP | VIDE ET TESTABLE | par fenêtre, chaînes de décalage L. |
| RK→AC | VIDE ET TESTABLE | exact par fenêtre (R4). |
| RK→GR | VIDE ET TESTABLE | = GR→RK sur le même tableau. |
| RK→RK | VIDE ET TESTABLE | exact, ~3e8 couples de fenêtres. |
| RK→W | VIDE ET TESTABLE | faible. |
| RK→GRID | VIDE ET TESTABLE | GRID sur C − P − t par fenêtre. |
| RK→QG | VIDE ET TESTABLE | L5 (Barneyjm) n'a pas de clé périodique en plus. Faible. |
| RK→N | VIDE ET TESTABLE | résidu dans [0, 9] exactement, par fenêtre. |
| W→M | VIDE ET TESTABLE | faible (découpage supposé). |
| W→V | VIDE ET TESTABLE | = V→W. |
| W→Q | NON TESTABLE | comme Q→W. |
| W→G | VIDE ET TESTABLE | faible. |
| W→AP | VIDE ET TESTABLE | faible. |
| W→AC | VIDE ET TESTABLE | faible. |
| W→GR | VIDE ET TESTABLE | faible. |
| W→RK | VIDE ET TESTABLE | faible. |
| W→W | ÉQUIVALENTE | = W(ppcm) ; dès ppcm ≥ 9 c'est une clé libre par rang dans le mot (mots connus ≤ 9 lettres) : E31(A). |
| W→GRID | NON TESTABLE | découpage + w + lignes ≫ 24. |
| W→QG | NON TESTABLE | 29 064 alphabets × découpages : faux positifs ≫ 1. |
| W→N | NON TESTABLE | 10 valeurs par lettre + clé de mot. |
| GRID→M | NON TESTABLE | ~17 valeurs σ⁻¹ + colonnes + lignes > 24 ; mesuré comme M→GRID (T6). |
| GRID→V | VIDE ET TESTABLE | = V→GRID. |
| GRID→Q | NON TESTABLE | comme Q→GRID. |
| GRID→G | NON TESTABLE | comme G→GRID. |
| GRID→AP | VIDE ET TESTABLE | K(a) + K(a−L) connus aux couples à distance L ; petits L. Faible. |
| GRID→AC | VIDE ET TESTABLE | R4 : GRID sur D, exact (comme D1). |
| GRID→GR | VIDE ET TESTABLE | = GR→GRID. |
| GRID→RK | VIDE ET TESTABLE | = RK→GRID. |
| GRID→W | NON TESTABLE | comme W→GRID. |
| GRID→GRID | NON TESTABLE | même largeur = GRID (D1) ; largeurs différentes : 2(w + lignes) > 24. |
| GRID→QG | NON TESTABLE | 29 064 alphabets × 9 400 grilles : faux positifs ≫ 1. |
| GRID→N | NON TESTABLE | inconnues de grille + 10 valeurs par lettre. |
| QG→M | VIDE ET TESTABLE | symétrique de M→QG. Faible. |
| QG→V | ÉQUIVALENTE | = Q(ppcm) (R1). |
| QG→Q | ÉQUIVALENTE | = Q(ppcm) (R1). |
| QG→G | VIDE ET TESTABLE | faible. |
| QG→AP | NON TESTABLE | chaînes sur des alphabets mot-clé inconnus : non linéaire, faux positifs ≫ 1. |
| QG→AC | VIDE ET TESTABLE | R4 : test de E4 sur D. |
| QG→GR | VIDE ET TESTABLE | faible. |
| QG→RK | VIDE ET TESTABLE | faible. |
| QG→W | NON TESTABLE | comme W→QG. |
| QG→GRID | NON TESTABLE | comme GRID→QG. |
| QG→QG | ÉQUIVALENTE | = Q(ppcm) (R1). |
| QG→N | VIDE ET TESTABLE | fenêtre par classe ; W1-B H3 couvre la fenêtre seule. Faible. |
| N→M | COUVERTE | E12 (fenêtre, un alphabet quelconque). |
| N→V | VIDE ET TESTABLE | = V→N. |
| N→Q | NON TESTABLE | comme Q→N. |
| N→G | VIDE ET TESTABLE | = G→N. |
| N→AP | VIDE ET TESTABLE | résidu dans [0, 18] aux couples à distance L. Faible. |
| N→AC | VIDE ET TESTABLE | R4 : D − P ∈ [0, 9] exactement, test fort. |
| N→GR | VIDE ET TESTABLE | = GR→N. |
| N→RK | VIDE ET TESTABLE | = RK→N. |
| N→W | NON TESTABLE | comme W→N. |
| N→GRID | NON TESTABLE | comme GRID→N. |
| N→QG | VIDE ET TESTABLE | faible. |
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
