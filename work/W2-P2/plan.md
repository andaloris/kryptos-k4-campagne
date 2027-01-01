# W2-P2 — plan déclaré AVANT calcul (curiosité C3, Beaufort standard)

Données : 24 cribs (22-34, 64-74). Flux de clé « valeurs » v_i à ces positions, 4 flux distincts :
std C-P (= Variant au signe près), std C+P (Beaufort), KRYPTOS C-P, KRYPTOS C+P. Les 6 variantes du brief
se réduisent à ces 4 flux pour toutes les statistiques ci-dessous (invariantes par négation).
W1-D4 a dit « 8 variantes » : je compte 8 pour la correction globale annoncée, 4 flux calculés.

## Modèles nuls
N1 : lettres chiffrées aux 24 positions i.i.d. uniformes (clair fixé).
N2 : permutation aléatoire des 97 lettres de K4 (garde les fréquences), on lit les 24 positions crib.
200 000 tirages chacun. Correction globale : p_min sur toutes stats x flux, distribution de p_min sous N2.

## Statistiques (liste fermée, 10 par flux, 40 tests)
S1 COINC : paires de valeurs égales.
S2 COV_m, m = 2, 3, 5 : somme des m plus fortes fréquences (clé tirée d'un alphabet réduit de m valeurs, libres).
S3 WIN_w, w = 3, 5, 9 : couverture max d'une fenêtre circulaire de w valeurs consécutives (clé K0 + {-h..h}).
S4 SLOW : nb de paires adjacentes (22, à l'intérieur des 2 segments) avec |delta| <= 1 circulaire (dérive lente).
S5 WORD0 / WORD1 : somme sur les mots EAST|NORTH|EAST|BERLIN|CLOCK du nb de valeurs égales au mode du mot
   (tolérance 0) et dans le meilleur intervalle ±1 (tolérance 1) (clé constante par mot + petite couche).

## Vérifications exactes (pas de MC ; mort si les cribs contredisent)
X1 clé constante par mot (exacte) ; X2 clé « horloge » 0-11 (fenêtre 12) et 0-23 (fenêtre 24) avec décalage libre ;
X3 dérive bornée |delta| <= d pour d < 12 ; X4 K0 + {0,±1,±4} exact (post hoc, compté).
Déjà exclus, non refaits : K0 + petite clé périodique (dans les deux ordres) = Beaufort périodique (E2) ;
deux couches périodiques (E5) ; progressive, autoclé (E5) ; fenêtre étroite non périodique (E12).

## Modèle d (suggéré par les données, compté comme essai) : test de déchiffrement « treillis »
L1 : Beaufort std, clé dans S = {G,J,K,L,O} avec prob. 2/3, autre lettre sinon (1/3, « couche de bruit »).
L2 : idem avec S = {I,J,K,L,M} (K ± 2).
Score = meilleur chemin Viterbi (trigrammes anglais tirés de pydoc_data/topics.py + log a priori de clé),
cribs fixés. Nul : 300 permutations des 73 lettres non-crib. Puissance : témoin = clair anglais de 97 lettres
(candidat Wikipedia, cribs aux bonnes places) chiffré avec une clé tirée du modèle ; 20 témoins.
Total déclaré : 8 variantes x 10 stats = 80 + 4 exactes + 2 treillis = 86 essais.
Hit = 24/24 + 73 lettres lisibles. Sinon curiosité ou mort.
