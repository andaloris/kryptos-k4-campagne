# W9-E : empilement guidé par les curiosités. Plan déclaré AVANT tout calcul sur K4

Demande de l'utilisateur (16/12, 23:5x) : « essaie de bâtir une stratégie autour des curiosités que tu as trouvées, surtout
la dernière. Il peut y avoir un empilement, non ? »

## Ce que valent les curiosités, une par une
| Curiosité | Ce serait la trace de | Hasard |
|---|---|---|
| C1 : 5 doublets sur 6 en position 5 mod 7 ; bigrammes verticaux en largeur 21 | un étage de période 7 (ou 21) | 1/4 corrigé |
| C3 : en Beaufort standard, clé concentrée autour de K | un étage miroir + un étage de faible amplitude | 5 à 11 % |
| R donne P à 38 de distance ; K4 faisable en période 19 et 38 quand 0 à 1 mélange sur 20 l'est | un étage de période 19 ou 38 | environ 5 % |
| S reste S (33) et K reste K (74) | (tue le tableau exact de K1) | 24 % |
| La dernière : alphabet chiffré libre, période 20, note -5,13 | rien : un mélange de K4 fait -5,17 | bruit |

## Principe
Dans un empilement, chaque étage laisse une trace abîmée par les autres. Une curiosité seule ne vaut rien. Deux
curiosités expliquées par UN empilement simple, cohérent sur les 24 lettres connues, vaudraient beaucoup.
Règle : on ne juge jamais un empilement à la lisibilité obtenue par optimisation (plus d'étages = plus de liberté =
du faux anglais garanti). On juge par (1) la cohérence exacte aux 24 lettres, (2) une prédiction vérifiée ailleurs,
(3) la comparaison aux mélanges de K4.

## Marche 1 (ce plan) : deux clés périodiques superposées, clés LIBRES, toutes les paires de périodes
Hypothèse : K4 = deux étages alignés à clé périodique, périodes p1 et p2 (1 à 52), clés quelconques.
- Étage : tableau standard ou KRYPTOS ; forme somme (sortie = entrée + clé) ou miroir (sortie = clé - entrée).
- Même tableau aux deux étages : 2 tableaux x 2 flux (différence, somme), paires non ordonnées.
- Tableaux différents : 2 ordres x 4 combinaisons de formes, paires ordonnées.
- Trou visé : E5 ne couvre que p1 + p2 <= 19 ; E2 ne couvre que le ppcm <= 52. Une paire comme (7, 19), ppcm 133, ne
  se répète jamais dans 97 lettres : aucune périodicité visible, ce qui collerait avec E11.
- Paires désignées par les curiosités, déclarées ici avant calcul : {7,19} {7,38} {7,20} {7,21} {14,19} {19,20} {19,21}.

Test : exact, par propagation. Inconnues = rangs de clé touchés par les lettres connues (N). Vérifications =
24 - N + composantes (même tableau) ou 24 - N (tableaux différents). Une case est testée si elle a au moins une
vérification ; elle compte comme discriminante à partir de 3.
Essais prévus : environ 27 000 cases x 201 textes (jeu de base) + 26 autres jeux x 21 textes. Quelques minutes, 1 fil.
Faux positifs attendus : somme des 26^(-vérifications) ; mesurés sur 200 mélanges de K4 (work/W6-F/melanges.txt).
Jeux de lettres connues : les 27 de work/W6-F/jeux.json (base, une lettre retirée, bloc 2 décalé de -1 ou +1).
Témoins (chiffreur séparé : chiffre2p.js) : 4 justes, 2 avec une lettre connue fausse, 1 avec indice de clé décalé.
Contrôle interne : avec p1 = 1 on doit retrouver E2 (aucune période discriminante cohérente).
Alerte : une case à 3 vérifications ou plus cohérente pour K4, absente des mélanges, ET dont les lettres fixées hors
des blocs connus se lisent en anglais. Sinon : rang de K4 parmi les mélanges, et c'est tout.

## Marches suivantes (non lancées, à déclarer séparément)
2. Familles d'empilement trop libres pour le test exact : simuler chaque famille avec des clés au hasard et compter
   combien de fois elle reproduit les curiosités ensemble (rapport de vraisemblance contre le hasard).
3. Recherche notée par la langue, seulement sur la famille qui sort de la marche 2, avec le bruit mesuré sur mélanges.
Plan ecrit a 00:04 le 17/12/2026 (horloge de la machine), avant tout calcul sur K4.
