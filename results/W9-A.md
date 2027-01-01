# W9-A : lot A1 de la carte W7-C, 14 modeles a deux etages alignes (16/12/2026)

**Hypothese** : K4 = deux etages alignes sans source externe : {V,G} {V,W} {V,GRID} {V,N} {G,G} {G,W} {G,N} {G,AP} {AP,AP} {AP,W} {AP,GRID} {AP,N} {AC,W} {AC,GRID} (26 cases). A priori 0,1 %.

**Portee exacte** : periodes 1-24, retards d'autocle 1-96, grilles w 2-48 (tous decalages), mots-cles par mot (decoupages W6-G, 1-12 lettres), 4 couples d'alphabets (std/KRYPTOS clair x chiffre), formes Vig/Beau/Var, deux ordres quand AP/AC. 27 jeux (une erreur tolerable). Test exact par espace nul sur Z2 x Z13 ; temoins ; plan : work/W9-A/plan.md.

**Essais** : environ 3,8e8 systemes (structures x 4 alphabets x 27 jeux), 3,6e6 structures dont 1,0e6 testables (lfp >= 4).

**Temoins** : 33/35 retrouves ; les 2 echecs (M4b, M12c) viennent de la conception des temoins, remplaces par M4d, M12e (retrouves).

**Meilleur contre le hasard** : en 24/24, K4 n'a aucune coincidence testable (melanges : 0 a 2,7 en moyenne selon le modele). Avec une erreur ou un decalage : K4 0 a 39, melanges 0 a 388 ; rang K4 de 1 a 20 sur 21, jamais au-dessus du bruit. Aucun clair fixe de K4 ; aucune alerte.

**Verdict** : MORT dans la portee pour {V,G} {V,W} {G,G} {G,W} {V,N} {G,N} {AP,N} ; PEU DISCRIMINANT (jeux avec erreur : la moitie des melanges ont des coincidences) pour {V,GRID} {G,AP} {AP,W} {AP,GRID} {AC,W} {AC,GRID} ; {AP,AP} mort sur 5 % des structures, le reste NON TESTABLE. Les grands retards, grilles larges et mots-cles longs restent non testables (92 % des structures de {AP,GRID}). Aucun HIT.

**Suites (speculatives)** : 1. Lot A2 : les paires a source externe (RK, GR) restantes. 2. Mesurer le pouvoir des modeles peu discriminants avec des temoins a erreur pour fixer un seuil de retrait utile.

