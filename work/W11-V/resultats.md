# W11-V : audit à l'aveugle, second lot (huit exclusions), 17/12/2026, 15:53-16:02 (horloge machine)

Méthode (celle de W10-V) : chiffreur écrit d'après le texte du brief et de la fiche (chiffre_<ID>.js), figé, secrets datés
(secrets_<ID>.txt) avant toute lecture du plan ou du code de la piste ; solveur existant NON modifié, lancé en place avec
sorties dans work/W11-V/<id>/ (W7-C streams.js et linear.js, W9-B b_mask.js, b_qg.js, b_q.js, W8-A a23.js et a4.js,
W7-M balayage.js, W7-H h_lib.js par un lanceur e32/run_h.js), ou copié quand il lit/écrit dans son dossier
(W6-R cle_courante.exe + textes.txt dans e29/, code/layers.py copié tel quel dans e5/ et appelé par e5/run_layers.py
sous WSL). Aucune ligne de solveur changée. Aucun calcul sur K4. Clairs : work/W4-G/clairs.txt.

## Tableau
| Excl. | Texte planté (secret) | Verdict |
|---|---|---|
| E34 (W7-C T1) | T1 clé courante pt:K3@192 Beau KRY puis périodique p24 Vig KRY | RETROUVÉ (base, bon ordre et bonnes formes) |
| E34 T1 | T1s tableaux mixtes : ct:K2@28 Var std puis p11 Beau KRY | RETROUVÉ (clair complet, -4,23) |
| E34 (T3) | T2 tab:anti_body_rev@140 Var KRY puis masque côté chiffré | RETROUVÉ (X>M KA Var, base) |
| E40 (W9-B B2) | T1 masque puis QIII HOODWINK, p9 (bord) | RETROUVÉ (base, lfp 7,1) |
| E40 (B10) | T2 QI Beaufort, UNDERVALUE à l'envers, p14 (bord), d12 | RETROUVÉ (base, lfp 14,1) |
| E3 | T1 alphabets libres p50 | HORS PORTÉE (programme d'origine introuvable ; remplaçant p<=48) |
| E3 | T1b p45, T2 p7 | RETROUVÉS par le remplaçant (W9-B b_q.js B3, d = 0) |
| E5 | T1 autoclé claire L42 Beau KRY | RETROUVÉ par le remplaçant W7-C T4 (AP>V KA s=1 h=-1 L42 p1, lfp 14,1) |
| E5 | T2 deux couches p8 Vig std + p11 Beau KRY | RETROUVÉ par code/layers.py (clés exactes) |
| E36 (W8-A A2) | T1 RK ct:K3@14 Var std puis AC L68 (bord) Vig KRY | RETROUVÉ (6 équations, lfp 8,5) |
| E36 A2 | T1s AC d'abord (sur sa propre sortie) L20, puis RK | RETROUVÉ (ordre AC>RK, 24/24) |
| E36 (A4) | T2 AP L3 Beau KRY puis AC L40 Beau KRY | RETROUVÉ (8 vérifications) |
| E33 (W7-M) | T1 tableau entier dr-18 dc0, std C+P | RETROUVÉ (24/24) |
| E33 | T2 panneau K1+K2, miroir, KRY/KRY, clé lue en std, P-C | RETROUVÉ (24/24) |
| E32 (W7-H) | T1 bloc 1 progressive p6 (KRY/std C+P), bloc 2 périodique p9 (n-2) | RETROUVÉ sur chaque bloc |
| E32 | T2 bloc 1 QIII ERRONEOUSLY p5, bloc 2 autoclé chiffrée L70 | RETROUVÉ sur chaque bloc |
| E29 (W6-R) | T1 clé indexée par le clair, Beau KRY, colonnes w8 | RETROUVÉ (ordre exact) |
| E29 | T2 clé indexée par le chiffré, Var std, morse inversé, w5 | RETROUVÉ (seul passage 24/24) |

Bilan : 19 textes, 18 retrouvés par le solveur de la piste ou un remplaçant (3 par un remplaçant), 1 hors portée (E3 p50), 0 manqué dans la
portée. Aucune erreur de convention : les lectures alternatives plantées (tableaux mixtes E34, autoclé sur la sortie
intermédiaire E36, clé lue en std sur tableau KRYPTOS E33, miroir) sont couvertes.

## Limites de portée et constats
1. E3 : le programme d'origine (avant la campagne) n'existe plus sur le disque. Le test « bijection par rang » existe dans
   W9-B (b_q.js B3, d = 0) et W9-Q, pour p <= 48 : témoins p7 et p45 retrouvés. Les périodes 50 (et 49-52) ne sont
   vérifiables par aucun programme présent. La liste exacte des périodes mortes de E3 n'a pas été recomptée (ce serait un
   calcul sur K4 ; b_q.js B3 à d = 0 seul, moins d'une seconde, le ferait pour p <= 48).
2. E5 : programmes d'origine de l'autoclé et de la clé progressive introuvables (code/prog_scan.py n'est qu'un score
   partiel) ; autoclé vérifiée par le remplaçant W7-C T4 (p = 1). Clé progressive seule et « Vigenère + alphabet masque »
   de layers.py : non audités ici (déjà couverts plus largement par E20).
3. E5 deux couches (code/layers.py) : chaque période <= 13 (range(1,14)) ET seuls les systèmes à au moins 6 contraintes
   sont signalés ; « p1+p2 <= 19 » du brief est donc plus large que le programme. Sans effet aujourd'hui : E39 couvre
   toutes les paires p <= 52 à 3 vérifications ou plus.
4. E40 B2 : pour le témoin, 11 856 des 58 128 alphabets sont cohérents à p9 (lfp affiché 7,1 chacun) : les alphabets
   mot-clé à même ordre de queue sont équivalents ; le lfp par alphabet surestime la sélectivité de la liste. K4 et les 20
   mélanges ont 0 à p9 : la conclusion « mort » tient.
5. E34 T1 p24 et E36 A2 L68 : retrouvés mais le clair n'est pas fixé entièrement (rangs de clé ou amorce libres), comme
   déclaré par les pistes.

## À refaire (proposition, décision à la session principale)
- E3 recompté sur K4 avec b_q.js B3 à d = 0 (secondes) pour confirmer la liste de périodes du brief jusqu'à 48 ;
  p 50 : 10 lignes de code (test de bijection par rang), témoins compris, quelques minutes.

## Écarts au plan
- E3-T1 (p50) dépasse le seul solveur présent : ajout d'un témoin T1b (p45, chiffre_E3_sup.js, secret daté 15:56:42).
- Solveurs de remplacement pour E3 et l'autoclé de E5 (programmes d'origine introuvables) : à lire comme audit de ces
  programmes, pas de l'exclusion d'origine.
- 19 textes au lieu de 16 (trois lectures supplémentaires) ; avancement_audit.txt garde le dénominateur 16 demandé.
