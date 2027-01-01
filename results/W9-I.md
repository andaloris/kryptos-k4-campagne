# W9-I — Documents de travail et propos de Sanborn et Scheidt sur le chiffrement de K4 (16/12/2026, 23:58)

**Question** : que montrent les documents publics et les propos sur la FAÇON dont K4 a été chiffré ?

**Sources lues** (détail et adresses : work/W9-I/sources.md) : 18 photos du lot RR n° 2001 et le catalogue imprimé, vus à l'écran ; NPR 2010, NOVA 2007, Wired 2005 et 2009 (reprises), AP et SciAm 2025, lettre de 2025, transcription de l'atelier de 2015 (Bean). Bloqués : histoire orale AAA 2009, NYT, wired.com.

**Faits qui contraignent la méthode**
1. Aucune table de K4 ou de K5 n'est visible nulle part. Seule trace : deux feuilles en grille, floutées exprès sur une photo de RR.
2. Tables de K1-K2 : papier quadrillé, triplets de lignes clair / clé / chiffré alignés case à case, fautes faites à la main. Solide pour K1-K2, simple analogie pour K4.
3. Discours de 1990, page dactylographiée (PRIMAIRE, nouveau ici) : « two separate systems » pour le texte du bas, qui contient K3 ET K4. Ambigu.
4. Scheidt, de 2005 à 2015 : un masque en première étape, K4 en plus d'une étape, pas un système à usage unique, « the key is the algorithm ». Assez solide (répété).
5. Citation « flip that chart… bane of my existence » : sans source. Elle vise très probablement K3 ou le tableau, pas K4.
6. Lettre de 2025 : plusieurs versions « with different lengths and coding » pour justifier le texte sur le cuivre.

**Familles proposées** (absentes de E1-E37, à vérifier contre W6-O D2 et E25)
- F1 : clé périodique permutée par un procédé de K3. On a c_i = p_i ± mot[π(i) mod L], avec π une décimation a·i+b mod 97/98 ou une double rotation de grille, mot libre (L ≤ 26), alphabet std ou KRYPTOS, 6 formes. Test : les lettres connues qui tombent sur le même indice doivent avoir la même clé ; comparaison à des mélanges ; témoins. Chance : 0,2 %.
- F2 : le tableau tel qu'il est gravé (rangées irrégulières, L en trop) sert de table, avec une clé périodique ou une clé tirée de la sculpture. Utiliser work/W7-M/grille.txt. Chance : 0,1 %.

**Verdict** : aucune contrainte nouvelle forte. Négatif propre, sauf la phrase de 1990 (faible).

**Suites (spéculatives)** : (a) lire l'histoire orale AAA de 2009 avec un navigateur humain, pour la source de la citation « flip » ; (b) test exact de F1, quelques minutes.
