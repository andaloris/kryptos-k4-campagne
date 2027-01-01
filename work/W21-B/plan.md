# W21-B plan : masque libre + clé périodique + flux Gromark ; lettre perdue ou ajoutée (D1) sur les systèmes à masque libre
Écrit le 2026-12-19 02:37 +0100 (commande `date` : 2026-12-19 02:36:58), AVANT tout calcul nouveau sur K4 ou sur les mélanges.
Rien n'a tourné dans work/W21-B/ avant ce plan. Lu seulement : consigne, brief, journal (vague 21), carte_v2, plans et codes de W14-M, W17-A, W18-A.
Tout changement ensuite = amendement daté en fin de fichier.

## Hypothèse et portée (déclarées au journal, vague 21)
Étages alignés (lettre i du clair en face de la lettre i du chiffré). Jeu de base : EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73 (0-indexé), 24 lettres.
PARTIE 1 (case neuve {GR,M,V}) : masque monoalphabétique LIBRE (26!) + clé périodique LIBRE de période p = 1..7 + flux Gromark g (chiffre 0-9 ajouté
comme rang, s = ±1), tableau std ou KRYPTOS, quatre ordres du masque (types a, b, c, d de E50 lot 2).
PARTIE 2 (D1), « décalage d'indice » : le texte gravé diffère du vrai chiffré par UNE lettre entre les positions 34 et 62 ; jeu 26 de jeux.json
(delta = +1, lettre omise) et jeu 25 (delta = -1, lettre en trop). Les 24 couples (lettre chiffrée, lettre claire) ne changent pas.
OÙ DELTA S'APPLIQUE (bloc 2, positions gravées i >= 63, jamais le bloc 1) : rang de clé (i+delta) mod p ; lettre de fenêtre R_w[i+delta] ; chiffre
Gromark g[i+delta] ; pas de la clé progressive floor((i+delta)/q) = valeur du flux PG au rang i+delta. La lettre du clair, la lettre chiffrée
(noeud du masque ou valeur A(C_i)) restent celles de la position gravée i. Les autoclés sont HORS piste.
Lots D1 : D1a = partie 1 ; D1b = E50 lot 2 (17 430 fenêtres, p 1-7, 4 types) ; D1c = lots de E62 SANS autoclé ; D1d = E59 C5 (2 070 fenêtres, paires).

## Définitions exactes (pour le recomptage de la session principale)
Flux. GR : 221 082 flux = ordre (longueur d'amorce L = 2,3,4,5 ; valeur d'amorce a0 = 0..10^L-1 écrite avec zéros de tête, chiffres de gauche à droite ;
règle 1 puis 2), 97 termes, doublons supprimés en gardant la première occurrence ; règle 1 : k[n] = k[n-L]+k[n-L+1] mod 10 ; règle 2 : k[n] = k[n-1]+k[n-L] mod 10.
Même catalogue que w18.cs (E62) ; le jeu de flux est identique à celui de W17-A (autre ordre d'énumération, même ensemble). Ce programme n'utilise que
le flux aux positions i+delta <= 74, donc le dédoublonnage sur 97 termes ne change rien à delta ±1.
RK : 17 430 fenêtres distinctes de 97 lettres de work/W6-R/textes.txt (ordre des lignes, directes et |rev), 2 070 pour E59 C5 (ids pt:K1 pt:K2eng pt:K2cor pt:K3 ct:K1 ct:K2 ct:K3, avec |rev).
PG : d*floor(i/q), q 2..26, d 1..25, dédoublonné sur les 24 positions *décalées* (q croissant puis d croissant) : le catalogue D1 est donc reconstruit
par jeu (575 flux au jeu de base, comme E62 ; le nombre est rapporté pour les jeux 25 et 26).
Cellule de la partie 1 / D1a / D1b : (flux, type, p, tableau A, signe si) ; flux t_i = A(R_w[i]) (RK) ou g[i] (GR, indépendant du tableau).
 a (masque côté clair ; M,V,RK et M,RK,V) : noeud = lettre claire, w = A(C_i) - si*t_i, rang r = (i+d) mod p, relation mu_m - kappa_r = w.
 b (V,M,RK) : noeud = valeur X_i = A(C_i) - si*t_i, w = A(P_i).
 c (masque en dernier ; V,RK,M et RK,V,M) : noeud = lettre chiffrée, w = A(P_i) + si*t_i.
 d (RK,M,V) : noeud = A(P_i) + si*t_i, w = A(C_i).
 Ici t_i est lu à l'indice i+d (d = delta pour i >= 63, 0 sinon). Test exact de E50 (lib14.js, copié mot pour mot) : cycles de la clé (union-find à potentiel mod 26),
 puis masque injectif (retour arrière exact). VÉRIFICATIONS d'une cellule = arêtes - noeuds + composantes = cycles contrôlés ; l'injectivité n'est pas comptée.
 Sous un masque libre, Vigenère, Beaufort et Variante se confondent : 1 forme. Cellules par flux : 4 types x 7 p x 2 tableaux x 2 signes = 112.
 Cellules : GR 221 082 x 112 = 24 761 184 par texte et par jeu ; RK 17 430 x 112 = 1 952 160 (régression) ; x 21 textes pour les tests.
Lots D1c / D1d (w18.cs copié, V24 reconstruit avec les indices décalés) : masque (P) mu(P)=A(C)+s1 x+s2 y ; (C) C=mu(A(P)+s1 x+s2 y) ; (M) mu(A(P)+s1 x)=A(C)+s2 y ;
 paire de flux de même famille non ordonnée en (P)/(C), ordonnée en (M) ; v = positions utilisables - valeurs distinctes du côté départ (injectivité non comptée).
 D1c, sans AC : L0 (P) RK, GR, PG ; (C) RK, GR, PG ; L1 (P) {RK,RK} ; L2 (P) {GR,RK}, {GR,GR} ; L3 (C) {RK,RK}, {GR,RK}, {GR,GR} ; L4 (P) {PG,RK}, {PG,GR}, {PG,PG},
 (C) {PG,RK}, {PG,GR}, {PG,PG} ; L5 (M) RK→RK, RK→GR, GR→RK, GR→GR, RK→PG, GR→PG, PG→RK, PG→GR, PG→PG. Écartés (AC) : L0 {AC,*}, L2 {AC,GR}, L4 {AC,PG}, L5 *→AC.
 D1d : L0 (P) {RK,RK} 2 070 fenêtres (= E59 C5, 17 131 320 cellules).
Ordre de passage : régression (jeu de base, textes d'origine), témoins, tableau sans texte, partie 1 (K4 + 20 mélanges), D1a, D1b, D1c, D1d.

## Tableau sans texte (cellules ; les nombres de vérifications dépendent des textes sauf type a)
Type a : noeuds = 13 lettres claires + p rangs, 24 arêtes : vérifications max = 24 - 13 - p + 1 = 12 - p (p=1 : 11 ; p=7 : 5), pour tous les flux. Types b, c, d : dépendent
des valeurs X_i / des lettres chiffrées / de A(P)+si*t (mesuré sur les textes). Fichier : tableau_sans_texte.txt (écrit avant les passes K4).

## Nombres attendus par hasard (avant calcul)
Régression : doit redonner E50 lot 2 (res/lot2_resume.tsv : K4 cohérent dans 16 cellules, mélanges W6-F jusqu'à 62) et les comptes de work/W18-A/res/*_resume.txt (delta = 0), à l'identique.
Partie 1 : pas d'attendu antérieur ; le hasard se lit sur les 20 mélanges de work/W13-K/textes_nul.txt (cellules cohérentes par texte, min-moy-max).

## Critères (recopiés de la consigne et de E50, E62 ; inchangés)
- Test exact. Cellule TESTABLE : au plus 1 mélange sur 20 y est cohérent. MORT : K4 incohérent dans toute cellule testable, ou cohérent seulement à 0-2 vérifications où
  les mélanges le sont autant. ALERTE : K4 cohérent dans une cellule à 6 vérifications ou plus où aucun mélange ne l'est ; ou nombre de cellules cohérentes de K4 supérieur à celui de tous les mélanges ;
  ou lecture directe hors mots connus (au moins 30 fenêtres de 4 lettres dont une au moins hors lettres connues ; work/W2-P4/quadgrams.txt, log10(compte/total), plancher log10(0,01/total)) > -5,2 ET > meilleur mélange + 0,3.
  Un ex aequo compte pour le mélange. Rang de K4 = 1 + nombre de mélanges STRICTEMENT plus cohérents.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : arrêt de tout, dit en première ligne.
- Rendu : par lot et par jeu un TSV (texte, vérifications, nombre de cellules cohérentes) et la liste des cellules cohérentes de K4.
## Témoins (avant K4)
Partie 1 : chiffreur enc21.js (n'importe pas le solveur), >= 6 témoins (un par type a-d ; une période 7 ; une amorce de 5 chiffres ; les deux tableaux).
Partie 2 : enc21d.js : delta = +1 : clair de 98 lettres avec EASTNORTHEAST en 21-33 et BERLINCLOCK en 64-74, chiffré, une lettre chiffrée retirée en g tiré dans 34..62 ; delta = -1 :
clair de 96 lettres avec BERLINCLOCK en 62-72, lettre au hasard insérée en g ; bords g = 34 et g = 62 ; >= 3 par lot D1a-D1d. « Retrouvé » = la vraie cellule figure parmi les cellules
cohérentes du témoin (le témoin remplace K4 dans une passe complète du flux). Rejoués avec le programme FINAL avant la fiche.
## Calcul
3 fils, priorité basse, pas de carte graphique, lots de 15 min au plus, aucun processus laissé en marche, sorties dans des fichiers. Programmes (JS Node et C#) : voir en-têtes.
## Amendements
(aucun à l'écriture)

### Amendement du 2026-12-19 02:45 (avant la passe K4 de la partie 1 ; avant tout calcul de K4 hors regression)
Fait depuis l'écriture (voir fichiers) : lib21.js (copie de lib14.js + ajouts), cells21.js, lot21.js, w21.cs/w21.exe (copie de w18.cs + delta), enc21.js, enc21c.js, wit21.js, tableau21.js.
- Régression (02:39-02:41) : E50 lot 2 rejoué avec lot21.js sur les fenêtres et les textes de work/W6-F/melanges.txt : 28 lignes (type, p) identiques à work/W14-M/res/lot2_resume.tsv, histogrammes
  identiques (regcmp_e50_out.txt) ; 28 lots E62 sans autoclé (dont E59 C5) rejoués avec w21.exe delta=0 : résumés et listes K4 identiques à work/W18-A/res (regcmp_e62_out.txt).
- Témoins : 24/24 retrouvés partie 1, D1a, D1b (wit21_out.txt, 3 000 flux + le vrai) ; 108/108 D1c (54 par signe) et 4/4 D1d (wit21c_*_stdout.txt, wit21d_*_stdout.txt). À rejouer avec le programme final.
- Catalogue PG des jeux décalés mesuré : 600 flux au jeu 25, 575 au jeu 26 (tableau_sans_texte.txt).
- Conventions de lecture (précisées avant la passe K4) : rang de K4 = 1 + mélanges STRICTEMENT plus cohérents ; lecture directe de lot21.js = une complétion valide du noyau (une parmi
  plusieurs si le système est sous-déterminé), pour les cellules cohérentes d'un texte pour lesquelles au plus 1 AUTRE mélange est cohérent (testable), plafond de 1 500 cellules lues par texte et par tranche,
  seuil 30 fenêtres de 4 lettres ; lecture de w21.exe = celle de w18.cs (clair relu aux positions où le masque est connu), flux lu à i+delta pour i >= 63.
- Partie 1 sur jeu 0 avec les textes de work/W13-K/textes_nul.txt ; D1a, D1b, D1c, D1d aussi (K4 + M01-M20). Régression E50 lot 2 seule sur les mélanges de work/W6-F (comptes d'origine).

### Amendement du 2026-12-19 02:58 (après les passes ; aucun critère modifié)
Ordre suivi : plan 02:37 ; régression E50 lot 2 02:39 et E62 02:40 ; témoins 02:43-02:44 ; tableau sans texte 02:45 ; première passe K4 (partie 1) 02:45:17-02:45:55 ; D1a/D1b 02:46-02:47 ; D1c/D1d 02:47:44-02:48:58 ;
témoins D1 rejoués avec le programme final 02:49 (subset 3 000 flux : identique ; D1c 108/108, D1d 4/4, wit21final_*) ; régression E62 rejouée avec w21.exe final (md5 6698df9ed3d553b6b853b3c142bb6bf2) : 28/28 identiques ;
balayage COMPLET (tous les flux) de 6 témoins D1/P1 : 6/6 (wit21_full_out.txt, wit21_full_out_6.txt).
Incident : le sixième témoin du balayage complet, lancé dans le même processus Node que les cinq premiers, a planté (compteur d'époque de evalEdges, Int32Array, dépassé après 2^31 appels) ; rejoué seul : retrouvé.
Les passes lot21.js sont des processus séparés par tranche (au plus 22 M d'appels chacun) : non concernées. Le plafond n'affecte pas les lots w21.exe (C#).
Lecture directe de la partie 1/D1a/D1b : meilleurs K4 de -7,27 à -7,64 (moins de 30 à 53 fenêtres), jamais au-dessus de -5,2.
