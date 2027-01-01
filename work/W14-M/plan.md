# W14-M plan : masque + mot-clé + un flux énuméré (trois étages alignés)
Écrit le ven. 18/12/2026 17:38 (horloge de la machine, commande `date`), AVANT tout calcul sur K4.
Aucun fichier de résultat sur K4 ne doit être plus ancien que ce plan.

## Hypothèse
Lettre i du clair en face de la lettre i du chiffré. Trois étages empilés : M = masque monoalphabétique libre (permutation
quelconque), V = clé périodique libre de période p sur le tableau std ou KRYPTOS (Vig, Beau, Variante), et un flux énuméré.
Jeu de base : positions 21-33 EASTNORTHEAST et 63-73 BERLINCLOCK (0-indexées), 24 lettres.

## Test exact commun (noeuds + décalages, union-find avec potentiel mod 26, puis injectivité exacte)
Arêtes : (noeud masque m, rang de clé r, poids w), relation mu_m - kappa_r = w mod 26. Cohérent si tous les cycles
bouclent ; puis le masque doit être une fonction injective : dans chaque composante les valeurs relatives de ses noeuds
masque sont distinctes, et on cherche (retour arrière exact) des décalages de composantes qui rendent tous les
noeuds disjoints. Vérifications (checks) = arêtes - noeuds + composantes = nombre de cycles contrôlés (l'injectivité
n'est PAS comptée dedans : elle ajoute du pouvoir, mesuré par les mélanges).
Formes : sous un masque libre Vigenère, Beaufort et Variante se confondent (R3 de W7-C : le signe est absorbé par le
masque, démonstration : -mu est un autre masque libre). Donc forme = 1 ; sont comptés : tableau (2), signe du flux (2), côté (2).
Noeuds : côté clair (a) : noeud = lettre claire, w = X_i, kappa = -k. Côté chiffré (b) : noeud = valeur de X_i, w = A(P_i), kappa = k.
Rang de la clé = (i + delta) mod p, delta = 0 sauf jeux 26-27 de W6-F (bloc 2 décalé de -1 / +1).

## Lot 1 (obligatoire) : autoclé par le chiffré, décalage L = 1..96, périodes p = 1..12
Flux X = D_L(i) = A(C_i) -/+ A(C_{i-L}) (A = indice std ou KRYPTOS ; i >= L seulement ; deux signes = autoclé de forme
C = y + C_{i-L} (D-) ou C = y - C_{i-L} (D+) ; la forme C = C_{i-L} - y donne -D-, absorbée par le masque).
Ordres des trois étages (M, V, AC) :
- M,V,AC : D = rho(P) + k  -> côté clair (a) sur D.  COUVERT.
- V,M,AC : D = mu(A(P)+k)  -> mu^-1(D) = A(P)+k : côté chiffré (b) sur D.  COUVERT.
- M,AC,V : y = rho(P), w_i = y_i + s*w_{i-L}, C_i = w_i + k_i. Alors D-_i = C_i - C_{i-L} = y_i + (k_i - k_{i-L}) (s=+1) ;
  k_i - k_{i-L} ne dépend que de i mod p (pour p quelconque) : c'est une clé périodique k' de période p, donc le test (a)
  sur D avec clé LIBRE contient ce cas (k' libre est un sur-ensemble de k' dans l'image de 1 - S^L). Pour s=-1 : D+ de même
  (k_i + k_{i-L}). COUVERT (test nécessaire, non exact : il laisse passer un peu plus que le vrai modèle). Si V final est de forme
  Beaufort (C = k - w), D-_i = -(y_i) + périodique : même test par absorption du signe dans le masque.
  Témoin planté de cet ordre.
- V,AC,M ; AC,M,V ; AC,V,M : NON COUVERTS (le chiffré final est un masque d'un état inconnu, ou l'autoclé porte
  sur un état non observé : le flux n'est pas calculable). Non comptés.
- Autoclé dont la clé est le chiffré FINAL alors que l'autoclé n'est pas le dernier étage : non couvert (hors ordre ci-dessus).
Cellule lot 1 = (p, L, tableau, signe, côté) : 12 x 96 x 2 x 2 x 2 = 9 216 par texte et par jeu.
Deux analyses : (B) jeu de base seul ; (S) union des 27 jeux de work/W6-F/jeux.json (une lettre fausse tolérée, ou un décalage
d'indice du bloc 2 pour la clé). Un jeu avec lettre retirée a moins d'arêtes (moins de vérifications).
Essais lot 1 : 9 216 cellules x 27 jeux x 21 textes = 5 225 472 tests (dont 193 536 sur le jeu de base).
Contrôle de régression : X = C (pas de 3e étage), p 1..12, 2 tableaux, côtés (a) et (b) : 48 cellules x 27 x 21 = 27 216 tests,
à rendre : K4 incohérent partout (E20 M1).

## Lot 2 (seulement si lot 1 fini et vérifié) : texte de la sculpture en clé courante
Fenêtres : les 17 430 fenêtres distinctes de 97 lettres de work/W6-R/textes.txt (lignes du fichier, direct et |rev).
t_i = A(fenêtre_i), même tableau que la clé périodique (les deux s'additionnent). Signe s = +/-1 : X = C - s*t.
Périodes 1..7, tableaux 2, signes 2. Cellule = (fenêtre, p, tableau, signe, côté).
Ordres des trois étages (M, V, RK ; V et RK s'additionnent sur le même tableau) :
- M,V,RK et M,RK,V : côté clair (a) sur X = C - s*t.  COUVERT (demandé).
- V,M,RK : côté chiffré (b) sur X = C - s*t.  COUVERT (demandé).
- V,RK,M et RK,V,M (masque en dernier) : sigma(C_i) = A(P_i) + k + s*t : noeud = lettre chiffrée, w = A(P_i) + s*A(t_i) : test (c).
  COUVERT, AJOUTÉ (extension, rapportée séparément).
- RK,M,V : mu(A(P)+s*t) + k = C : noeud = valeur A(P_i)+s*A(t_i), w = A(C_i), kappa = -k : test (d). COUVERT, AJOUTÉ.
Cellules par texte : 17 430 x 7 x 2 x 2 x 4 = 1 952 160 (dont 976 080 pour les tests (a),(b) demandés) ; x 21 textes = 40 995 360
tests, sur le jeu de base seulement. Durée estimée : à mesurer sur mélanges seulement avant K4 (ci-dessous), tranches de
fenêtres avec points de reprise, 3 fils, priorité basse, 25 minutes au plus par exécution. Si l'estimation dépasse 1 h,
la portée sera réduite ICI (section Amendements) avant tout calcul de K4.

## Statistique et critères (fixés avant le calcul)
- Hasard : K4 contre 20 mélanges (work/W6-F/melanges.txt, lignes 2-21). Lot 1 : D_L recalculé sur le texte mélangé. Lot 2 :
  les fenêtres sont les mêmes, le chiffré est mélangé.
- Cellule TESTABLE : au plus 1 mélange sur 20 y est cohérent. MORTE : testable et K4 incohérent.
- Par période : cellules testables, mortes, cellules où K4 est cohérent, rang de K4 parmi les 21 textes par nombre de
  cellules cohérentes (rang = 1 + nombre de textes strictement plus cohérents), étendue des 20 mélanges.
- ALERTE = K4 cohérent dans une cellule où aucun mélange ne l'est ET dont les vérifications (checks) sont >= 6.
  Rapportée telle quelle (valeurs de masque et de clé imposées), sans interprétation ni recherche du reste du clair.
- Verdict d'un lot : MORT dans la portée (cellules testables toutes mortes, aucune alerte), FAIBLE (peu de cellules testables
  ou K4 cohérent dans des cellules aussi cohérentes chez les mélanges), NON TESTABLE.
## Témoins (avant K4)
Chiffreur séparé (enc14.js, n'importe rien du solveur), clairs de work/W4-G/clairs.txt (cribs aux bonnes positions).
Lot 1 : >= 6 témoins (M,V,AC côté clair ; V,M,AC côté chiffré ; M,AC,V ; std et KRYPTOS ; petits et grands p et L ; un au bord
de la portée testable ; un avec une lettre connue fausse, trouvé par l'analyse S). Lot 2 : >= 4 témoins (a, b, c, d).
Chaque témoin doit être déclaré cohérent à ses paramètres ; ceux dont la cellule n'est pas testable sont dits tels.
Si le solveur change après les témoins, ils sont rejoués avec le programme final.

## Amendements
(aucun à l'écriture)
- 17:43 (avant K4 lot 2) : bench sur 300 fenêtres et les 20 mélanges seulement : 0,20 s, soit environ 12 s pour les 17 430 fenêtres
  x 21 textes sur un fil (res/bench_lot2.txt). Bien en dessous d'une heure : la portée du lot 2 reste celle du plan (p 1-7,
  jeu de base, types a-d), 20 tranches avec point de reprise. Lot 1 : déjà lancé à 17:41 (K4 inclus) après les témoins (8/8).
- Témoin W5 du lot 2 : ma cellule attendue était fausse (V final Beaufort inverse le signe de t par rapport au masque : la
  cellule est s=+1, pas s=-1) ; corrigée dans temoins2.js, solveur inchangé ; 6/6 trouvés avec le programme final.
- 17:44 conventions de lecture fixées avant la relance finale : rang de K4 = 1 + nombre de textes (sur les 20 mélanges) STRICTEMENT
  plus cohérents (les égalités favorisent K4) ; « testables » = au plus 1 mélange cohérent sur 20 dans la même cellule (même jeu pour
  l'analyse S) ; analyse S = cellule cohérente si au moins un des 27 jeux l'est, checks = le meilleur des jeux. Tous les résultats K4
  sont recalculés après cette dernière modification du plan (lot1.js, lot2.js run, lot2_merge.js, reg_detail.js) pour qu'aucun
  fichier de résultat ne soit plus ancien que plan.md.
