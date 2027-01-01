# Campagne Kryptos K4

Recherche de la **méthode** de chiffrement de Kryptos K4, menée en décembre 2026 avec Claude (Anthropic) : une
session principale qui arbitre et vérifie, des sous-agents qui codent et lancent les calculs.

**Résultat : aucune solution.** Aucun candidat n'a passé le critère de la campagne (les 24 lettres connues justes
ET les 73 autres lisibles en anglais). Ce dépôt publie des résultats négatifs : ce qui a été testé, dans quelle
portée exacte, avec quels contrôles. Rien n'a été soumis au vérificateur de Paradigm.

État au 26/12/2026 : 28 vagues faites, 90 fiches, exclusions E1 à E87. La campagne est en attente d'un fait
nouveau (publication du chiffré de K5, indice de Sanborn, méthode publiée).

## Par où commencer

| Fichier | Contenu |
|---|---|
| `K4_BRIEF.md` | Données fixes, exclusions E1 à E87, curiosités, résultats négatifs publiés par d'autres (en anglais) |
| `results/` | 90 fiches, une par piste : hypothèse, portée exacte, essais comptés, témoins, verdict |
| `historique.txt` | Une ligne par piste close : `date;ID;verdict;texte` |
| `CLAUDE.md` | Protocole de la campagne et règles de rigueur |
| `code/` | Testeurs de départ (`k4.c` : transposition x clé périodique) |
| `work/<ID>/` | Programmes de chaque piste et leurs sorties de moins de 1 Mio |
| `work/W<n>-V/` | Vérifications de la session principale : recomptages séparés, témoins plantés, consignes |
| `data/sources.txt` | Textes de la sculpture sous les formes utilisées comme clés candidates |
| `SOURCES.md` | Sources externes consultées ou téléchargées |
| `NON_PUBLIE.tsv` | Fichiers du dossier d'origine absents du dépôt : chemin, octets, raison |

## Règles de rigueur

- Hypothèse et portée déclarées avant le calcul ; essais comptés.
- Tout programme est validé sur un chiffré-témoin planté avant d'être utilisé sur K4.
- Un « hit » = les 24 lettres connues justes ET le reste lisible en anglais. Sinon c'est une curiosité, donnée
  avec sa probabilité par hasard.
- Un négatif propre est un résultat. Un clair deviné n'est jamais présenté comme une solution.

## Ce qui n'est pas dans le dépôt

Le détail est dans `NON_PUBLIE.tsv` ; la sélection est faite par `work/PUB/selection.sh`, la copie publiée par
`work/PUB/exporte.js`.

- Les sorties brutes de calcul de plus de 1 Mio (291 fichiers, 2,2 Gio) : les programmes publiés les régénèrent.
- Les textes téléchargés chez des tiers (livres, article, pages web, listes de mots) : cités dans `SOURCES.md`.
- Les exécutables compilés, les fichiers temporaires et les copies de sauvegarde du brief.
- Le journal de bord de la campagne.

Dans les documents et les programmes, « l'utilisateur » (« the user » en anglais) désigne l'auteur de la
campagne. Son nom d'utilisateur Windows et le nom de sa machine ont été remplacés par `utilisateur` et
`pc-utilisateur` ; rien d'autre n'a été modifié.

## Pour rejouer un calcul

- Machine d'origine : Windows 11, Ryzen 5 5600 (12 fils), Radeon RX 6700 XT. Voir `env.json`.
- Outils : Node.js 24, C# (`csc.exe` de Windows), Python 3 sous WSL.
- Des lanceurs des vagues 2 à 24 citent en dur le chemin d'origine (`C:\Users\utilisateur\Desktop\k4-campagne`) :
  le corriger avant de les relancer.
- Les programmes qui lisent un texte téléchargé l'attendent dans `work/<ID>/dl/` (voir `SOURCES.md`).

## Crédits et contact

Campagne menée par Loris ([@andaloris](https://github.com/andaloris)) avec Claude (Anthropic).

Pour une question, une erreur relevée ou une piste : ouvrir un ticket sur
https://github.com/andaloris/kryptos-k4-campagne/issues

## Licence

Les programmes et les documents de ce dépôt sont sous licence MIT (voir `LICENSE`). Les textes de la sculpture
Kryptos restent l'œuvre de Jim Sanborn ; les sources de tiers citées dans `SOURCES.md` gardent leurs propres
conditions.
