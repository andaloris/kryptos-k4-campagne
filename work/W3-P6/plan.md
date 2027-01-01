# W3-P6 — plan déclaré AVANT simulation (curiosité C1, largeurs 7 et 21)

## Statistiques (k4stats.js, déjà calculées sur K4)
- A = max sur r de #doublets (c[i]=c[i+1], i 0-indexé) avec i ≡ r mod 7. K4 : doublets 18,25,32,42,46,67 → A = 5 (r=4).
- B = nb de bigrammes verticaux répétés en largeur 21 = somme(n-1) sur les types (c[i],c[i+21]) vus n≥2 fois.
  K4 : B = 11 (les trois définitions surplus / paires / types donnent 11).
- F (« plat ») = IoC global ≤ 0,040 (K4 : 0,0361).
- Signature conjointe S = A≥5 ET B≥11 ET F.

## Nuls
- N1 : mélanges uniformes du chiffré K4 (F toujours vrai). Estimer P(A≥5), P(B≥11), P(S) — ~1e8 mélanges.
- N2 : lettres i.i.d. uniformes (contrôle).

## Familles candidates (liste fermée, 10)
Clairs : fenêtres aléatoires de 97 lettres du corpus work/W2-P4/dl/pg*.txt. Clés aléatoires uniformes.
Vig = C = P + k mod 26 (les variantes Beaufort/mixtes ont les mêmes statistiques de répétition à une bijection près).
- F1 Vigenère période 7 (référence ; exclu E2/E3).
- F2 Vigenère période 21 (référence ; exclu).
- F3 Transposition « inverse colonnes » largeur 21 (clair écrit colonne par colonne, ordre aléatoire, dans une grille
  de 21 de large ; lu par lignes) PUIS Vigenère période 7 sur les positions du chiffré.
- F4 Idem F3 puis Vigenère période 21.
- F5 Idem F3 puis clé courante anglaise (non périodique).
- F6 Même transposition en largeur 7 PUIS Vigenère période 7.
- F7 Vigenère période 7 PUIS transposition par colonnes largeur 7 (ordre aléatoire, écriture en lignes, lecture en colonnes).
- F8 Clé additive 2D en largeur 7 : k_i = a[i mod 7] + b[i div 7] (a, b aléatoires), sans transposition.
- F9 Permutation uniforme aléatoire PUIS Vigenère période 7.
- F10 Clé courante anglaise seule (référence non périodique).
2 M chiffrés par famille.

## Mesures et seuil d'attaque
Pour chaque famille : P(A≥5), P(B≥11), P(F), P(S) ; RV = P_fam(S) / P_N1(S), IC 95 % (Poisson sur les comptes).
Attaque directe sur K4 seulement si RV ≥ 100 avec borne basse ≥ 30 ET famille non exclue par E1-E14
(sinon : pas d'attaque, verdict sur la famille). Tout essai d'attaque compté, témoin planté d'abord.
