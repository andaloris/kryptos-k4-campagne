# W6-G : cle interrompue, cle en colonnes a ordre libre, cle courante en colonnes (14/12/2026)

Plan et chiffres : work/W6-G/plan.md, resume.txt. Aucun candidat.

**A. Cle a mot-cle court repartant a chaque mot** (L 1-12, EAST|NORTHEAST ou EASTNORTHEAST, debut 1-22, 8 flux : 4 224 essais). Temoins 3/3. K4 : 0 coherent, 0 a une lettre fausse ; 30 melanges : 0 aussi. Deficit minimal K4 8 (melanges 8-10). **MORT.**

**B. Cle periodique en colonnes, ordres libres** (separation-evaluation). Portee faite : w 9-12, L 1-26, 2 sens, grille pleine/tronquee, 8 flux (~4,4e11 systemes) ; en plus w=13 (K4 + 5 melanges) ; w=14 seulement L 1-16 (K4, 10 s). Temoins 4/4 (w=9, 12 ; w=14 a ordre voisin du dernier enumere, retrouves seulement a leur L : 11 et 13).
K4 contre **30 melanges** (w 9-12, deficit 0) : c>=6 : K4 28, melanges 0-268 (moy. 49), rang 14/31 ; c>=8 : 0 partout ; c max 6 (melanges 5-7). Une lettre fausse et bloc 2 decale : K4 sans c>=8 ; melanges seulement 4 (rang non probant). w=13 : K4 c>=6 348, melanges (5) 0-256, c>=8 : 0. Aucune ligne coherente a c>=8 : donc aucune ne fixe les 73 autres lettres (aucun dechiffrement tente). **MORT dans la portee, bruit.**

**C. Cle courante en colonnes** (textes de W6-R, 442 162 fenetres distinctes, w 2-48, 8 dispositions, 6 formes : 3,9e7 systemes par chiffre et variante). Temoins 4/4 a 24/24. K4 : max 9 lettres justes (melanges 8-10, moy. 8,7) ; >=8 : 38 contre moy. 117 ; aucun >=23, y compris bloc 2 +-1. **MORT.**

**Non fait** : w=14 pleine portee (plus de 14 min sans finir, arrete), w 13-14 avec une lettre fausse, 30 melanges a w=13. 
**Reprise** : work/W6-G/run_B.sh, run_B_ext.sh ; `node testA.js cts_K4.txt melanges.txt` ; `testC.exe ../W6-R/textes.txt res_C 4 cts_K4.txt melanges.txt` ; `node resume.js`.
