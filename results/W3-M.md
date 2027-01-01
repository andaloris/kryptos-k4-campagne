# W3-M — « technique de masquage » de Scheidt

**Hypothèse** : un masque simple (faisable à la main) précède un chiffre à tableau ; il rend l'analyse de fréquences inutile.

**Sources**
- PRIMAIRE via transcription (Wired, Zetter, 21/01/2005 ; wired.com inaccessible) : « I masked the English language so it's more of a challenge now » ; « The masking technique may not be known » ; « solve the technique first ». https://www.kryptools.com.about.ag/hints.htm
- RAPPORTÉ : NPR, 09/06/2005 (https://www.npr.org/transcripts/4684720, non chargé) ; Orlando Sentinel, 01/02/2020 (« a further level of obfuscation ») ; notes de Dunin, 2019 : Sanborn ne comprend pas le terme (https://scienceblogs.de/klausis-krypto-kolumne/2019/03/15/cnn-documentary-about-kryptos-a-making-of-report-with-many-photographs/).
- Aucune source ne décrit le masque.

**Contraintes** : longueur conservée (pas de nulles). Un masque monoalphabétique garde l'IoC. Il faut donc une couche polyalphabétique en plus. Une transposition ne masque rien. Masque par mot à alphabet unique : MORT à la main (NORTHEAST T→R/T→S ; CLOCK C→M/C→P). Chiffres ou Polybe : soit non fermé sur 26 lettres, soit on retombe sur E2, E3 ou E12.

**Portée** (`work/W3-M/plan.md`, déclarée avant le calcul) : élimination linéaire exacte sur Z26, masque arbitraire (26!), alphabet standard ou KRYPTOS.
- M1 : masque + clé périodique, p ≤ 48.
- M2 : deux passes sur le même tableau, ppcm > 52.
- M3 : clé progressive, p = 17 à 48.
- M4 : masque + clé progressive.
- M5 : masque + autoclé sur le chiffré, décalage L ≤ 96.
- M6 : masque + autoclé sur le clair.

**Essais** : 4 776 systèmes. Un système incohérent est une preuve d'exclusion.

**Témoin** : oui, pour les 6 modèles. Pour M5, clair retrouvé en entier (quadgrammes −4,36).

**Meilleur contre hasard** : un seul système cohérent et testable, M5 (KRYPTOS, L = 52). On en attendait 0,21 par hasard. Clair partiel : quadgrammes −5,56, contre −5,38 au maximum pour le bruit. Pas anglais.

**Verdicts**
- M1 : MORT pour p = 1-12, 14, 15, 17, 21, 22, 34, 42-45. Les périodes 8, 11, 12 et 22 sont neuves par rapport à E3. Les autres périodes sont NON TESTABLES (p = 19 et 38 cohérentes, 4 % de chance chacune).
- M2 : MORT pour les 556 cas testables. NON TESTABLE dès p1+p2 ≥ 24 environ.
- M3 : MORT, sauf p = 26-31, NON TESTABLES.
- M4 : MORT pour p = 1-12, 14, 21, 42, 43. Le reste NON TESTABLE.
- M5 : MORT (264 cas testables).
- M6 : MORT pour L = 1-12 et 43. Le reste NON TESTABLE.

**Suites (spéculatives)**
1. Masque monoalphabétique + transposition + clé périodique, avec le même solveur linéaire.
2. Retrouver le texte Wired original (archives) pour la formulation exacte.
