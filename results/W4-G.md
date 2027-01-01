# W4-G : recuit sur carte graphique, colonnes à ordre libre (ÉTAT INTERMÉDIAIRE, 14/12 02:30)

**Hypothèse** : K4 = clé périodique (p 1 à 16 ; C−P et C+P ; alphabets standard et KRYPTOS ; clé par le clair ou par le chiffré) × transposition par colonnes à ordre libre, 2 sens. Non couvert par la littérature (W4-L).

**Outil** : `work/W4-G/gpuanneal2.cs` (fabriqué par `patch.js` à partir du recuit de W3-G) : mode direct et mode inverse, environ 8 × 10⁷ évaluations par seconde. Contrôle GPU contre CPU : 5 000 notes, 0 écart.

## 1. Les deux familles ouvertes de E24 (FINI)
Colonnes inverses, largeur 21 ou 25, KRYPTOS C−P, clé par le chiffré, p=16.
- 10 témoins plantés par `p1.exe` (convention indépendante) : notes de −409 à −387, bonne clé à chaque fois.
- K4, même budget puis ×4 : −506 (largeur 21) et −508 (largeur 25), avec 2 et 5 lettres connues fausses.
- **Verdict : MORT** (confirmation exacte attendue de W4-I). Script `familles.sh`, sorties `familles_temoins.txt`, `familles_k4.txt`.

## 2. Étalonnage (FINI à 02:39 : 135 contrôles détectés sur 140)
5 contrôles à solution connue par largeur et par mode, configuration tirée au hasard, budget 32 768 chaînes × 24 000 pas, puis ×4.
- Largeurs 17 à 26, deux modes : 100/100 détectés au budget de base.
- Mode inverse 27 à 30 : 20/20 au budget de base.
- Mode direct 27 à 30 : 11/20 au budget de base (3, 2, 3, 3 sur 5), 15/20 avec le budget ×4. Couverture PARTIELLE.
- En mode inverse, la clé est retrouvée mais l'ordre exact des colonnes une fois sur trois seulement : détection oui, lecture directe non.
Détail : `calib_a.txt`, résumé `calib_resume.txt` (`node resume.js`).

## 3. Passe K4 (ARRÊTÉE à 03:39 le 14/12, sur décision de l'utilisateur : 328 configurations sur 4 864)
Prévu : mode direct largeurs 18 à 30 ; mode inverse 18 et 26 à 30. Fait : largeur 18 directe en entier (256 configurations) et 72 configurations de la largeur 19 directe. Aucun résultat signalé. Meilleure note : −478 avec 2 lettres connues fausses (une solution anglaise noterait −420 à −380 sans aucune fausse). Résultats `runK4/gpu_results.txt`, résumé `k4_resume.txt`.

**Raison de l'arrêt** : W6-O montre que les familles à transposition sont peu probables (Sanborn : NYPVTT se déchiffre en BERLIN, lettre pour lettre). Dix heures de carte graphique pour une famille à faible probabilité : l'utilisateur a préféré arrêter.

**Verdict** : largeur 18 directe SANS CANDIDAT avec un outil étalonné (5 contrôles sur 5). Largeurs 19 à 30 : NON COUVERTES.

**Pour reprendre** (si la décision change) : relancer `work/W4-G/chaine.ps1` ; les 328 configurations faites sont sautées.
