# W10-V reprise_E31 : E31 A avec BERLINCLOCK d'un seul mot (plan écrit AVANT la passe K4, horloge machine : 17/12/2026 14:50:46)

Demande explicite du coordinateur (17/12, vers 14:50) : calcul sur K4 pour ce point seulement.

**Hypothèse** : la clé (mot-clé de longueur L) repart à sa première lettre au début de chaque mot du clair et boucle
dans un mot plus long ; BERLINCLOCK forme UN seul mot (graphie de Sanborn).
**Portée** : comme W6-G test A, seul le découpage du bloc 2 change. L 1-12 ; mot portant EAST commençant en s = 1-22
(1-indexé) ; EAST|NORTHEAST ou EASTNORTHEAST ; BERLINCLOCK commençant en 64 (1-indexé) ; 8 flux (alphabet du clair et
du chiffre dans {std, KRYPTOS}, C-P ou C+P) ; 27 jeux de work/W6-F/jeux.json (les jeux 25-26 sont identiques au jeu de base
par construction, l'indice de clé étant la place dans le mot). Les deux anciens découpages (BERLIN|CLOCK) sont recalculés
comme contrôle (doivent redonner le résultat de E31 A : 0 cohérent pour K4).
**Essais** : 2 x 22 x 12 x 8 = 4 224 systèmes nouveaux par jeu et par texte ; 27 jeux ; 21 textes (K4 + 20 premiers
mélanges, lignes 1-21 de work/W6-F/melanges.txt) : 2,4e6 tests nouveaux (autant pour le contrôle).
**Programme** : testA2.js (dérivé de la copie testA_copie.js de work/W6-G/testA.js).
**Témoins (faits avant ce plan, 14:50:29)** : A1, A2 (BERLIN|CLOCK) restent retrouvés ; A3bonus (BERLINCLOCK, L7, std/std,
C-P), manqué par l'ancien programme, est RETROUVÉ (découpage E2B1, début 22, L7, flux p0c0-, c = 17) : temoins_comptes.tsv.
**Mesure** : par texte et par jeu, nombre de systèmes cohérents (24/24 ou 23/23) ; rang de K4 parmi les 21 textes ;
meilleur clair fixé noté (quadgrammes work/W2-P4/quadgrams.txt) ; seules les lettres du mot portant EAST avant la position
22 peuvent être fixées en plus des 24 connues : le modèle ne fixe jamais les 73 autres lettres.
**Alerte** : système cohérent au jeu de base avec clair fixé > -5,2 (sur au moins 8 quadgrammes) : arrêt et système exact
rendu au coordinateur. Un clair deviné n'est jamais une solution.
