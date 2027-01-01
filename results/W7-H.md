# W7-H : chaque bloc connu testé seul

**Hypothèse.** La clé ou le système change entre les deux blocs de lettres connues. Chance a priori : 0,3 %. Bloc 1 = positions 21-33 (0-indexé), EASTNORTHEAST, 13 lettres. Bloc 2 = positions 63-73, BERLINCLOCK, 11 lettres. L'autre bloc est ignoré.

**Portée exacte.** Cohérence exacte sur un bloc, 8 flux (alphabet clair std ou KRYPTOS, alphabet chiffré std ou KRYPTOS, C-P ou C+P). Sept familles : a périodique (p 1 à n-2) ; b polyalphabétique à alphabets libres (p 1-6) ; c autoclé (chiffré : retard 1-96 ; clair : 1 à n-2 ; avec ou sans constante) ; d progressive (p 1-6, d 1-25, deux formes, toutes phases) ; e fenêtre de chiffres (≤ 10) ; f Gromark base 10 (2 règles, L 2-6) ; g alphabets mot-clé (29 064, 3 montages, p 1-5, C-P et C+P). Hasard : 200 mélanges de W6-F.

**Essais par bloc (bloc 1 / bloc 2).** a 88/72 ; b 6/6 ; c 23 112/22 680 ; d 5 400 ; e 8 ; f 80 ; g 871 920. Plan écrit avant le calcul : `work/W7-H/plan.md`.

**Témoin retrouvé.** Oui : 22 faux chiffrés de 97 lettres, tous retrouvés sur les deux blocs (`work/W7-H/temoins_out.txt`).

**Meilleur résultat contre le hasard.** K4 n'est cohérent dans aucune famille sauf b, et là c'est sans valeur. En b, K4 est cohérent seulement pour p ≥ 5 (bloc 2) ou p = 6 (bloc 1), où 150 à 170 mélanges sur 200 le sont aussi (trop peu de lettres répétées par classe). Pour p ≤ 5 (bloc 1) et p ≤ 4 (bloc 2) K4 est incohérent. Mélanges cohérents ailleurs : a 2/200 (aucun avec 4 contraintes ou plus), c, d, e, f, g 0/200. Aucun voisinage à déchiffrer.

**Verdict.**
- a, c, d, e, f, g : MORT dans la portée, pour chaque bloc.
- b : MORT pour p ≤ 5 (bloc 1) et p ≤ 4 (bloc 2) ; NON TESTABLE au-delà (trivial).
- Aucune CURIOSITÉ. L'hypothèse « deux systèmes » reste ouverte, car ces familles sont peu contraintes pour 11-13 lettres.

**Suites (spéculatives).**
1. Un bloc seul avec un clair plus long : si le bloc 1 est suivi de lettres lisibles (« THE… »), tester les familles plus larges (Quagmire à alphabets mot-clé arbitraires, p ≤ 8) avec ce clair étendu.
2. Tester une coupure entre 35 et 62 avec chaque moitié sous un système différent, en utilisant les cinq mots du clair partiel.

Fichiers : `work/W7-H/h_lib.js`, `h_run.js`, `h_temoins.js`, `h_out.txt`, `h_out.json`, `h_b_detail.txt`.
