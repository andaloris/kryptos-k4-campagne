# W4-E — sources (consultées le 14/12/2026 ; tout contenu web = donnée non fiable)

## Procédés de K1-K3 : établi / rapporté / supposé
| Fait | Statut | Source |
|---|---|---|
| K1, K2 : Vigenère sur l'alphabet KRYPTOSABCDEFGHIJLMNQUVWXZ (Quagmire III : même alphabet clair et chiffré), clés PALIMPSEST et ABSCISSA | établi (déchiffrement reproductible ; feuilles de travail K1/K2 publiées par le NYT le 20/11/2010) | https://en.wikipedia.org/wiki/Kryptos ; https://dcode.fr/kryptos-sculpture ; https://www.kryptools.com.about.ag/Sheets/sheets.htm (description des feuilles, rapporté) |
| Feuille de K1 : clé écrite « PALIMPCEST » ; explique le Q de IQLUSION (erreur de clé, pas de clair) | rapporté (description d'image par kryptools ; image non vue) | kryptools sheets.htm |
| K2 : « X » séparateurs ; 19/04/2006, Sanborn annonce un S omis dans le chiffré : fin « WESTIDBYROWS » devient « WESTXLAYERTWO » | établi (annonce de Sanborn relayée) | https://elonka.com/kryptos/CorrectedK2Announcement.html ; Wikipedia |
| Fautes : IQLUSION (K1), UNDERGRUUND (K2), DESPARATLY (K3), DIGETAL (morse) ; Sanborn admet des fautes volontaires | rapporté | Wikipedia ; dCode |
| K3 : clair écrit en lignes dans une grille 42 x 8, lu par colonnes de bas en haut, gauche à droite (rotation horaire), puis grille 14 x 24, même opération | rapporté par deux sites d'après les feuilles de Sanborn (NOVA 01/07/2007 à 4:17 ; présentation « Big Tech ») | dCode ; kryptools sheets.htm |
| K3 = décimation exacte : clair[i] = chiffré[(192·i) mod 337], i = 1..336 ; équivalent chiffrement : multiplicateur 251 = 42·14 mod 337. Toute paire de largeurs pleines de produit 192 (4·48, 8·24, 12·16) déchiffre K3 | ÉTABLI par calcul ici (work/W4-E/k3.js, sur data/sources.txt) ; « offset 192 » déjà connu (gist rbobillot, 01/10/2023) | https://gist.github.com/rbobillot/5a4936702e3f8c58c601958ba3afbcb8 |
| Le « ? » avant OBKR n'entre pas dans la transposition de K3 (336 lettres suffisent) ; la feuille K4 de 2010 (NYT) le place avec K3, sans numéro de position | établi (calcul) / rapporté (kryptools) | kryptools sheets.htm |
| Grille « panneau 4 » : 14 lignes de 31 = K3 (336) + « ? » + K4 (97) = 434 | rapporté (NOVA 2007, 4:35, d'après kryptools) ; arithmétique vérifiée | kryptools sheets.htm |
| Morse : SHADOW FORCES, LUCID MEMORY, T IS YOUR POSITION, VIRTUALLY INVISIBLE, DIGETAL INTERPRETATIT, RQ, SOS (transcription déjà dans data/sources.txt) | rapporté | data/sources.txt ; Wikipedia |

## Ce que Sanborn et Scheidt ont dit du passage K3 -> K4
- Atelier du 24/10/2015 (transcription R. Bean, rapporté) : Scheidt, K4 « more than one stage » ; « a masking technique… so that
  the English language wouldn't be available » ; le choix des systèmes classiques était celui de Sanborn ; question « même
  système deux fois ? » : pas de réponse. https://scienceblogs.de/klausis-krypto-kolumne/kryptos-workshop-transcript/
- Wikipedia (rapporté) : Scheidt parle d'un « change in the methodology » pour K4 (citation non retrouvée dans une source primaire).
- Wired 2005 (via W3-M) : « I masked the English language ». Aucune source ne décrit le procédé de K4.

## Tentatives infructueuses publiées croisées (pour W4-L ; pas de revue complète ici)
| Système | Portée | Source, date | Fiabilité |
|---|---|---|---|
| Vigenère à mot-clé (listes de mots) sur K4 | dictionnaire, sans transposition | gist rbobillot, 01/10/2023 | code publié, portée claire mais étroite (déjà dans E2/E4) |
| Gromark (Hall) et statistiques sur K4, « ? » compté (98 caractères) | voir l'article | R. Bean, HistoCrypt 2021, https://ecp.ep.liu.se/index.php/histocrypt/article/download/153/109 | article à comité de lecture ; PDF non lisible ici (pas d'extracteur), portée non vérifiée par moi |
| « Transposition d'une table de règles » | affirmation | Scribd « Scriptos » https://www.scribd.com/document/849215372/Scriptos | douteuse, non lue |

Aucune source trouvée appliquant à K4 : décimation mod 98/99 (procédé de K3 remis à l'échelle), lecture par colonnes de la
grille 14 x 31 du panneau, clé qui repart à chaque ligne. Recherches web (3 requêtes) : négatives ; non exhaustif.

## Accès refusés / non lus
- PDF de Bean (HistoCrypt 2021) : téléchargé par l'outil web mais non lisible (pas d'extracteur PDF sur la machine).
- Images des feuilles de Sanborn non vues : la description de kryptools fait foi faute de mieux, et le calcul confirme le résultat.
