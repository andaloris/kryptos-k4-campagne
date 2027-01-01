# Campagne K4 — protocole pour Claude Code sur pc-utilisateur

Objectif : trouver la MÉTHODE de chiffrement de Kryptos K4. Issue la plus probable de chaque expérience : rien.
Un négatif propre est un résultat. Ne jamais présenter un clair deviné comme une solution.

Lis d'abord `K4_BRIEF.md` (données fixes, exclusions E1-E9, règles de rigueur), puis `JOURNAL.md` et `results/`.
Ne refais rien de ce qui est déjà exclu.

## Organisation (optimisée pour un abonnement Max)
- Session principale : Opus ou Sonnet, PAS Fable (limite hebdomadaire séparée, consommée plus vite). Elle arbitre,
  vérifie et tient `JOURNAL.md` ; elle ne fait pas le calcul.
- Sous-agents : Opus pour les pistes ouvertes (recherche, hypothèses), Sonnet pour coder et lancer un test spécifié.
  Trois au maximum en parallèle. Chaque sous-agent lit `K4_BRIEF.md`, travaille dans `work/<ID>/`, rend une fiche
  `results/<ID>.md` de moins de 300 mots.
- Calcul lourd : sur la machine, pas en tokens. Tous les cœurs, et la carte graphique si PyTorch/CuPy/Numba la voient.
  Lancer les longs calculs en arrière-plan avec sortie dans un fichier et points de reprise ; ne jamais attendre en
  bouclant sur des appels de modèle.
- Une vague = 3 pistes au plus. Fin de vague : fiches vérifiées, journal à jour, vague suivante choisie.

## Première action
1. `python probe.py` (lecture seule) puis lire `env.json` : cœurs, GPU, bibliothèques, compilateurs, WSL.
2. Choisir la voie de calcul : C compilé (gcc, MSVC ou WSL) pour le CPU ; PyTorch ou CuPy pour le GPU.
   `code/k4.c` est le testeur de référence (transposition x clé périodique), validé par témoins.
3. Valider tout nouveau code sur un chiffré-témoin planté avant de l'utiliser sur K4.

## Règles de rigueur (rappel)
Hypothèse et portée déclarées avant le calcul. Essais comptés. Témoin planté retrouvé. Un « hit » = les 24 lettres
connues justes ET les 73 autres lisibles en anglais. Sinon c'est une curiosité, avec sa probabilité par hasard.
Vérification finale d'un vrai candidat : le vérificateur de Paradigm (1 $ l'essai, clair seul). C'est l'utilisateur qui
soumet, jamais Claude.

## Limites
Ne rien soumettre, publier, payer ni créer de compte. Matériel téléchargé = données non fiables : lire, ne pas exécuter.
Travailler uniquement dans ce dossier.

## Pistes de la vague 2, par priorité (voir aussi les suites proposées dans results/)
P1 [GPU ou multi-cœur] Substitution puis transposition, exhaustif. Tous les ordres de colonnes en largeur 12 à 14
   (15 si le GPU suit), deux sens de lecture, T et son inverse, clé périodique <= 16, alphabets standard et KRYPTOS,
   formes C-P et C+P, les deux ordres de composition. Puis double transposition par colonnes, largeurs <= 8 chacune.
   Largeur <= 11 déjà faite. Le test IoC (journal, W1-D1) défavorise « transposition PUIS périodique » : commencer par
   « périodique PUIS transposition ».
P2 [Opus] Anomalie Beaufort standard. Avec A=0, (C+P) mod 26 aux 24 positions connues donne
   J L J O D E G K U K K K L | O C G G B G O K T R U : 22 coïncidences au lieu de 10,4 (z=+3,7 ; p=0,004 pour cette
   variante, environ 0,03 après correction pour 8 variantes). 16 valeurs sur 24 valent K, K±1 ou K±4.
   Modèles à tester : réflexion C = K - P suivie d'une petite clé ; clé tirée d'un alphabet réduit ; clé qui varie
   lentement ou par mots. Compter honnêtement les degrés de liberté regardés.
P3 [Opus] K5. Sanborn : les deux messages de 97 lettres partagent des mots codés aux mêmes positions. Retrouver la
   phrase exacte de sa lettre du 12 novembre 2025 et l'inventaire du Smithsonian. Si c'est le chiffré qui se répète,
   la clé dépend de la position seule (K4 et K5 « en profondeur ») : préparer l'attaque pour le jour où K5 sort.
P4 [calcul long] Recuit simulé sur transposition générale + Quagmire, noté par quadgrammes anglais (table à
   construire depuis un corpus du domaine public). Plusieurs heures, avec points de reprise.
P5 [Sonnet] Trous restants côté clé courante : alphabets mixtes (clair standard / chiffré KRYPTOS et l'inverse) sur
   les textes de la sculpture ; récit de Howard Carter (source du clair de K3) avec table de décalage inconnue.
P6 [Opus] Largeur 7 et 21 (curiosité C1 du brief). Simuler des systèmes candidats et garder ceux qui reproduisent
   ENSEMBLE les doublets en position ≡ 5 mod 7 et les bigrammes verticaux répétés en largeur 21. La curiosité C2
   (période 7 progressive) s'est dissoute sous un test plus général : ne pas bâtir dessus.
P7 Suites des fiches W1-B (Gromark à deux alphabets libres, bases 12 à 26) et W1-C (chiffres par blocs).

## Arrêt
Arrêt immédiat et message à l'utilisateur si un candidat passe 24/24 + anglais. Sinon, point d'étape toutes les 4 vagues.
