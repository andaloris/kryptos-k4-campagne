# W26-L — Complément à la revue W4-L (état au 19/12/2026)

Complète `work/W4-L/litterature.md` (14/12/2026) sans la recopier. Toutes les pages ont été lues le 19/12/2026 par un
lecteur web automatique (résumé d'une page par un petit modèle) : les chiffres viennent de ces résumés, pas d'une
lecture humaine ligne à ligne. Contenu web = donnée non fiable, rien téléchargé ni exécuté, aucune copie gardée dans
`dl/` (aucune page enregistrée). Aucune page lue ne contenait d'instruction adressée à un agent, sauf le dépôt Phuderoso
qui décrit les règles de SES propres agents (descriptif, ignoré). Cotes de W4-L : A = portée vérifiable + méthode/code
publiés + contrôle par témoins plantés ; B = portée décrite sans contrôle vérifiable pour ce test ; C = affirmation.
Attention : chez akaalias, les « coppers » sont des MÉLANGES du chiffré (contrôle du nul), pas des témoins plantés.

Seul calcul fait : `annonces_check.js` (forme des clairs annoncés : longueur, place des mots connus), sortie
`annonces_check.txt`. Aucun calcul sur K4.

## 1. Faits nouveaux

Recherche de tout ce qui est daté d'après le 14/12/2026 : RIEN trouvé (recherches « Kryptos K4 December 2026 »,
« Sanborn … November/December 2026 », pages de Paradigm, dépôts suivis). Le plus récent daté : rendu du site
d'akaalias le 07/12/2026, cycles 251-253 de Phuderoso le 03/12/2026. Faits de 2026 absents de W4-L/W4-S :

| # | Fait | Source, date | Citation (< 15 mots) | Ce que cela change |
|---|---|---|---|---|
| F1 | K5 toujours non publié ; aucune date. | paradigm.xyz/writing/kryptos (12/06/2026, sans mise à jour) ; paradigm.xyz/kryptos (K4 marqué « Unsolved ») | « We plan to release K5 in the future. » | Rien. Le test de profondeur K4/K5 (W2-P3) reste en attente. |
| F2 | Règlement officiel : K4 sans prix, 1 $ par soumission via Stripe, aucun format de réponse fixé ; le sponsor « peut exiger » réponses, preuves, code ou rapports ; nombre d'essais non limité au-delà du prix ; pas de date de fin pour K4. | paradigm.xyz/kryptos-ctf/official-rules (concours ouvert le 12/06/2026) | « No prize will be awarded for K4 unless Sponsor expressly states otherwise. » | Rien pour la méthode. Rappel : seul l'utilisateur soumet. |
| F3 | Paradigm ne dit rien d'une publication de la MÉTHODE de K4 ni d'un « coding chart ». Le texte dit qu'un « Jim » a saisi le clair (sans nom de famille ; le contexte et ciphermuseum désignent Sanborn). | paradigm.xyz/writing/kryptos, relu le 19/12 | — | Rien. Aucune méthode n'est annoncée comme à venir. |
| F4 | ciphermuseum (vérifié au 26/10/2026) : le clair a été retrouvé dans des archives, ce n'est pas une solution cryptanalytique ; vente de l'archive 962 500 $ ; vérificateur non audité. | ciphermuseum.com/ciphers/kryptos.html | « K4 plaintext was recovered from archival papers in 2025 » | Rien (confirme W4-S). |
| F5 | NYT (12/06/2026), d'après un résumé de moteur : Sanborn cesse de répondre sur le fond aux courriels sur K4. | dnyuz.com (copie du NYT) : la page servie était une page d'accueil ; NON VÉRIFIÉ | — | Rien ; plus aucune indication à attendre de Sanborn. |
| F6 | akaalias/k4 : la page du dépôt annonce maintenant « 222 ways that don't work » (la veille citait 184) ; état « 198 experiments, 12 families » daté du 18/10 ; 290 expériences, 0 gardée, 284,4 h, rendu du 07/12/2026 ; dernière entrée du carnet le 19/11/2026 (0286-0290). | github.com/akaalias/k4 ; alexisrondeau.me/k4 ; results.tsv | « we've found 222 ways that don't work » | Rien de neuf après 0290 : W4-L avait lu jusqu'à 0290. Les entrées non reprises par W4-L sont en partie 2. |
| F7 | keithadler/kryptos : carte de ce que les 24 lettres excluent, état au 29/09/2026, 21 témoins plantés dans `verify.py`. | github.com/keithadler/kryptos, SEARCH.md | « No solution here. » | Négatifs nouveaux (partie 2), aucun n'entame une piste ouverte chez nous. |
| F8 | solvekryptos.com : l'auteur écrit que ses versions antérieures disaient K4 résolu et qu'elles ont été révisées ; « reconstruction » ; 37 positions sur 97 restent calculées à rebours depuis le clair (45 avant juin-juillet 2026). | solvekryptos.com | « Earlier versions of this site described K4 as solved. » | Rien (voir partie 4). |
| F9 | Phuderoso/kryptos-case-files : cycles 229-254 (21/11 au 03/12/2026), postérieurs au relevé de W4-L (cycle 228). | github.com/Phuderoso/kryptos-case-files | — | Négatifs nouveaux (partie 2). |
| F10 | Prépublication auto-éditée « Definitive Plaintext Solution … of Kryptos K4, 2026 » (M. Salcedo Novoa, academia.edu). | academia.edu (403) ; titre et extrait de moteur seulement | — | Rien (partie 4, non vérifié). |
| F11 | Aucune prépublication arXiv ou ePrint sur K4 trouvée en 2026 ; ePrint 2026/718 toujours 403. | recherches du 19/12 | — | Rien. |

Aucune déclaration nouvelle de Sanborn, de Scheidt ou de Paradigm sur la méthode. Aucun fragment de clair en plus.

## 2. Tentatives publiées non recensées par W4-L (numérotées à partir de 32)

Colonne « Nous » comme W4-L : R = recoupe une exclusion ; X = l'étend ; ! = nuance ; — = hors de nos exclusions.
« Témoins » = témoins plantés retrouvés / plantés (mélanges seuls = « mélanges »).

| # | Système | Portée | Méthode | Cribs | Témoins | Source, date (lu le 19/12) | Cote | Nous |
|---|---|---|---|---|---|---|---|---|
| 32 | Clé périodique, progressive, autoclé (chiffré et clair, tout décalage) ; 8 familles de tableau | p 1-26 ; progressive p <= 26 ; autoclé lags 1-96 | exact | position | 21 témoins globaux, par test non dit | keithadler SEARCH.md, 29/09/2026 | B | R E2/E5 |
| 33 | Colonnes tous ordres, 3 lectures, clé avant/après | w 2-11 exhaustif (44 M ordres) ; w 12-14 « élagué exhaustif » (2,9e9 / 2,1e10 / 2,76e11 nœuds), clé 1-26 | exhaustif / élagué | position | élagage contrôlé contre force brute en w 7 seulement | keithadler | A (2-11) / B (12-14) | R E6/E10/E15 |
| 34 | Colonnes à mot-clé + clé périodique | w 12-30 ; 115 k mots, noms, phrases ; 287 M combinaisons | recherche (exhaustive sur liste) | position | non dit | keithadler | B | X L2 (largeurs à mot-clé 12-30) |
| 35 | Rotation de grille façon K3, une ou deux grilles, toute paire de largeurs | 30 M combinaisons | recherche | position | non dit | keithadler | B | R E22 |
| 36 | Clés courantes (K1-K3, côté gauche, tableau ; Carter t. 1-3, KJV, textes américains, Poe), tolérance aux fautes | 149 M décalages ; alphabet inconnu pour K1-K3 (141 k) | exact / recherche | position | Carter planté avec 2 fautes : 22/24 | keithadler | B (A pour Carter) | R E7/E13/E17 |
| 37 | Flux de chiffres (Gronsfeld, type Gromark, décalages 0-9) | A-Z, KRYPTOS, alphabets de dictionnaire | recherche d'alphabet | position | non dit | keithadler | B | R E12/E21 |
| 38 | Hill 2x2, 3x3, 4x4 (A-Z et KRYPTOS) | exact ; 4x4 non testable à 2 calages | exact | position | non dit | keithadler | B | R E14 |
| 39 | Trifide, cube libre 3x3x3 | p 2-24, tous calages (299 cas) | exhaustif | position | non dit | keithadler | B | X |
| 40 | Quagmire I-IV à alphabets libres ; deux clés périodiques empilées (a <= b <= 26) | III Vigenère mort p 1-26, Beaufort ouvert p 13 et 18 ; deux clés : 932 paires testables mortes | exact (algèbre mod 26) | position | non dit | keithadler | B | R E3/E4/E57 |
| 41 | Recuit noté en anglais, Quagmire I (p 13,16,20,24), II (p 13,16) | — | recuit | non (score) | 88-97 lettres sur 97 retrouvées | keithadler | A (puissance montrée) | R E4 |
| 42 | Lettre fausse ou 1-3 lettres ajoutées/perdues sur clés périodiques, progressives, courantes | 580 survivants contre 516 attendus | exact | position | non dit | keithadler | B | R E69/E74/E79 (familles simples) |
| 43 | Clé avant ET après une transposition (V-T-V) | 844 lectures (4 lectures de colonnes à chaque largeur 2-96, règle K3 i->b·i mod 97, directes et inverses) x 169 paires de périodes 2-14 x 8 réglages ; 1 141 088 | exact (union-find) | position | mélanges (10) seulement | akaalias 0161, 16/10/2026 | B (pas de témoin planté décrit) | X (A-T-A, ordres naturels) |
| 44 | T-V-T : transposition, clé périodique, transposition | 844 lectures (même bibliothèque), 712 336 paires ordonnées, p 1-26, 8 tableaux ; rien de vivant sous p 20 | exact | position | mélanges (10) seulement | akaalias 0160, 16/10/2026 | B | X (T-A-T, ordres naturels) ; R E65/E82 en partie |
| 45 | Trois étages de transposition (au moins un à mot-clé, 131 mots du thème, largeurs 2-24 ; 92 lectures simples) + clé périodique avant ou après | 20 370 476 routes, p 1-26, std/KRYPTOS ; rien sous p 20 | exact | position | mélanges (10) seulement | akaalias 0162, 16/10/2026 | B | X |
| 46 | Code-poème SOE : double colonnes (même clé ou deux) + clé périodique avant/après | 3 063 clés-phrases (K1-K3, Morse, 5-40 lettres), 6 092 cartes, p 1-26, 8 tableaux | exhaustif | position | mélanges (15) seulement | akaalias 0190, 17/10/2026 | B | X E16 (clés de phrase) |
| 47 | Trifide, cube libre | p 16-97, tout calage (4 633 réglages) ; prolonge 0040 (p 2-15) | exhaustif (union-find + retour arrière) | position | 1 cube planté retrouvé (p 30) | akaalias 0185, 17/10/2026 | A | X |
| 48 | Grille tournante 10x10, 25 trous, deux sens, cases vides au début ou à la fin, lecture par lignes ou par colonnes + clé (libre 1-6 lettres, ou mot 7-28 lettres sur 200 563 mots, 24 conventions), avant ou après | 4^25 cartes par procédure ; 38,5 M réglages de mots par texte | exhaustif (élagué) | position | 4/4 grilles plantées, 16/16 cartes | akaalias 0199, 0201, 20/10/2026 | A | X (Fleissner « bloqué » chez W4-L ; colonne FLEISS de notre carte) |
| 49 | Gromark-type à alphabet libre | 445 règles, 2,34e11 amorces ; base 26 lag 6-7, bases 2-16 lag 7-8, base 10 lags 9-10 | exact | position | 3/3 plantés | akaalias 0262, 30/10/2026 | A | X E12/E21 |
| 50 | AMSCO p 23 (excès de 0114) | 200 mélanges, clés forcées lues | exact + lecture | position | non dit | akaalias 0263-0266 | B | — (excès expliqué par le nombre de réglages) |
| 51 | Somme de trois mots-clés ; alphabet mot-clé côté clair, chiffré ou les deux + clé = mot du thème + mot de dictionnaire | 14,1 M réglages ; 5 100 tableaux | exact | position | 8/8 par forme | akaalias 0248, 28/10/2026 | A | X (triplets à tableau mot-clé, listes de mots seulement) |
| 52 | Clé « coordonnée » 2D : clé de colonne a[c] + clé de ligne b[r] LIBRES sur une grille de w colonnes, derrière 165 065 transpositions, KA/A-Z, Vig/Beau/var, clé avant ou après | ~1,55e9 configurations ; directe sur 264 tableaux thématiques | exact (union-find) | position | 5/5 testables (1 aveugle) | Phuderoso cycle 77, 04/11/2026 | A | X (B11 en partie) |
| 53 | Disque d'Alberti tournant à chaque W gravé, sub-puis-trans et trans-puis-sub | 165 065 transpositions, d 1-25 | exact | position | 6/6 | Phuderoso cycle 107, 05/11/2026 | A | — |
| 54 | Vigenère p k1, Hill n, Vigenère p k2, directe et derrière les 165 065 transpositions | n 2-4, k <= 12 (n 2) | exact mod 2 et 13 | position | 10/10 | Phuderoso cycle 156, 08/11/2026 | A | X E14/E76 |
| 55 | Double colonnes thématiques | 16 928 lignes ; 136 paires de périodes | exact | position | non vérifié | Phuderoso cycles 195-196, 09/11/2026 | B | R L3 |
| 56 | Colonnes tous ordres w 9-10 (9!, 10!), w 11 par tranches de π[0] | une lettre fausse tolérée ; p 1-17 exclus, w 11 p 18 exclu pour π[0] 0-1, « insuffisant » ailleurs | exact | position | non vérifié | Phuderoso cycles 219-220, 225, 228 | A (W4-L ligne 22 en partie) | R E6/E10 |
| 57 | Flux de suites arithmétiques multipliées (a 3-11), suites « audioactives », flux 27 cellules (Z3³, mod 27) avec périodique et autoclés, suites nommées (boussole, éléments) en clé courante | 20 860 fenêtres x 3 formes ; 6 810 ; 2,73e6 ; 67 128 ; une erreur tolérée | exact | position | 20/20 à chaque cycle | Phuderoso cycles 234, 239, 242, 251 (22/11 au 03/12) | A | X (familles hors de notre carte) |
| 58 | Gromark à deux alphabets libres, L 2-8, derrière les 165 065 transpositions et décimations | — | exact + étape anglaise | position | non vérifié | Phuderoso, carte du dépôt (cycle 251 selon la carte) | B | ! même verdict que nos zones : « INSUFFICIENT-DISCRIMINATION » |

Note sur Phuderoso 229-254 : la carte du dépôt (début de page) et les entrées détaillées (fin de page) ne donnent pas
le même contenu pour un même numéro (ex. 234 : « grilles définies par un ordre, 150 599 permutations, p <= 23 » dans la
carte, « suites arithmétiques multipliées » dans l'entrée ; 251 : Gromark dans la carte, suites nommées dans l'entrée).
Les lignes 57 suivent les entrées détaillées ; les lignes de la carte seule (grilles 150 599, repli 14x7, Gromark à deux
alphabets, repli à 98 cases avec 26/26 témoins) sont NON VÉRIFIÉES en détail.

Total ajouté : 27 lignes (32-58). A = 10 (41, 47, 48, 49, 51, 52, 53, 54, 56, 57) ; B = 17 (dont 33, cotée A
pour w 2-11 et B pour w 12-14, et 36, B avec un sous-test A) ; C = 0 (les annonces sont en partie 4).

### « Non atteint » de W4-L, réessayé une fois le 19/12
| Ligne de W4-L | Résultat |
|---|---|
| Résumé NSA « KRYPTOS SUMMARY » (media.defense.gov) | 403 de nouveau. Non atteint. |
| Bauer, Link, Molle, Cryptologia 2016 | 403 (tandfonline). Seul ciphermuseum le résume : hypothèse « Hill » tirée d'une lettre L du tableau, aucune tentative avec portée. |
| ePrint IACR 2026/718 | 403 de nouveau. Non atteint. |
| zeyeteam-debug/kryptos-k4-eliminations | 404 de nouveau. Non atteint. |
| kryptos.yak.net (Gillogly 2004) | connexion refusée. Non atteint. |
| groupe Kryptos groups.io ; journal « closing » de Phuderoso | non réessayé pour groups.io (archives sur inscription) ; Phuderoso : pas de clôture visible, cycles jusqu'à 254 (lignes 52-58). |
| Fin du NOTEBOOK akaalias | relu : dernière entrée le 19/11/2026 (0286-0290), déjà vue par W4-L. Des entrées antérieures non reprises par W4-L sont lues dans les dossiers d'expérience (lignes 43-51). |
| Paradigm « writing/kryptos » | LU cette fois (F1, F3). |
| aiweekly (Decipher, M. Green) | non réessayé faute d'adresse fiable. Non atteint. |
| SartajBhuvaji/kryptos-benchmark ; Elonka Dunin | non réessayés (rien à recenser selon W4-L). |

## 3. Recoupement avec nos restes

Rang (b) de `work/W20-C/carte_v2.md` et zones « non discriminantes ».

| Piste | Négatif publié le plus proche (cote) | Verdict |
|---|---|---|
| A-T-A colonnes à mot-clé w 9-17 | akaalias 0161 (B) : clé avant ET après, mais ordres NATURELS (4 lectures, w 2-96) et règle K3, p 2-14. keithadler 34 (B) : mot-clé w 12-30 avec UNE clé. | Publié en partie : ordres naturels seulement. Ordres à mot-clé w 9-17 avec clé des deux côtés : rien. |
| B11 clé 2D de la sculpture après une transposition | Phuderoso cycle 77 (A) : clé de colonne + clé de ligne libres (couvre toute lecture additive d'un tableau à (ligne, colonne)), derrière 165 065 transpositions, 5/5 témoins. akaalias 0184 (routes sur la plaque + périodique) et 0237 (B, non vérifié). | Publié en partie : couvert si notre clé 2D est additive et si nos transpositions sont dans la banque de 165 065 de Phuderoso (à comparer avant de lancer). Clé 2D non additive : rien. |
| ordre (AC,T,V) de E61 | Phuderoso cycle 28 (W4-L 19, A) : autoclé derrière 165 065 transpositions, sans 3e étage. akaalias 0163 : autoclés + double colonnes w 7 (non vérifié). | Rien de publié pour les trois étages. |
| RK + V + T (A-A-T) | Phuderoso cycle 22 (W4-L 19, A) : clé courante derrière transpositions, sans clé périodique ajoutée. | Rien de publié. |
| bifide/trifide ou Playfair + clé libre p 4-5 | Trifide seul, cube libre : akaalias 0040/0185 p 2-97 (A), keithadler p 2-24 (B), Phuderoso 231 deux cubes (non vérifié). Bifide/Playfair : exclus par argument de structure (26 lettres, K->K en 74) chez akaalias et keithadler, argument qui ne vaut plus si une clé est ajoutée APRÈS. | Publié en partie : trifide sans clé ajoutée. Avec clé libre p 4-5 : rien. |
| A-T-A Myszkowski et AMSCO w <= 8 | akaalias 0111/0114 (A) : Myszkowski (171 995 mots) et AMSCO (mots, 3-15 colonnes), clé p 1-26 d'UN côté. Phuderoso 44-53 (A) : Myszkowski w 3-8. | Publié en partie : une seule clé (A-T ou T-A). A-T-A : rien. |
| A-T, T-A Myszkowski w 9-10, AMSCO w 9-12 | akaalias 0111/0114 : clés de dictionnaire seulement ; Phuderoso : mots thématiques jusqu'à w 18. | Publié en partie : clés tirées de listes de mots. Motifs quelconques : rien. |
| A1-v2 triplets à tableau mot-clé (QG) | akaalias 0244-0250 (A pour 0248) : deux alphabets mot-clé de dictionnaire + mot-clé ; trois mots sommés ; Phuderoso 239/248 (non vérifié). | Publié en partie : clés et alphabets tirés de listes de mots ; triplets à périodes libres sur tableau mot-clé : rien. |
| T-A-T colonnes à mot-clé du dictionnaire | akaalias 0160 (B) : T-V-T sur ordres naturels et règle K3 (712 336 paires), p 1-26. akaalias 0162 : trois transpositions puis une clé (autre ordre). | Publié en partie : ordres naturels seulement. Paires de mots-clés de dictionnaire : rien. |
| colonnes libres w 19-30 | keithadler 34 (B) : ordres à MOT-CLÉ w 12-30. Phuderoso 109/113 (A) : tous ordres w 13-21 si p divise w. | Publié en partie : ordres à mot-clé, et p | w jusqu'à 21. Ordres libres : rien. |
| doubles colonnes 9-14 | Phuderoso 52 (A) : ordres à mot-clé w 4-14 ; cycle 5 (B, recuit sans témoin) ; akaalias 0190 (code-poème). keithadler range la double à mot-clé dans « pas encore cherché ». | Publié en partie : ordres à mot-clé. Ordres libres w 9-14 : rien d'exact. |
| E70 (masque + clé p 6-7 + Gromark) | Barneyjm L1 : masque + périodique sans Gromark. | Rien de publié. |
| E75 C5 (deux clés + pas + Gromark) | keithadler 40 : deux clés empilées sans pas ni flux. | Rien de publié. |
| E77 lags 7-9 (masque puis autoclé + flux) | keithadler 32 : autoclé tout lag, sans masque. | Rien de publié. |
| E80 ARR, ARG, AGG (trois flux) | — | Rien de publié. |
| E83 AAG, ARR, ARG, AGG avec lettre perdue | keithadler 42 : lettre perdue sur familles à une clé seulement. | Rien de publié. |

Conclusion : aucune piste du rang (b) n'est « déjà publiée, ne pas lancer ». Deux recoupements à vérifier avant de
dépenser des heures : B11 contre Phuderoso cycle 77 (A), et la colonne FLEISS de la carte contre akaalias 0199/0201 (A).

## 4. Annonces de solution (affirmations NON VÉRIFIÉES, aucune n'est reprise comme un fait)

| Annonce | Statut donné par l'auteur aujourd'hui | 97 lettres ? | EASTNORTHEAST en 21-33 / BERLINCLOCK en 63-73 | Méthode reproductible ? |
|---|---|---|---|---|
| solvekryptos.com (Lacy, 2025-2026) | « reconstruction » ; les versions antérieures disant « résolu » sont révisées ; 37 positions calculées à rebours depuis le clair | oui (97) | oui / oui (annonces_check.txt) | Non : cartes auxiliaires déduites du clair, donc le chiffré est redonné PAR CONSTRUCTION ; script lié non exécuté (règle 2). Contrôle de reproduction sans objet. |
| ElodineOfficial/KryptosK4 | travail en cours (« Update 7/23 », étapes 4 et 6 « spéculatives » / « à réécrire ») | non : deux fragments de 24 lettres | non (BERLINCLOC dans le fragment 1 à un index sans rapport ; pas de place donnée) | Non (étapes incomplètes). |
| Salcedo Novoa, academia.edu, 2026 | « Definitive Plaintext Solution » (titre) ; transpositions à 14 colonnes, « phase-padding » | non vérifié (page 403) | non vérifié | non vérifié |
| Klepp 2025 | corrections par position ajustées aux cribs (kryptos.today, 16/05/2026) | — | — | Non. |
| Sleight-of-Mind 2025 | retirée par l'auteur en juillet 2025 (kryptos.today) | — | — | Non. |

Aucune méthode complète (clé et procédé indépendants du clair) n'est publiée : aucun contrôle de reproduction n'a été
lancé. Le clair de solvekryptos a été recopié via le lecteur automatique : il peut contenir une erreur de copie.

## Non atteint (19/12/2026)
- media.defense.gov KRYPTOS SUMMARY (403) ; tandfonline Bauer et al. 2016 (403) ; eprint.iacr.org 2026/718 (403) ;
  academia.edu Salcedo Novoa (403) ; smithsonianmag.com, blog du 17/02/2026 sur les journalistes (403).
- zeyeteam-debug/kryptos-k4-eliminations (404) ; kryptos.yak.net (connexion refusée).
- NYT du 12/06/2026 (copie dnyuz : page d'accueil servie) ; groups.io ; aiweekly.
- Phuderoso : contenu détaillé des cycles 237-238, 246-250, 252, 254 (hors des extraits lus) ; écart entre la carte et
  les entrées pour 229-254. akaalias : expériences 0184, 0237, 0163, 0244-0247, 0249-0250 non ouvertes une à une.
- postrv/kryptos-rs : aucune expérience décrite (rien à recenser).
