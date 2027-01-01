# W3-I — Transposition par colonnes (mode 1 = inverse de T) x clé périodique, largeurs 19 à 32

**Hypothèse** : K4 = clé périodique (p <= 16, C-P et C+P, alphabets std et KRYPTOS, clé indexée par clair ou chiffré) composée avec l'inverse d'une transposition par colonnes, tous ordres, deux sens de lecture.

**Portée réellement couverte** (p1.exe inchangé, `mode=1 run`) :
- Complet, les deux sens : w = 19, 20, 21, 22, 23, 24, 25.
- Incomplet : w = 26, 27, 30, 31, sens 0 interrompu au bout de 30 à 40 min sans fin (noeuds non comptés). w = 28, 29, 32 non lancés. Les largeurs 26 à 32 restent donc NON couvertes.
- Durées par sens : 1 s (19), 9 s (20), 8 à 9 min (21), 12 min (22), 11 min (23), 30 s (24), 10 à 12 min (25). Elles dépendent de 97 mod w, pas de w seul.

**Essais** : environ 4,9e10 noeuds (7,8e9 en w=21, 1,5e10 en w=22, 1,2e10 en w=23, 1,3e10 en w=25).

**Témoin** : retrouvé à w=24 (sens 0, mode 1, KRYPTOS C-P, p=11, clé par clair), clair de contrôle de 97 lettres. Un seul compatible, le bon. Le témoin à w=30 a été abandonné : trop lent (>30 min), donc la portée 26-32 n'est pas validée.

**Résultats K4** : 0 compatible aux largeurs 19, 20, 22, 23, 24 et dans le sens 1 de w=21 et w=25. Deux survivants, tous du même type (KRYPTOS, C-P, p=16, clé indexée par le chiffré, la combinaison la moins contrainte) :
- w=21 sens 0 : 30 lignes de classes, multiplicité 1,3e10 ;
- w=25 sens 0 : 35 lignes, multiplicité 9,2e13.
Ils n'ont PAS été décodés. Les classes dépassent 2e7 permutations, et je n'ai pas écrit de recherche locale par quadgrammes (temps machine consommé par l'exhaustif).

**Hasard** : 3 chiffrés mélangés (graine fixe) à w=21 mode 1 : 0 compatible sur les 6 passes (3 chiffrés x 2 sens). Trop peu pour estimer le taux, mais deux survivants p=16 sur 14 passes complètes restent compatibles avec l'ordre de grandeur de W2-P1 (p=15/16 seulement). Aucune lecture en anglais, 24/24 non vérifié sur un clair.

**Verdict** : MORT dans la portée 19-25, sauf deux survivants p=16 non décodés (probablement du hasard). 26-32 non couvert.

**Suites (spéculatives)** : (1) décoder ces deux familles par recuit sur l'ordre des colonnes sans crib, clé p=16 déduite des cribs, notée par quadgrammes ; (2) pour w=26 à 32, un recuit ou un code plus rapide (le DFS par classes explose quand 97 mod w est grand) ; validation par témoin à w=30 à refaire.

Fichiers : work/W3-I/ (K4, K4_b, K4_e, tA24, sh1-3_w21, logs).
