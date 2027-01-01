# W26-C — carte des superpositions, version 3 (19/12/2026, vague 26)

Mise à jour de work/W20-C/carte_v2.md après E67 à E83 (vagues 20 à 25 ; E67, E68 étaient « en cours » dans la v2).
AUCUN calcul sur K4 ni sur les mélanges, aucune recherche sur le web. Deux programmes, qui ne lisent aucun texte :
- `node work/W26-C/reclasser_A1_v3.js > work/W26-C/reclasser_A1_v3.txt` (table d'état des 151 classes A1 de W13-C) ;
- `node work/W26-C/paires_tat.js > work/W26-C/paires_tat.txt` (tailles des lots de E65 et E82, couverture des couples).
Sources : K4_BRIEF.md (numéros de ligne du 19/12, après E83), JOURNAL.md l. 2143-2867, results/W17-* à W25-*,
work/W13-C/, work/W20-C/, work/W4-L/litterature.md, et quelques fichiers de résultats cités (lus, rien relancé).
Les états reprennent la v2 : COUVERTE ; COUVERTE-T (morte là où 24 lettres donnent assez de vérifications, le reste
NON TESTABLE) ; PARTIELLE (le reste VIDE est dit) ; VIDE ; NON TESTABLE ; ÉQUIVALENTE.
« ND » = non discriminant (K4 cohérent à 0-5 vérifications comme les mélanges).

---------------------------------------------------------------------------------------------------------------
## 1. États changés par les vagues 20 à 25

### A1. Trois étages alignés (reclasser_A1_v3.txt)
| classe(s) | v2 | v3 | entrée | portée exacte | reste |
|---|---|---|---|---|---|
| {GR,M,V} | VIDE pl 2 | COUVERTE-T | E70 (l. 724-755), E73 | masque libre + clé p 1-7 + Gromark (221 082, amorces 2-5 chiffres), 4 places du masque, 2 tableaux, jeu de base + jeux 25-26 ; p 6-7 ND puis fermées par lecture (E73, l. 810-812) | p ≥ 8 (non testable : déjà 0-2 vérif. à p 6-7) ; amorces > 5 chiffres ; 24 jeux retirés |
| {AP,M,V} {AC,AP,M} {AP,AP,M} | VIDE pl 2 | COUVERTE-T (faible) | E72 (l. 785-803), E77 (l. 885-910) | masque + AP décalages 1-12 et 30-52, modèles X2-X4 ; X1 par chaînes (E77) avec AC | aucune cellule à 6 vérif. ; X2-X4 ND sauf « masque + AP seul » (75 cellules mortes) ; clé libre en X3/X4 non faite ; décalages 13-29 et > 52 non testables |
| {AP,GR,M} {AP,M,RK} | VIDE pl 2 | COUVERTE-T | E72, E77 lots B, D | X1 : mort aux décalages 1-6 (places a, b), ND 7-9 ; X2-X4 ND | décalages ≥ 10 non testables ; jeux décalés |
| {AP,G,M} | VIDE pl 2 | PARTIELLE | E72 (PG 575 formes), E77 lot C (G libre p 1-8, X1, ≤ 1 vérif.) | — | G à base libre en X2-X4 : vide (sans vérification attendue : faible) |
| {AC,G,V} {AP,G,V} {G,RK,V} {G,GR,V} | VIDE pl 2 | COUVERTE-T | E75 (l. 839-863) | 250 couples p 2-26 (ppcm > 24), q = p1 ou p2, d 1-25 ; C1 AC, C2 AP, C4 fenêtre morts ; C5 Gromark ND | jeux 25-26 non faits ; C5 ND |
| {G,G,V} | VIDE pl 2 | PARTIELLE | E75 C3 (deux clés + deux pas), E78 P2b (une clé + deux pas) | — | troisième clé libre : rang plein (E49), non testable en pratique |
| {G,M,V} | VIDE pl 2 | COUVERTE-T | E78 P1 (l. 911-931) | masque + clé p 1-12 + pas d·⌊i/q⌋ ; mort p 1-7, ND p 8-12 | q > 26 ; 24 jeux retirés |
| {G,V,V} | COUVERTE-T | inchangé, élargi | E78 P2a (pas sur une troisième période q 1-48), E83 P1 (jeux 25-26) | — | q > 48 |
| 9 classes de trois flux pl 1 : AAA, AAR, AAG, ARR, ARG, AGG, RRR, RRG, RGG | VIDE pl 1 | COUVERTE-T | E80 P2 (l. 957-965), E83 P2-P3 | constante libre c en plus ; ARR, ARG, AGG ND (décalages ≥ 65, ≤ 9 lettres utiles) | {GR,GR,GR} ; les 27 classes pl 1 avec AP ou G ; 24 jeux retirés |
| toutes les classes déjà couvertes sans autoclé | — | D1 ajouté | E69, E70, E79, E83 | jeux 25-26, indice vrai | voir trous T3, T4 pour l'autoclé |
| D7 sur {RK,V,V} {RK,RK,V} {G,V,V} {GR,V,V} {AC,V,V} {AC,RK,V} | — | variante ajoutée | E71 (l. 756-784) | tableaux std/KRYPTOS non tous égaux, 70 couples à 6 vérif. | 428 couples < 6 vérif. ; AP ; AC hors dernier étage ; une clé + Gromark + X ; masques |

Les {AC,G,M} {G,GR,M} {G,M,RK} restent PARTIELLES : E78 P1 est la paire {G,M} sans flux ; G libre + masque + flux : vide.
Toutes les classes de plausibilité 2 sans QG sont désormais lancées (COUVERTE-T ou PARTIELLE) : la colonne « vides
sans QG » est à 0 (reclasser_A1_v3.txt, ligne 3).

### A2. Une transposition mêlée à des étages alignés
| case | v2 | v3 | entrée | reste |
|---|---|---|---|---|
| T-A-T ROUTE | PARTIELLE | COUVERTE | E65 + E82 (l. 1019-1036) | p > 16 ; 24 jeux retirés |
| T-A-T ROT | PARTIELLE | COUVERTE | E65 + E82 | idem |
Aucune autre case A2 n'a bougé (A-T-A MC, MYSZ, AMSCO ; A-A-T ordre (AC,T,V), RK + V + T : toujours VIDE, rang « heures »).

### A3. Blocs et fractionnement + un compagnon
| case | v2 | v3 | entrée | reste |
|---|---|---|---|---|
| Hill 2×2 + T | PARTIELLE | COUVERTE | E76 (l. 864-884) : routes, rail, rotations, T avant ou après, 18 vérif., 25 jeux | deux T ; Hill + clé + T ; jeux 25-26 |
| Hill 3×3 + T | PARTIELLE | COUVERTE | E76 + précision E55 (l. 471-474 : 28 groupes rejoués) | mélanges au jeu de base seul |
| bifide/trifide + T | EN COURS | COUVERTE | E68 Q1, Q2 (l. 670-672) | largeur 8 sur 15 mélanges (sans effet : K4 à 0) |
| bifide/trifide + V | PARTIELLE / EN COURS | PARTIELLE | E68 Q3 + E73 (17 cellules fermées à puissance 90 %) | clé libre p 4-5 (heures) ; mots > 15 lettres |
| Playfair + T | EN COURS | COUVERTE | E67 P1, P2 + remarque des lettres doublées (l. 652-657) | Playfair qui chiffre les doubles, ou sur une partie du texte |
| Playfair + V | PARTIELLE / EN COURS | PARTIELLE | E67 P3 + E73 (Playfair mort par contrôle exact) | p ≥ 4 libre ; autoclé par le clair |
Hors grille : Hill 2×2 + autoclé par le CLAIR (E76 H6) : mort pour L 1-6, faible au-delà.

### B, C : inchangés
B11 (clé 2D après une T) reste VIDE (heures, non lancée). C : K5 non publié (veille du 19/12 à 11:33, journal l. 2827) ;
le brief l. 74 date encore la vérification du 13/12 (voir T12).

### D. Classes ajoutées par la v2
| # | v2 | v3 | entrées | reste |
|---|---|---|---|---|
| D1 lettre perdue ou ajoutée | VIDE | PARTIELLE | E69, E70, E74, E79, E83 (+ E53, E59 C1, E52-E55 sur 27 jeux) | autoclé de E50 lot 1, E55 H3 (convention ancienne, T3) ; E59 C4 (T4) ; E71, E72, E75, E76, E77 sous décalage ; toute famille avec T ; deux lettres |
| D2 clé à rétroaction | VIDE | COUVERTE-T | E69 (R1-R3), E80 P1 (F1-F5), E83 (décalage) | partie non testable : x = clair, décalages hors 1-12 et 30-52 (E81 l. 997-999) |
| D3 transposition partielle | VIDE | VIDE | — | inchangé |
| D7 tableaux différents | VIDE | PARTIELLE | E71 | voir A1 |
D4 inchangée (couverte en grande partie par construction) ; D5, D6, D8 NON TESTABLES.

### Décompte par classe, v2 → v3
| section | v2 : couv. / couv.-T / part. / en cours / équiv. / non test. / vide | v3 : même ordre |
|---|---|---|
| A1 (1 728 triplets) | 0 / 106 / 18 / 0 / 277 / 815 / 512 | 0 / 195 / 27 / 0 / 277 / 815 / 414 (115 pl 2, tous avec QG ; 299 pl 1) |
| A2 (60) | 15 / 5 / 17 / 0 / 0 / 12 / 11 | 17 / 5 / 15 / 0 / 0 / 12 / 11 |
| A3 (42) | 12 / 4 / 5 / 2 / 4 / 15 / 0 | 16 / 4 / 3 / 0 / 4 / 15 / 0 |
| B (12) | 8 / 1 / 0 / 0 / 0 / 2 / 1 | inchangé |
| C (5) | 5 non testables | inchangé |
| D (8) | 0 / 0 / 1 / 0 / 0 / 3 / 4 | 0 / 1 / 3 / 0 / 0 / 3 / 1 |
A1 : 195 + 27 + 414 = 636 = 635 vides de W13-C + {V,V,V} (contrôle du programme). Le nombre de cases vides ne mesure
pas une chance (W13-C, inchangé).

---------------------------------------------------------------------------------------------------------------
## 2. Tous les « non fait » de E50 à E83 et des fiches W17 à W25

Coût : min = moins d'une heure à 3 fils ; h = heures ; HP = hors de portée ; NT = non testable avec 24 lettres.
(mes.) = durée mesurée dans une fiche ou le journal ; (est.) = estimée (par moi, par ordre de grandeur sur le débit
de l'entrée voisine, ou par la source si elle le dit). Plausibilité (critères de la v2 : 2 si masque, mot-clé ou
tableau mot-clé avec des étages ≥ 2, et pour D1, D7 ; 1 pour T, blocs, flux seuls, sans source) ; **0 = ajouté par
moi** : le résultat ne peut changer aucun verdict (contrôle sur mélanges là où K4 est à 0), ou la seule motivation est
une curiosité jugée bruit par E81.

| # | non fait | où | coût | pl | déjà couvert ailleurs |
|---|---|---|---|---|---|
| 1 | lot 1 ordres V,AC,M ; AC,V,M | E50 | — | 2 | E59 C4 (p 1-12) |
| 2 | lot 1 ordre AC,M,V p ≥ 4 ; C4 O3 p ≥ 4 | E50, E59, W17-C | min (est.) | 2 (test faible) | non |
| 3 | lot 2 sur les 24 jeux retirés | E50 | min (est.) | 2 | non (jeux 25-26 : E70) |
| 4 | lot 2 p > 7 | E50 | NT | 2 | E70 montre 0-2 vérif. dès p 6-7 |
| 5 | calage physique réel (B9) | E51 | NT (donnée absente) | 1 | non |
| 6 | clé 2D + deux étages ; + autoclé clair ; p > 24 | E51 | NT / min (est.) / min (est.) | 1 | non |
| 7 | lot B (tableaux différents) hors W5-C et sous 6 vérif. | E52 | h (est.) / NT | 1 | non |
| 8 | lot A hors W5-C | E52 | — | 1 | E54, E56 |
| 9 | périodes > 26 | E52, E53, E54 | NT surtout (rang) | 1-2 | E56 (2-52, pour E52/E54) |
| 10 | tableaux différents (deux clés + fenêtre) | E53 | — | 2 | E71 T1 |
| 11 | Myszkowski, AMSCO en A-T-A | E54 | h (~6 h, v2) | 1 | non |
| 12 | cases vides au milieu de la grille (D3) | E54 | min-h (est.) | 1 | non |
| 13 | Hill + T + clé | E55, E76, W23-B | h (est.) | 1 | non |
| 14 | Hill + autoclé clair | E55 | — | 1 | E76 H6 (L 1-6 ; faible au-delà, NT) |
| 15 | Hill + T hors W5-C | E55 | — | 1 | E76 |
| 16 | clé impaire ≥ 9 après Hill ; décalages > 48 | E55 | NT | 1 | non |
| 17 | jeux retirés ; périodes > 52 | E56 | h (est.) / NT | 1 | non |
| 18 | pas sur une troisième période | E57 | — | 2 | E78 P2a |
| 19 | A4 (Gromark) sur les 24 jeux retirés | E57, W17-A | h (~3 h, est. par la source) | 2 | non |
| 20 | trois périodes libres + flux | E57 | NT (E49) | 2 | non |
| 21 | p > 20 ; fenêtres hors des 17 430 | E58 | NT / pas d'élément (source) | 2 | non |
| 22 | tableau différent par étage | E58 | — | 2 | E71 T3a, T3a', T3b en partie ; AC hors dernier, AP : non |
| 23 | Gromark comme flux | E58 | — | 2 | E60 |
| 24 | autres ordres de C3 (M,AC,RK ; RK,M,AC) | E59, E79, W17-C, W24-C | min (est.) | 2 | non |
| 25 | C3-C5 sur jeux retirés | E59 | min-h (est.) | 2 | non |
| 26 | masque + Gromark ; masque + deux fenêtres hors K1-K3 | E59 | — | 2 | E62, E70 |
| 27 | p > 20 | E60 | NT surtout | 2 | non |
| 28 | jeux retirés G1, G3, G4 ; G2 jeux 13-24 | E60, W18-B | h (est. : G3/G4 1e12 systèmes × 24) | 2 | non |
| 29 | tableaux différents | E60 | min (est.) | 2 | E71 T2c (deux clés + Gromark) seulement |
| 30 | ordre (AC,T,V) (F4) | E61, W18-C | h (> 1 h, est. par la source) | 1 | non |
| 31 | C1 sur jeux retirés ; p > 20 (C1), > 10 (C2) | E61 | h (est.) / NT en partie | 1 | non |
| 32 | {AC,GR} sur jeux retirés | E62, W18-A | min-h (est.) | 2 | non |
| 33 | masque + trois flux | E62, E79, W18-A, W24-C | h (est.) | 2 | non |
| 34 | amorces Gromark > 5 chiffres | E62, E70, E77, E79, W23-A, W24-C | h (est.) | 2 | Gromark seul : W4-L l. 58 (Barneyjm, ≤ 8 chiffres, publié) |
| 35 | AC en premier étage du modèle (M) | W18-A (absent du brief, T5) | min (est.) | 2 | E59 C4 ordre (AC,M,V) avec clé, p 1-3 seulement |
| 36 | tranche (b) des doubles colonnes 9-14 | E63 | ~17 jours de carte (est.) | 1 | non |
| 37 | Playfair + clé p > 3 libre | E64, W19-B, E67 | h (est.) | 1 | non |
| 38 | Playfair + autoclé clair ; digrammes en partie connus | E64, W19-B, W20-A | min (est.) / faible | 1 | non |
| 39 | routes × rotations, doubles × doubles | E65, W19-C | — | 1 | E82 |
| 40 | T-A-T p > 16 ; jeux retirés | E65, E82, W19-C | NT en partie / h (est. : ~64 min × 24) | 1 | non |
| 41 | bifide/trifide + clé p > 3 ; autoclé clair | E66, W19-A, E68 | h (est.) / min (est.) | 1 | non |
| 42 | F + T | E66 | — | 1 | E68 |
| 43 | Playfair P2 sous 6 digrammes | E67 | — | 1 | remarque des doubles (E67 l. 652-656) : mort |
| 44 | colonnes > 8 hors mots-clés ; double T ; clés non périodiques | E67, E68, W20-A, W20-B | NT / h | 1 | non |
| 45 | largeur 8 sur 15 mélanges ; dictionnaire sur mélanges | E68, W20-B, W22-C | min-h (mes. en partie) | 0 | — (K4 à 0 ou au niveau du hasard) |
| 46 | mots > 15 lettres | E68, W20-B | min (est.) | 1 | non |
| 47 | cases libres des 17 cellules mot-clé | E68 | — | 1 | E73 |
| 48 | lots à autoclé sous décalage | E69, W21-A, W21-B | — | 2 | E74, E79, E83 |
| 49 | deux lettres perdues ou plus | E69, E74, W22-B | h-HP (est. : ×29² configurations) | 1 | non |
| 50 | jeux retirés combinés au décalage | E69, E74, W21-A | h (est.) | 0-1 (deux erreurs à la fois) | non |
| 51 | masque + clé p ≥ 8 (E70), p 8-12 ND (E78) | E70, E78 | NT | 2 | non |
| 52 | cellules p 6-7 non départagées | E70 | — | 2 | E73 |
| 53 | jeux retirés pour E70 | E70, W21-B | min (est.) | 2 | non |
| 54 | autoclé + masque + clé libre sous décalage (E50 lot 1, E59 C4) | E70 « autokeys » | min (est.) | 2 | E79 pour masque + deux flux seulement (T3, T4) |
| 55 | 428 couples < 6 vérif. ; périodes > 26 / 20 | E71 | NT | 2 | non |
| 56 | autoclé hors dernier étage, autoclé clair, sous D7 | E71, W21-C | min (est.) | 2 | non |
| 57 | jeux retirés et décalage sous D7 | E71, W21-C | min-h (est.) | 2 | non |
| 58 | T2c Gromark et T3b contre les 20 mélanges | E71, W21-C | ~1,7 h et ~45 min (mes. : 5 min et 167 s par texte) | 0 | — (K4 à 0 système) |
| 59 | troisième tableau ; transposition sous D7 | E71 | h-NT | 1-2 | non (troisième tableau = territoire QG) |
| 60 | jeux retirés et décalage ; clé libre en X3/X4 ; AC en X3 | E72, W22-A | min (est.) | 2 (ND attendu) | X1 : E77 en partie |
| 61 | décalages AP 13-29 et > 52 | E72 | NT | 2 | non |
| 62 | lecture des cellules X1 | W22-A | — | 2 | E77 (test complet) |
| 63 | positions 34-62 non notées sous décalage ; peu de fausses bifides | E73 | — (limite de puissance) | 1-2 | non |
| 64 | lots à autoclé de E62 sous décalage | E74, W22-B L4 | — | 2 | E79 |
| 65 | A2 à décalage croisé | E74, W22-B | NT (v ≤ 1) | 2 | non |
| 66 | {G,M,V} ; pas sur une troisième période | E75, W23-C | — | 2 | E78 P1, P2a |
| 67 | E75 sous décalage (jeux 25-26) | constat W26-C (E75 a 25 jeux = base + 24 retirés, fiche W23-C) | min (est.) | 2 | non |
| 68 | Hill deux T ; Hill 3×3 mélanges sur 25 jeux ; jeux 25-26 ; H6 > 6 | E76, W23-B | h / min / min / NT | 1 | non |
| 69 | flux autres qu'AC sur jeux retirés ; jeux décalés ; amorces > 5 | E77, W23-A | min (est.) | 2 (ND au-delà de L 6) | non |
| 70 | 130 cellules à 4 vérif. non lues ; lecture des témoins V/PG | E77, W23-A | min | 0 | curiosité non retenue (E77 l. 896-902), zone non testable |
| 71 | jeux 25-26 | E78, W24-B | — | 2 | E83 P1 |
| 72 | trois pas ; deux clés + deux pas ; p > 20 avec deux pas ; q > 48 / > 26 | E78, W24-B | min (est.) / NT | 1-2 | non |
| 73 | jeux retirés ; composition exacte de deux autoclés (E59 C2b) | E79, W24-C | min (est.) | 2 | non |
| 74 | lettre perdue hors 34-63 | E79, W24-C | min (est.) | 1 | non (hors cribs : équivaut en grande partie au jeu de base, non vérifié) |
| 75 | autoclé clair comme flux | E80, W24-A | min (est.) | 1 | non |
| 76 | {RK,GR,GR} | E80, W24-A | — (mes. 170 s par texte) | 1 | E83 P3 |
| 77 | {GR,GR,GR} | E80, W24-A | min-h (est. : taille de RGG) | 1 | non |
| 78 | jeux retirés et décalés | E80 | — / h | 1 | décalés : E83 ; retirés : non |
| 79 | liste AGG à v = 4 tronquée | W24-A | min | 0 | — |
| 80 | colonnes inverses w 21 p 17-26 (F4) ; clé entre deux T de largeur 9-12 (R22) | E81, W25-T | min-h (est.) | 0 (motivées par C1, bruit) | non |
| 81 | quatre-carrés libres ; C5, E52, E75 non simulés | E81 | NT / min | 0-1 | non |
| 82 | colonnes à mot-clé du dictionnaire (T-A-T) ; double colonne large ; Amsco | E82, W25-A | ~1 jour (v2) / NT / NT | 1 | non |
| 83 | RGG sur M06-M20 ; P3 sur 5 mélanges | E83, W25-B | min | 0 | — (K4 à 0) |
| 84 | non recomptés par la session principale | E57-E83 (listes « Not recounted ») | min chacun | 0 | contrôles, pas des hypothèses |

84 lignes (une ligne regroupe les doublons entre entrée et fiche, et parfois plusieurs restes voisins). 19 lignes
sont entièrement couvertes ailleurs (1, 8, 10, 14, 15, 18, 23, 26, 39, 42, 43, 47, 48, 52, 62, 64, 66, 71, 76), 8 en
partie (9, 22, 29, 34, 35, 60, 78, et 14 au-delà de L 6) ; 7 sont de plausibilité 0 (45, 58, 70, 79, 80, 83, 84), 9
avec les « 0-1 » (50, 81).

---------------------------------------------------------------------------------------------------------------
## 3. Trous et incohérences (lignes de K4_BRIEF.md)

**T1. « Testable » à 0-2 vérifications qualifié MORT (E50 lot 1, l. 386-389 ; E59 C2, C3, l. 531-534).** Règle de
E50 et W17-C : une cellule est testable quand au plus 1 mélange sur 20 y est cohérent. Or K4 est cohérent dans 27
cellules testables de E50 lot 1 (0-2 vérif.), 63 de E59 C2 (1-2 vérif. ; work/W17-C/res/c2_resume.txt) et 12 182 de
C3 (work/W17-C/res/c3_resume.txt ; mélanges 5 804-20 450 en rang équitable), et l'entrée dit MORT. W17-C l'avait
écrit dans son plan (work/W17-C/plan.md l. 20-21 : « ou seulement dans des cellules à 0-2 vérifications où les
mélanges le sont autant »). Avec la même situation, E70 (l. 750-753) dit NON DISCRIMINANT et demande une fermeture par
lecture (faite en E73). Le critère « au plus 1 mélange » ne trie rien à 1-2 vérifications : chaque texte a des
milliers de cellules « testables » cohérentes. Ces parties sont COUVERTE-T (non testables), pas mortes.

**T2. Même écart, sans fichier relu : E61 C2 (l. 567-571 : K4 dans 6 598 cellules, ≤ 3 vérif., mélanges autant,
« DEAD ») ; E62 avec autoclé (l. 577-581 : ≤ 4 vérif., « DEAD in scope »).** La fiche W18-A disait « non discriminant ».
À relabelliser ND, comme E72 (l. 791-795), E79 (l. 939-940), E80 (l. 961-963).

**T3. Lettre perdue + autoclé dans les « 27 jeux » anciens (E50 lot 1, l. 387 ; E55 H3, l. 461 et 467).** La carte v2
(ligne D1) les comptait comme faits sous décalage. Dans work/W14-M/cells14.js (l. 25, 31), les jeux 25-26 décalent le
rang de clé mais lisent la source de l'autoclé à l'indice gravé i − L. Mon raisonnement (non vérifié par calcul) :
cela couvre les configurations où toutes les sources du second mot connu sont du même côté de la lettre perdue (au
décalage L ou L − delta près), pas celles où la lettre tombe entre les sources (ce que E74, l. 822-827, énumère par g).
D1 sur {M,V,AC} est donc PARTIEL. Pour E55 H3 : code non lu, même convention supposée (non vérifié).

**T4. E59 C4 sous décalage : dans aucune entrée.** La ligne 1 du rang (a) de la v2 citait « E59 C2-C5 » : C2 est dans
E79 ({AC,AC}), C3 dans E79 (lot E62 {AC,RK}), C5 dans E70 ; C4 (masque + clé libre + AC, ordres de E50 laissés) n'est
dans aucune, et E79 « Not done » (l. 949-950) ne le cite pas.

**T5. Fiche plus large que le brief : W18-A « Non fait : AC en premier étage de (M) » absent de E62 « Not done »
(l. 581).** De même W17-C « O3 p ≥ 4 » est dans E59 (l. 537) mais pas l'énumération limitée à 13^3 (« au-delà :
cohérent, non résolu », fiche W17-C).

**T6. Seuils d'alerte différents.** 6 vérifications là où aucun mélange n'en a : W23-C, W24-A (journal l. 2457-2458,
2571-2572) ; 8 vérifications : W17-C (plan l. 22), W22-B (journal l. 2279-2280), E69/E74. Cas qui changerait de statut
avec le seuil 6 : aucun au jeu de base (relu dans E69, E71, E74, E75). Hors critère : E75 jeux retirés 1 et 17, K4 à 7
là où aucun mélange (l. 860-861), lu : bruit.

**T7. Trois définitions de « testable »** : (i) ≤ 1 mélange cohérent (E50, E59, E62, E70, E72, E77, E78, E79) ; (ii)
vérifications structurelles ≥ 6 (E52-E58, E60, E71, E75, E76, E80 P2, E82) ; (iii) autres : E80 P1 « transitions −
paramètres ≥ 6 » et mort jugé à 4 (l. 955-956), E64 ≥ 8 digrammes, E66 « toutes égalités ». (i) dépend des 20 mélanges
et classe des cellules à 0 vérification comme testables (E78 P1 type a « 4 à 0 vérif. », fiche W24-B). Les verdicts
ne s'inversent pas, mais (i) ne doit pas se lire « mort ».

**T8. E82 « tous les couples parmi routes, rail, rotations simples et doubles » : VÉRIFIÉ** (paires_tat.txt). 25
couples ordonnés de familles (avec mots-clés), 0 non couvert ; tailles recalculées à 0,3-1,3 % des valeurs arrondies
de E65 (l. 609-612), exactes pour E82. Rotations simples = 34 002 − 33 722 = 280 : déduit, non écrit au brief. Mots-clés
× mots-clés : seulement les couples avec un mot ≥ 9 lettres (E65 l. 609) ; les autres ⊂ E16 (l. 70-71, w ≤ 8, clé
entre les deux). Portée : p ≤ 16, jeu de base, 2 tableaux × 2 signes ; mélanges M06-M20 non recomptés (E82 l. 1032).

**T9. E83 : part nouvelle par rapport à E80** (work/W25-V/reindex_w25b.txt ; lit_w25b_p2_AAG_d±1.txt). Lots à UN
autoclé (ARR, ARG, AGG) : pour L ≥ 40 + delta, ré-indexation de E80 ; c'est là que sont tous les systèmes ND de K4.
Nouveau pour K4 à 6 vérif. ou plus : AGG 4 (delta +1) + 1 (delta −1), ARG 1 (delta −1, « propre au décalage »), AAG 4 + 2
(deux autoclés, décalages 15-28 et 65-67, absents de E80 où AAG avait 0) : 12 systèmes, tous lus illisibles. Le
verdict « ND » de AAG, ARR, ARG, AGG dans E83 est hérité de E80 à 6 systèmes près ; la partie nouvelle (petits
décalages, où les vérifications abondent) est morte. P1 (lots de E78), RRR, RRG, F1-F5, R0 sous décalage : nouveaux en
entier (pas d'autoclé, pas de redondance). Ne pas compter deux fois la portée ND.

**T10. E75 « 25 jeux » = base + 24 retirés (fiche W23-C), pas les jeux 25-26.** Le brief (l. 839-863) ne le dit pas ;
la confusion « 25 jeux » / « jeux 25-26 » existe aussi pour E76 (fiche W23-B : 25 jeux = base + 24 retirés).

**T11. Brief l. 1093-1096 et l. 42-43 : les incohérences 1 et 2 de la v2 sont corrigées.** L'incohérence 3 (jeux décalés
non dits par exclusion) est en partie corrigée par les entrées E69-E83, pas pour E39-E55 (voir T3).

**T12. Brief l. 74 : « K5 still unpublished (13 Dec 2026) »** : la veille du 19/12 (journal l. 2827) n'y est pas portée.

---------------------------------------------------------------------------------------------------------------
## 4. Ce qui reste, classé

### Contrôle de la liste (a) de la v2, ligne par ligne (complément d)
| ligne v2 | lancée par | portée réelle | reste |
|---|---|---|---|
| 1 D1 sur E50 lot 2, E57, E58, E59 C2-C5, E60, E62 | E69 (E57 A3-A4, E58 B6, E60 G3-G4), E70 (E50 lot 2, E62 sans autoclé, E59 C5), E74 (E57 A1-A2, E58 B1-B5, E60 G1-G2), E79 (E62 avec autoclé, E59 C2, C3) | jeux 25-26, indice vrai, g énuméré pour AC | E59 C4 (T4) ; E50 lot 1 en partie (T3) ; combiné aux jeux retirés |
| 2 {GR,M,V} | E70 + E73 | p 1-7, 221 082 flux | p ≥ 8 NT ; amorces > 5 |
| 3 D7 pour E53, E57, E58 | E71 | T1 (E53), T2a-c (E57 A3, A1 en dernier, A4), T3a/T3a'/T3b (E58 B6, B2 en dernier, fenêtres K1-K3) | E57 A2 (AP), E58 B1, B3-B5 (AC hors dernier, AP), E60 sous D7 ; 428 couples NT |
| 4 A1-v1 : masque + AP ; progressive + mot-clé + flux | E72, E77 ; E75 (+ E78 pour {G,M,V}) | voir A1 | {AP,G,M} G libre X2-X4 ; {G,G,V} 3e clé NT ; zones ND |
| 5 Hill + routes, rail, rotations | E76 | 2×2 et 3×3, T avant/après, 25 jeux | Hill + deux T, + clé + T, jeux 25-26 |
| 6 D2 ; trois flux sans inconnue | E69 D2, E80, E83 | F1-F5 ; 9 multiensembles sur 10 de {AC, RK, GR} | {GR,GR,GR} ; 27 classes avec AP ou G ; ND aux décalages ≥ 65 |
| 7 T-A-T routes × doubles, doubles × doubles | E82 | entier (p ≤ 16) | rien |
Les 7 lignes ont été lancées. Il en reste des débris, aucun n'est une famille nouvelle.

### Complément a : ce que E81 change
Change : les cases dont la seule motivation était une curiosité tombent à plausibilité 0 — piste P6 du CLAUDE.md
(largeurs 7 et 21, C1) et ses suites E81/W25-T (colonnes inverses w 21 p 17-26 ; T-clé-T de largeur 9-12) ; la piste
P2 (anomalie Beaufort, C3) : toutes les classes qui la produiraient sont mortes ou non testables (E81 l. 990-992) ; la
note C5 de la case A-T-A ROUTE. C1 est exactement incompatible avec une clé additive alignée de période 7, 14, 21
(l. 988-991). Ne change pas : aucune exclusion n'est rouverte ni fermée ; E81 est NON CONCLUANT pour les familles à
sortie plate (bifide, trifide, Gromark, masques, double transposition, l. 1010-1011) : rien pour ou contre elles ; les
classes non testables restent non testables ; les trois tests « K5 » (l. 1017-1018) restent prêts.

### (a) Testable en minutes (moins d'une heure à 3 fils) — constat
**Le rang (a) ne contient plus aucune famille nouvelle.** Ce qui reste est fait de croisements de familles déjà mortes
au jeu de base avec une hypothèse d'erreur (lettre perdue, environ 7 % ; lettre connue fausse, environ 10 % : brief
l. 1147-1149 ; tableaux mélangés, non sourcé), de fermetures de cellules non discriminées, ou de classes pl 1 sans
source. Chance : la session principale estime chaque piste restante sous 0,05 % (journal l. 2183-2185) ; je n'ai pas
d'élément pour faire mieux.

| # | hypothèse exacte | programmes à réutiliser | coût | pl |
|---|---|---|---|---|
| a1 | Fermeture par lecture (méthode E73, étalonnée avant K4) des cellules « testables » cohérentes de K4 laissées MORTES par T1 : E50 lot 1 (27), E59 C2 (63), E59 C4 (2) ; modèle masque + clé périodique + autoclé, lu sur D = C ∓ C(i − L) | work/W22-C/resout.js, tirage.js, evalue_temoins.js ; listes work/W14-M/res/lot1_k4_coherentes_B.tsv, work/W17-C/res/c2_k4_testables.tsv | min (est. : E73 a traité 216 + 19 cellules, étalonnage compris, en ~40 min entre lancement à 03:43 et rendu avant 04:25, journal l. 2295, 2361) | 2 |
| a2 | {M,V,AC} sous lettre perdue avec g énuméré (définition E74) : E50 lot 1 (p 1-12, 3 ordres) et E59 C4, jeux 25-26 | work/W14-M/cells14.js (lot1Cell) ; work/W17-C/ (C4) ; dédoublonnage de g de work/W24-C/ ou work/W22-B/ | min (est. : 9 216 cellules × ≤ 13 configurations × 2 deltas × 21 textes) | 2 × D1 |
| a3 | E75 (deux clés + pas + flux) et E71 T1/T3a (tableaux différents) sous décalage, jeux 25-26 | work/W23-C/, work/W21-C/ ; patch d'indice de work/W25-V/patch_w25b_p1.js | min à dizaines de min (est. : C5 1,2e10 et T3a 6,6e11 systèmes par texte et par jeu) | 2 × D1 |
| a4 | D7 sur ce que E71 n'a pas pris : une clé libre + deux flux avec AC hors dernier étage ou AP (E58 B1, B3-B5), une clé + Gromark + flux (E60 G1-G4) | work/W21-C/ (propagation des valeurs de départ) | min à 1 h (est. : G4 7,8e12 systèmes au jeu de base, E60) | 2 |
| a5 | 24 jeux à lettre retirée pour les lots à masque sans jeux retirés : E70 partie 1, E50 lot 2, E59 C3-C5, E62 {AC,GR} | programmes de E70 (work/W21-B/), E62 (work/W18-A/) | min par lot (est.), h pour {AC,GR} | 2 × erreur |
| a6 | Ordres manquants masque + autoclé : E59 C3 (M,AC,RK ; RK,M,AC), AC premier en (M) (W18-A), composition exacte de deux autoclés (E59 C2b) | work/W17-C/, work/W18-A/ | min (est.) | 2, ND attendu (v ≤ 4 avec AC + masque, l. 577-578) |
Hors des 6 : {GR,GR,GR} (+ c) et autoclé clair comme flux (E80), 27 classes pl 1 à AP ou G, lettre perdue hors 34-63,
Playfair/bifide + autoclé clair, mots > 15 lettres : pl 1, minutes, aucune source.
**Pistes proposées pour la vague 27 (au plus 6), par plausibilité puis coût : a1, a2, a3, a4, a5, a6.** a1 et a2
tiennent dans un même sous-agent (même modèle {M,V,AC}) ; a3 et a4 dans un autre. Issue attendue : rien. Je ne
propose aucune de ces pistes comme susceptible de donner la méthode : ce sont des fermetures de portée.

### (b) Testable en heures — accord de l'utilisateur requis (aucune lancée depuis la v2)
| piste | coût | source |
|---|---|---|
| A-T-A colonnes à mot-clé w 9-17 | ~1-2 h (est., v2) | v2 |
| B11 clé 2D après une T | ~1-3 h (est., v2) | v2 |
| ordre (AC,T,V) | > 1 h (est., E61) | E61 l. 572-573 |
| RK + V + T (A-A-T) | quelques heures (est.) | v2 |
| bifide/trifide ou Playfair + clé libre p 4-5 | heures (est.) | E64, E66 |
| A-T-A Myszkowski et AMSCO w ≤ 8 | ~6 h (est.) | v2 |
| A-T Myszkowski w 9-10, AMSCO w 9-12 | 1-10 h (est.) | v2 (AMSCO : publié en partie, W4-L l. 65, L2 l. 1081-1082 ; non doublon pour w 9-12 : non vérifié) |
| triplets à tableau mot-clé (QG), 30 classes pl 2 | h à HP | v2 ; seule famille pl 2 encore VIDE |
| T-A-T colonnes à mot-clé du dictionnaire | ~1 jour (est.) | E82 l. 1035 |
| W4-G colonnes libres w 19-30 (recuit) | non établi | arrêté par l'utilisateur |
| W5-D tranche (b) | ~17 jours de carte (est.) | E63 |
| Nouveaux depuis la v2 : E57 A4 sur jeux retirés (~3 h, est. source) ; E60 G1, G3, G4 sur jeux retirés ; E65 + E82 sur jeux retirés (~25 h, est. : 17 + 47 min mesurées × 24) ; masque + trois flux ; amorces Gromark > 5 chiffres ; Hill + clé + T ; deux lettres perdues | h | lignes 19, 28, 33, 34, 40, 49, 68 du tableau |
La revue W26-L (en parallèle) peut rayer des lignes déjà publiées : non intégré ici.

### (c) Non testable avec les 24 lettres connues
Inchangé depuis la v2 (alphabets libres Q, GRID et N, triplets à périodes longues, quatre-carrés et deux-carrés libres,
Hill 3×3/4×4 + étage, colonnes larges et doubles au-delà de w 8 en exact, T-A-T DBL/MYSZ/AMSCO/FLEISS, B9, D5, D6,
D8, clé jetable ou livre inconnu), plus, mesuré aux vagues 21-25 : masque + clé p ≥ 8 (E70, E78) ; AP aux décalages
13-29 et > 52 (E72), au-delà de 9 en X1 (E77) ; autoclé aux décalages ≥ 65 avec deux flux (E80, E83 : ≤ 9 lettres
utiles) ; 428 couples de périodes de E71 ; Hill + autoclé clair L > 6 (E76) ; rétroaction x = clair hors 1-12 et
30-52 (E81) ; {G,G,V} avec troisième clé (E49). Ce qui les rendrait testables : K5 en profondeur (C de la carte), plus
de clair connu, ou une source sur la méthode.

---------------------------------------------------------------------------------------------------------------
## 5. Bilan (15 lignes)
1. Mortes là où 24 lettres donnent au moins 6 vérifications, lettre i en face de lettre i : deux clés libres (E39,
   E53), trois ou quatre aux jeux de périodes forts seulement (E49) ; masque + clé + un flux (p ≤ 7) ; une clé + deux
   flux (p ≤ 20) ; trois flux connus.
2. Mortes aussi : Hill 2×2/3×3 + un étage ou une transposition structurée ; Playfair + étage ou T ; bifide/trifide
   + étage (p ≤ 3), + T, + clé-mot ; clé entre deux transpositions structurées (p ≤ 16) ; clé à rétroaction (testable).
3. Les mêmes familles sous une lettre perdue ou ajoutée entre 34 et 63, sauf {M,V,AC} (T3, T4) et E71-E77.
4. Les mêmes avec tableaux différents par étage pour les lots à deux clés et une clé + deux fenêtres (E71).
5. Toutes les classes A1 de plausibilité 2 sans tableau mot-clé sont lancées ; restent vides les 30 à tableau mot-clé.
6. Les curiosités se réduisent à du bruit (E81) ; elles ne désignent aucune famille.
7. Ce que la campagne ne dit PAS : rien sur ce qui n'a que 0-5 vérifications (zones ND : petites cellules à masque,
   grands décalages d'autoclé, périodes longues) ; plusieurs entrées disent « mort » là (T1, T2).
8. Rien sur les alphabets libres à longue période, grilles, fractionnement par chiffres, couche de code, clé jetable.
9. Rien sur deux erreurs à la fois, ni sur une transposition combinée à une lettre perdue.
10. Rien hors des familles de transposition structurées (sauf colonnes w ≤ 17 et doubles w ≤ 8 en exact).
11. Le rang « minutes » ne contient plus que des fermetures de portée (a1-a6) ; aucune famille nouvelle.
12. Le rang « heures » est inchangé depuis la v2 (11 pistes + 7 restes), chacune sous 0,05 % selon le journal.
13. Ce qui rendrait testable le reste : K5 (même clé, ou mots codés communs), plus de clair connu, une source
    sur la méthode (Paradigm détient le secret depuis juin 2026, journal l. 2828).
14. Non vérifié ici : le code de E55 H3 (T3), les nombres de E59 C2-C3 en dehors des fichiers résumé lus.
15. Le nombre de cases vides ne mesure pas une chance.
