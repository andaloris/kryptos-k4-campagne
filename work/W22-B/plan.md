# W22-B plan, ecrit AVANT tout calcul sur K4 ou sur les melanges avec delta non nul : 2026-12-19 03:40:27 +0100 (heure machine, commande date)
Lus : consigne_W22-B.txt, K4_BRIEF.md (E57, E58, E60, E62, E69, E70, shared assumptions), JOURNAL.md (vague 22), plans de W17-A, W17-B, W18-B, W21-A ; code lu : solveur.cs (W17-B), solveur21.cs et lib21.js (W21-A), lib17.js, lib15.js.
Copies dans work/W22-B/ (rien modifie ailleurs) : jeux.tsv (md5 58e179cd..., jeux 0, 25 = delta -1, 26 = delta +1), fenetres.txt (md5 a3885da4..., 17 430), gr_flux.txt (md5 60b94715..., 221 082), lib15.js, lib22.js (copie de lib21.js), solveur21_origine.cs. Rien n'a tourne.

## Hypothese D1 avec autocle (declaree au journal, vague 22)
Le texte grave e (97 lettres) diffère du vrai chiffre c par UNE lettre entre les mots connus ; les 24 couples (chiffre, clair) ne changent pas (EASTNORTHEAST 21-33, BERLINCLOCK 63-73 du texte grave, 0-indexe).
Indice vrai x : x = i (bloc 1), x = i + delta (bloc 2). delta = +1 : lettre omise, vrai chiffre de 98 lettres, g = indice vrai de la lettre manquante, 34 a 63 (30 valeurs) ; c[z] = e[z] si z < g, inconnue si z = g, e[z-1] si z > g.
delta = -1 : lettre en trop a l'indice grave g, 34 a 62 (29 valeurs) ; vrai chiffre de 96 lettres ; c[z] = e[z] si z < g, e[z+1] si z >= g.
Tout ce qui depend de la position se lit a x : rang de cle x mod p, fenetre R_w[x], chiffre Gromark g[x]. Les 24 (chiffre, clair) = (e[pos], clair), pos grave, inchanges.
Autocle par le CHIFFRE AC(L, s) : s*A(c[x-L]) lu sur le VRAI chiffre (c ci-dessus), utilisable si x - L >= 0 et c[x-L] connue (pas la lettre manquante). Valeur dependante de g : on enumere g et on ne garde par (L, delta) -- ou par (L1, L2, delta) pour {AC,AC} et {AC,AP} -- que les configurations distinctes (vecteur des 24 valeurs + masque d'utilisabilite).
Autocle par le CLAIR AP(L, s) : s*A(P[x-L]), utilisable si P[x] et P[x-L] connus (lettres connues, lus par indice VRAI : deux lettres du meme bloc, ecart inchange ; bloc 2 vers bloc 1, ecart vrai L = ecart grave L - delta ... a verifier sur temoin). Aucune dependance en g.
Portees : mêmes que les lots d'origine (L 1 a 96, deux signes par flux, 4 flux (alphabet std/KRYPTOS x C-P / C+P), p 1 a 20 pour B et G ; couples de periodes (p1,p2) de E57 pour A). Comptes a tous les niveaux v ; testable = v >= 6.

## Lots, ordre de priorite (K4 + les 20 melanges de work/W13-K/textes_nul.txt ; jeux 25 et 26 ; jeu 0 seulement pour la regression)
L1 : E58 B1 {AC,AC}, B2 {AC,RK}, B3 {AC,AP}, B4 {AP,AP}, B5 {AP,RK}, (C#, w22.cs, copie etendue de solveur.cs et solveur21.cs).
L2 : E60 G1 {AC,GR}, G2 {AP,GR} (meme programme).
L3 : E57 A1 (deux cles libres + AC), A2 (deux cles libres + AP) (JS, lib22.js / run22A.js : copie etendue de lib17.js scanLot).
L4 : lots a AC de E62 (masque libre + AC...) : seulement si le temps le permet ; sinon NON FAIT avec cout mesure.
Nombre de systemes par texte et par jeu, nombre de configurations distinctes (L, g), attendu hasard : donnes par le tableau sans texte (amendement date, avant les temoins).
Essais totaux prevus = systemes (tableau) x 21 textes x 2 jeux decales.

## Criteres (recopies du journal et de la consigne)
- TESTABLE : 6 verifications ou plus. MORT pour un lot si K4 n'a aucun systeme coherent testable, ou pas plus que les melanges a chaque niveau la ou le hasard en attend.
- ALERTE si K4 a un systeme coherent a 8 verifications ou plus la ou aucun des 20 melanges n'en a a ce niveau ou au-dessus ; ou si une lecture directe hors mots connus (au moins 30 fenetres de 4 lettres ; work/W2-P4/quadgrams.txt, anglais vers -4,2, hasard vers -8,3) depasse -5,2 ET le meilleur melange de 0,3. Un ex aequo compte pour le melange.
- Le nombre de systemes est multiplie par les configurations de g : l'attendu par hasard est donne par lot ; K4 se lit contre les 20 melanges, pas contre zero.
- CANDIDAT seulement si les 24 lettres connues sont justes ET le reste lisible en anglais : arret de tout, dit en premiere ligne. Jamais un clair devine presente comme une solution.

## Methode et ordre (obligatoire)
1. Ce plan. 2. Code : w22.cs, lib22.js + run22A.js, chiffreur22.js (temoins, ECRIT A PART, n'importe aucun solveur, calcule lui-meme le nombre de verifications attendu). 3. Tableau SANS texte (jeux 0, 25, 26 ; configurations distinctes sur les melanges seulement ou en mode tableau avec texte fictif = aucune lecture de K4).
4. Regression delta = 0 AVANT tout calcul decale : B1-B5 contre work/W17-B/k4_B{1..5}_cnt.tsv (lignes jeu 0), G1, G2 contre work/W18-B/k4_G1_cnt.tsv et k4_G2_cnt.tsv, A1, A2 contre work/W17-A/res/k4_A1_comptes.tsv, k4_A2_comptes.tsv et _systemes.tsv (jeu 0), K4 et 20 melanges.
5. Temoins plantes (>= 3 par lot, delta +1 et -1, bords g = 34, g = 62, L = 1, periode 20, L a sources de part et d'autre de g), AVANT K4 decale. 6. Passes K4 + 20 melanges, jeux 25 et 26, L1, L2, L3, L4. 7. Rejeu des temoins avec le programme final. 8. Fiche results/W22-B.md (< 300 mots, wc -w).
Calcul : 3 fils au plus, priorite basse, pas de carte graphique, lots de 15 minutes au plus (G1 : mesure sur temoin d'abord, decoupage par textes ou par L si besoin).

## Amendements
(aucun)

### Amendement du 2026-12-19 04:03:35 +0100 (avant tout passage de K4 ou des melanges sur les jeux 25 et 26)
Fait depuis le plan, SANS K4 ni melanges decales : w22.cs (copie etendue de solveur.cs / solveur21.cs ; w22.exe md5 bceed410414652646801cde49d779bc5), a22.js (lots A1, A2 ; reutilise lib22.js = lib21.js et lib15.js non modifies), chiffreur22.js (temoins, separe, calcule lui-meme les verifications attendues), verif_temoins22.js, comparer22.js.
Tableaux sans texte : tab/ et tableau_sans_texte.txt (jeux 0, 25, 26 ; tous les lots).
Regression delta = 0 (jeu 0, K4 + 20 melanges), AVANT tout calcul decale : B1-B5 contre work/W17-B/k4_B1..B5_cnt.tsv (lignes jeu 0 : essais ET comptes par v), G1, G2 contre work/W18-B/k4_G1_cnt.tsv, k4_G2_cnt.tsv, A1, A2 (comptes et systemes testes, a22.js) contre work/W17-A/res/k4_A1_comptes.tsv, k4_A1_systemes.tsv, k4_A2_* (jeu 0) : IDENTIQUE partout (reg/, regA/). Les tableaux jeu 0 redonnent aussi 3619/28952/10936 (A1), 486/3888/928 (A2), 2,07e8 (B2), 2,63e9 (G1)...
Temoins (temoins/, 4 par lot et par delta, 56 en tout) : un premier jeu de passes (t1) avait garde un plafond de 20 000 hits a v >= 1 qui a perdu des temoins B2 et B5 (defaut de sortie, pas de solveur) ; refait (t2) avec W22_MINV = 6 pour B2, B5, G1, G2 (tous leurs temoins ont v >= 7) et 1 ailleurs ; sorties t1 supprimees.
DEFINITIONS EXACTES (pour le recomptage) :
(1) Indice vrai x = pos (pos <= 33), pos + delta (pos >= 63) ; lettres connues et chiffres lus (e[pos], clair) inchanges. g enumere : delta +1 : 34..63 (30 valeurs), delta -1 : 34..62 (29 valeurs) ; delta 0 : une seule configuration.
(2) Source grave d'une lecture AC(L) a la position vraie x : z = x - L ; z < 0 : equation retiree ; delta +1 : z < g -> e[z], z = g -> equation RETIREE, z > g -> e[z-1] ; delta -1 : z < g -> e[z], z >= g -> e[z+1]. Valeur : s * A(lettre lue). Lag L = 1..96.
(3) CONFIGURATION distincte d'un flux AC(L) = le vecteur des 24 indices graves lus (avec -1 = retiree), deduplique sur g ; DEDOUBLONNAGE STRUCTURAL (sur les indices, pas sur les lettres du texte), identique pour tous les textes. Pour {AC,AC} et {AC,AP} : classes jointes (couple de classes distinctes quand g varie). Max par L : 12 (delta -1), 13 (delta +1 : une de plus que « 12 » de la consigne, car z = g retire l'equation) ; total par lot et par delta : tableau_sans_texte.txt.
(4) AP(L) : valeur s*A(P[x-L]) lue par INDICE VRAI sur les 24 lettres connues (p[x], p[x-L] connues) ; independant de g ; ecart vrai L, ecart grave L - delta pour bloc 2 -> bloc 1.
(5) RK : R_w[x] ; GR : g[x] (flux de gr_flux.txt, 221 082) ; rang de cle x mod p, p = 1..20 ; A1, A2 : rangs x mod p1, x mod p2, couples de periodes de E57 (250).
(6) Verifications v : B, G : equations utilisables - rangs de cle distincts touches (par configuration) ; A : cycles du graphe biparti (lib15). Coherent compte une fois par (alphabet, forme, flux/parametres, p, configuration) ; compte dans <prefixe>_cnt.tsv (essais, v = 1..24), meme format que les passes d'origine ; essais = somme sur les unites et configurations de (nombre de p utilisables) x ... comme les originaux.
(7) Lecture directe : sur les indices vrais, indices vrais 34..63 (delta +1) / 34..61 (delta -1) non lus, g representatif = plus petit g de la configuration ; fenetres de 4 lettres fixees, au moins une hors des 24 connues, >= 30 fenetres ; score = moyenne des quadgrammes.
(8) Decoupage : G1 coute environ 300 s par texte et par delta (machine partagee) : passes en lots de 6 textes au plus (lots de moins de 15 minutes) ; K4 et M01-M20 identiques dans tous les lots.
L4 (lots a AC de E62) : non fait sauf temps restant (mesure du cout apres L1-L3).
Aucun changement de portee ni de critere.

### Amendement du 2026-12-19 04:11:32 +0100 : temoins finis (56/56 retrouves, t2 ; w22.exe md5 bceed410... et a22.js inchanges depuis les temoins) ; premieres passes K4 + melanges decalees lancees maintenant (run_k4.sh : B1-B5, G2, A1, A2 puis G1 en lots de 6 textes ; jeux 26 puis 25).

### Amendement du 2026-12-19 04:42:52 +0100 : fin des passes (04:16-04:42, run_k4.sh)
Rejeu des temoins : w22.exe (md5 bceed410...), a22.js (8ce555e8...), lib22.js (25d914a8...) sont ceux des temoins t2 : aucune modification depuis, donc le rejeu final = t2 (56/56 retrouves, temoins/t2_verif.txt).
Passes K4 + 20 melanges, jeux 26 puis 25 : B1-B5, G2, A1, A2 en une passe, G1 en 4 lots de 6/6/6/3 textes (environ 215 s chacun). Comptes : k4/<lot>_j<jeu>_cnt.tsv (G1 : _<chunk>_), A : _comptes.tsv ; TSV « texte, verifications, systemes coherents » : k4/tsv22_<lot>_j<jeu>.tsv ; systemes testables de K4 : k4/k4_testables22_*.tsv ; depouillement : k4/analyse22.txt (analyse22.js).
Essais v >= 1 par texte (tableau) : 2,77e10 (delta -1) + 3,02e10 (delta +1) ; x 21 textes : 1,2e12.
L4 NON FAIT : lots a AC de E62 (w18.cs) non etendus ; cout non mesure (pas de code) ; estimation d'apres W18-A : {AC,GR} a delta 0 = 93 s sur 20 melanges, x ~4,6 configurations x 2 deltas, plus 3 lots de places (M) a ecrire et a valider : plusieurs heures de travail, hors du temps pris.
