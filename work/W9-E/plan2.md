# W9-E marche 2 : les curiosités sont-elles fabriquées par un empilement ? Plan déclaré AVANT toute simulation

Écrit le 17/12/2026 à 12:03 (horloge de la machine), avant toute simulation et avant la partie C.
Seul calcul déjà fait sur K4 : comptage des doublets et des bigrammes verticaux (largeurs 7, 14, 21, 28) pour fixer
la définition de S2 (toutes les définitions usuelles donnent 11 en largeur 21 : pas de triple).

Positions 0-indexées. Clair connu : 21..33 = EASTNORTHEAST, 63..73 = BERLINCLOCK (24 lettres).

## Partie A : statistiques (définitions figées ici)
- d = nombre de doublets du chiffré, i de 0 à 95 avec C_i = C_{i+1}. K4 : d = 6 (i = 18, 25, 32, 42, 46, 67).
- m_q = plus grand nombre de doublets dont l'indice i tombe dans une même classe mod q. K4 : m_7 = 5 (classe 4).
- S1 = queue P0(m_7 >= m | d) quand les d indices de doublets sont tirés sans remise parmi 0..95 (table par
  Monte-Carlo, 200 000 tirages par d). Plus petit = plus extrême. S1tous = min sur q = 2..26 de la même queue
  (une table par q) : mesure l'effet d'avoir regardé tous les modules.
- S2 = nombre de paires (j < k), j, k dans 0..75, avec (C_j, C_{j+21}) = (C_k, C_{k+21}). K4 : 11 (attendu ~4,2).
- S3 = nombre de paires égales parmi les 24 valeurs (C+P) mod 26 alphabet standard (K4 : 22). S3max = max sur 8 flux :
  index du clair et du chiffré pris dans (std, std), (KRY, KRY), (std clair, KRY chiffré), (KRY clair, std chiffré),
  chacun en différence C-P et en somme C+P (C-P et P-C donnent les mêmes paires).
- S4 = parmi les 9 paires (i, i+38), i = 25..33, nombre de paires où la clé Vigenère std C-P est la même (K4 : 2).
  S4b = [C_27 = C_65] (seule paire à même clair, R ; K4 : 1). S4b implique une coïncidence de S4.
- S5 = nombre de positions connues où C_i = P_i (K4 : 2, positions 32 et 73).
- S6 (post hoc, remarque du brief) = valeurs Beaufort std (C+P) égales aux positions 28, 30, 31, 32 (motif K?KKK).
Extrême = au moins aussi extrême que K4 (S1 <=, les autres >=).
Groupes : JA = S1 et S2 (texte entier) ; JB = S3 et S4 et S5 (24 positions) ; J = JA et JB.
Rapport de vraisemblance d'une famille F : LR = P_F(événement) / P_0(événement), P_0 = chiffré de lettres uniformes
(10^7 tirages pour les événements conjoints) ; aussi contre les mélanges de K4 (permutation au hasard de ses lettres).
LR(J) est donné comme LR(JA) x LR(JB) : hypothèse déclarée d'indépendance conditionnelle des deux groupes à famille
fixée (sous P_0 elle est exacte : JA dépend surtout de l'ordre, JB de 24 lettres ; dépendance faible, dite).
Compte zéro : borne supérieure 3/N (95 %).

## Partie B : familles simulées (200 000 chiffrés par sous-famille, au-delà des 20 000 demandés)
Clairs : fenêtres de 97 lettres tirées au hasard dans les 8 livres du Projet Gutenberg de work/W2-P4/dl (corpus des
quadgrammes), lettres seules en majuscules, positions connues écrasées. Clés « texte anglais » : autre fenêtre du
même corpus. Tableaux : std ou KRYPTOS ; Vig c = A[a(p)+k], Beau c = A[k-a(p)], Var c = A[a(p)-k].
- G1 clé périodique p in {7,19,20,21,38} x {std, KRY} x {Vig, Beau, Var} : 30 sous-familles. DÉJÀ EXCLUE (E2).
- G2 deux clés périodiques, paires {7,19} {7,38} {7,20} {19,21} x tableaux (std,std) (KRY,KRY) (std,KRY), formes des
  deux étages tirées au hasard (Vig ou Beau) : 12. {7,19} {7,38} {7,20} exclues (E39) ; {19,21} non testable (E39).
- G3 Beaufort std à clé non périodique : (a) texte anglais ; (b) texte anglais passé par une substitution simple au
  hasard ; (c) clé iid sur un petit alphabet de k lettres tirées au hasard, k = 4, 6, 8, 10, 12 ; (d) mot-clé anglais
  de L = 20 à 40 lettres (fenêtre du corpus) répété : 8. (a) exclue (brief : clé lue, pas d'anglais) ; (d) = E2.
- G4 tableau à alphabet mêlé au hasard M, Vig, p in {19,20,38} x QI (M côté clair), QII (M côté chiffré), QIII (M des
  deux côtés) : 9. Non exclue exactement à ces périodes (W9-Q : bruit).
- G5 masque (substitution simple au hasard) puis clé périodique, ou clé puis masque, p in {7,19,20,38} x {std, KRY},
  Vig : 16. Masque avant : p = 7 exclue (E20).
- G6 clé progressive : base de période w in {7,21}, + s x (numéro de rangée), s au hasard 1..25, {std, KRY} x {Vig,
  Beau} : 8 (exclue E5 pour w = 7 ; E20 pour 21) ; clé interrompue (repart à chaque mot du clair ; mot-clé au hasard de
  3 à 12 lettres ; std Vig et std Beau) : 2 (E31 A pour L <= 12).
- G7 (Scheidt : « masque d'abord », « building layers ») : (a) masque puis clé courante anglaise std Vig ; (b) masque
  puis Beaufort std à clé courante anglaise ; (c) clé courante anglaise + clé périodique 7, std Vig : 3.
Au total 88 sous-familles : le meilleur LR sur 88 sera lu avec cette correction (un LR de quelques unités sur 88
essais n'est rien). Seuil déclaré : une famille « fabrique » les curiosités si LR(J) >= 100 ET LR >= 3 sur au moins
trois des cinq statistiques prises seules.
Contrôle de discrimination : 20 chiffrés-témoins par famille plantée (G1 p7 KRY Vig ; G3c k=6 ; G4 QIII p19 ; G2
{7,19} std), traités exactement comme K4 ; la famille plantée doit être dans les 5 premières sur 88 pour la médiane
des témoins. Sinon : la méthode ne discrimine pas, et je le dis.

## Partie C : famille F1 de W9-I
Vérification préalable : E25 (décimations mod 98/99 comme TRANSPOSITION du texte, clé indexée sur la position claire
ou chiffrée), E27 (idem avec masque), W6-O D2 (clé périodique écrite en colonnes par rotations simples : T^-1 Vig T,
w 2-96, 4 parcours) et E31 B (colonnes à ordre libre, w 9-12). Aucun ne traite la clé indexée par une DÉCIMATION
gardant l'alignement, ni la double rotation de grilles incomplètes. Donc à faire, sauf rotations simples (D2).
Modèle : c_i = p_i ± mot[π(i) mod L], mot libre, L = 2..26 ; 4 flux de cohérence (std C-P, std C+P, KRY C-P, KRY C+P ;
Vig et Variante ont la même condition). π :
 (1) décimation (a i + b) mod n, n = 97, 98, 99, a premier avec n, b = 0..n-1 (le décalage d'origine, « ? » compris,
     est absorbé par b) ;
 (2) double rotation de grilles (procédé de K3 : écrire en lignes de largeur w, tourner d'un quart de tour, relire en
     lignes ; grilles incomplètes permises), w1, w2 = 2..48, et la permutation inverse.
Test exact : les lettres connues de même indice π(i) mod L doivent avoir la même clé. Vérifications = nombre de
lettres connues - nombre d'indices distincts. Bloc 2 décalé : π évalué en i + delta. 27 jeux de work/W6-F/jeux.json ;
K4 contre les 200 mélanges de work/W6-F/melanges.txt (jeu de base) et 20 (autres jeux). Conclusion seulement là où il
y a 3 vérifications ou plus. Témoins (chiffreur séparé) : un juste, un avec une lettre connue fausse.
Alerte : système à 3+ vérifications cohérent pour K4, rare dans les mélanges, et clair fixé lisible.
