# W5-C : la curiosité C3 après transposition, et son lien avec F16.4

**Hypothèse** : Beaufort (ou variante) à clé concentrée non périodique + transposition simple. Sous la bonne transposition, les coïncidences aux 24 positions connues dépasseraient nettement les 22 vues sans transposition. C'est la suite n° 1 de W2-P2, jamais faite.

**Portée** : colonnes de largeur 2 à 8 (tous ordres, 2 sens, T et inverse) et décimations a·i+b mod 97 : 194 240 transpositions, 112 592 distinctes sur les 24 positions ; 4 flux ; 450 368 couples. Trois statistiques fixées d'avance : S1 maximum des coïncidences, S2 maximum de répétitions d'une valeur, S3 nombre de couples à 22 ou plus.

**Témoins** (40 plantés) : fort 5/10, moyen 1/10, faible 0/10, clé sur cinq lettres 7/10. Puissance FAIBLE : le hasard seul monte à 43-62 coïncidences. La règle d'arrêt s'est déclenchée ; déclaration amendée au journal AVANT d'évaluer K4 (1 000 mélanges au lieu de 200).

**Résultat sur K4**
- S1 = 41 (mélanges : moyenne 39,2, maximum 59) : p = 0,33.
- S2 = 9 : p = 0,45.
- S3 = 3 092 (moyenne 2 108, maximum 3 638) : p = 0,025.
- p corrigé minimal 0,075 : rien de signalé (seuil déclaré 0,01).

**Lien F16.4 / C3** (20 millions de tirages) : au hasard, les deux statistiques sont presque indépendantes (corrélation 0,00 ; P(coïncidences ≥ 22) passe de 0,5 % à 0,9 % quand F13 ≥ 10). Dans K4, 4 des 22 coïncidences seulement sont entre les 10 lettres « à petit écart » ; 6 entre les 14 autres ; 12 mixtes. Le « liées mécaniquement » de W4-L est donc faible. Ne pas multiplier les deux p pour autant : statistiques choisies après coup. Écart non expliqué : P(F13 ≥ 10) = 3 à 4 × 10⁻⁴ ici, contre 0,004 à 0,0065 rapporté pour akaalias (définition sans doute différente, non vérifiée).

**Verdict** : SANS SIGNAL, test peu puissant. Ne ferme que les clés très concentrées, déjà défavorisées par les fréquences de K4 (W2-P2). C3 reste une curiosité faible.

**Suites** : aucune avant la publication de K5.

Fichiers : `work/W5-C/` (c3t.js, lien_f164.js, sorties c3t_*.txt, lien_f164_out.txt).
