# W10-V : audit à l'aveugle de six exclusions (vagues 5 à 9), 17/12/2026, 14:36-14:48 (horloge machine)

Méthode (plan.md) : chiffreur écrit d'après le texte du brief et de la fiche, figé, secrets datés (secrets_*.txt), puis
seulement lecture du plan et des en-têtes du solveur ; solveur existant non modifié, copié dans work/W10-V quand il écrit
dans son propre dossier (dico2.exe, testA.js, testB.exe, paires.js, d2.exe, w1.exe) ; les solveurs node de W9-A lancés en
place avec des sorties dans e37/. Aucun calcul sur K4. Clairs : work/W4-G/clairs.txt.

## Tableau
| Excl. | Texte planté (secret) | Verdict |
|---|---|---|
| E44 (W9-Q p.2) | T1 QIII forme S, p13, VORDERSEITE construction 2 | RETROUVÉ (flux 1, clair complet, -4,01) |
| E44 | T2 QIV forme D, p8, DEERWEEDS / GRABENRAND (constr. 1) | RETROUVÉ (mode qiv, clair complet, -4,04) |
| E39 (W9-E) | T1b même tableau std, Beaufort p5 + Vig p43 | RETROUVÉ (seule variante cohérente sur 12, clair fixé exact) |
| E39 | T2 std Variante p7 puis KRYPTOS Vig p10 | RETROUVÉ (seule variante cohérente) |
| E31 (W6-G) A | A1 EAST|NORTHEAST, L12, std/KRY, C+P | RETROUVÉ |
| E31 A | A2 EASTNORTHEAST, L5, std/std, C-P | RETROUVÉ |
| E31 B | B1 w9, L7, haut-bas, KRY/KRY, C+P | RETROUVÉ (ordre exact, c=17) |
| E31 B | B2 w12, L16, bas-haut, KRY/std, C-P | RETROUVÉ (ordre exact parmi 172 800 ordres équivalents) |
| E43 (W9-D D2) | T1 QII-KRY autoclé chiffrée L69, indicateur 7, GUERTEN constr. 2 | HORS PORTÉE RÉELLE (liste = construction 1) |
| E43 | T2 QI-std progressive p24, d25, DEVILSHIP | RETROUVÉ, avec défaut de notation (ci-dessous) |
| E42 (W9-W) | T1 Wheatstone, extérieur RATSUCHEND, intérieur libre | RETROUVÉ (seul système cohérent) |
| E42 | T2 Wheatstone, extérieur KRYPTOS, intérieur libre | RETROUVÉ |
| E37 (W9-A) | T1b {G,N} p5, d25, KRY/std, Beaufort | RETROUVÉ (lfp 4,9, jeu de base) |
| E37 | T2 {V,W} p6 + mot L12, KRY/KRY, Beaufort | RETROUVÉ (lfp 15,6, jeu de base) |

Bilan : 12 textes comptés, 11 retrouvés, 1 hors portée réelle, 0 manqué dans la portée. Aucune erreur de convention.

## Défauts et portée réelle
1. E43 : la liste de W9-L ne contient que la construction « mot puis reste A-Z » (654 267). E44 (W9-Q) couvre aussi
   « reste à partir de la dernière lettre » ; E43 non. Le même système en construction 1 (S1) est retrouvé.
2. E43 D2c : à p = 24 (et chaque fois que npar = 2), d et d+13 sont indiscernables aux lettres connues ; le programme
   ne déchiffre et ne note que le premier d. Témoin T2 : clair affiché faux hors des classes (d = 12 au lieu de 25,
   -6,03 au lieu d'un texte anglais). Sur K4 : 1 422 lignes D2c sur 1 574 ont npar = 2, dont les 2 systèmes exacts
   (comb2 p24 par 12 ; comb1 p24 par 2) : l'autre valeur de d n'a jamais été notée. Petit à refaire : déchiffrer ces 2
   systèmes (et les lignes à une erreur) avec d+13. Le compte des cohérents, lui, est juste.
3. E43 D2a : la lettre de clé de l'autoclé claire est lue dans l'alphabet du CLAIR (r_P(P_{i-L})). Lecture ACA
   défendable (lettre de clé lue dans l'alphabet du chiffre) non couverte pour QI/QII : témoin S2 (QI-std, L5) manqué.
   QIII n'est pas touché (témoin T3sup retrouvé). Portée réelle plus étroite que le texte du brief.
4. E31 A (et E37 modèles W, même découpage) : BERLIN et CLOCK toujours mots séparés, BERLIN en début de mot.
   BERLINCLOCK d'un seul mot (graphie de Sanborn) non couvert : témoin bonus A3 (L7) manqué (déficit 5).
   À refaire : 4 224 systèmes par texte, quelques secondes.

## Écarts au plan
- E39 T1 (p4, p44) était dégénéré (4 divise 44 : une seule clé de période 44) ; remplacé par T1b (p5, p43).
- E37 T1 (p8) était sous le seuil de testabilité (lfp 3,2) ; remplacé par T1b (p5). Ce sont des erreurs de choix des témoins.
- E39 : paires.js lit K4/mélanges par un chemin fixe ; seul le mode « témoins » (même fonction resoudre) a été utilisé,
  pour les 12 variantes à chaque texte (aveugle sur la convention de forme).
- E44 et E43 : listes d'alphabets réduites (30 006 alphabets / fenêtres de 2 000) pour aller vite ; les mots plantés y sont.
- E31 B : HITC abaissé (variable d'environnement prévue par le programme), pas de modification.
Fichiers : plan.md, lib.js, chiffre_*.js, secrets_*.txt, temoins_*.txt, sorties dans e31/, e37/, e43/, e42/ et à la racine.

## Reprise E31 A : BERLINCLOCK d'un seul mot (demande du coordinateur, 17/12, 14:50-14:51)
Dossier reprise_E31/ : testA2.js (dérivé de la copie testA_copie.js de work/W6-G/testA.js), plan.md (écrit 14:50:47,
avant la passe K4), résumé resume.txt. Portée : celle de E31 A (L 1-12, début du mot portant EAST s 1-22, EAST|NORTHEAST
ou EASTNORTHEAST, 8 flux), plus BERLINCLOCK d'un seul mot ; 27 jeux (25-26 identiques au jeu de base par construction).
Essais : 4 224 systèmes nouveaux par jeu et par texte, x 27 jeux x 21 textes = 2,4e6 (et autant pour le contrôle).
Témoins avant K4 : A1 et A2 toujours retrouvés ; A3bonus (BERLINCLOCK, L7) RETROUVÉ (E2B1, début 22, L7, p0c0-, c = 17).
Résultat : K4 0 système cohérent sur les 27 jeux et les 4 découpages (contrôle : les anciens découpages redonnent 0,
comme E31 A) ; les 20 mélanges : 0 aussi (le test est très sélectif : c = 13 à 19 vérifications pour les témoins).
Aucun clair fixé, aucune alerte. Verdict : MORT dans la portée, BERLINCLOCK d'un seul mot compris.
