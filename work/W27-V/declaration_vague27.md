
## Vague 27 (19/12) : déclaration avant calcul
Choix : les fermetures de portée en minutes que la carte v3 (E84) classe en tête, a1 à a4. Ce ne sont pas des
familles nouvelles : elles referment deux trous réels de ce que le brief disait couvert ({M,V,AC} sous lettre perdue,
E59 C4 sous décalage), corrigent une étiquette (cellules dites mortes à 0-2 vérifications) et complètent la lettre
perdue et les tableaux différents sur les vagues 21 et 23. Non retenues : a5 (jeux à lettre retirée des lots à masque,
en heures pour {AC,GR}) et a6 (ordres manquants masque + autoclé, « non discriminant » attendu). Chance de chaque
piste : sous 0,05 % (avis de la session principale, inchangé) ; issue attendue : rien. Après cette vague, il ne
restera en minutes que a5, a6 et des débris sans source : la suite demandera l'accord de l'utilisateur (pistes en heures).
Deux sous-agents Sonnet, 3 fils au plus chacun, pas de carte graphique, lots de 15 minutes au plus.

### W27-A : masque + clé + autoclé par le chiffré, sous lettre perdue (g énuméré), puis fermeture par lecture
- Hypothèse : masque libre (26!) + clé périodique libre + autoclé par le chiffré, ordres de E50 lot 1 (M,V,AC ; V,M,AC ;
  M,AC,V ; p 1 à 12 ; L 1 à 96 ; 2 tableaux ; 2 signes ; masque côté clair ou chiffré : 9 216 cellules) et de E59 C4 ;
  une lettre omise (g 34 à 63) ou en trop (g 34 à 62) entre les mots connus ; rang de clé à l'indice vrai, source de
  l'autoclé lue sur le chiffré vrai selon g, configurations dédoublonnées sur g.
- Essais prévus : 9 216 cellules x au plus quelques centaines de configurations (lags x classes de g) x 2 deltas par
  texte pour E50 lot 1 ; 5 760 cellules de même pour E59 C4. Le tableau sans texte de l'agent fixera les nombres.
- Partie 2 : lecture (méthode de E73, étalonnée avant K4) des 92 cellules cohérentes de K4 dites « mortes » (E50 lot 1 :
  27 ; E59 C2 : 63 ; E59 C4 : 2) et de celles de la partie 1.
- Critères : test exact ; MORT si rien de cohérent ; NON DISCRIMINANT si K4 n'est cohérent qu'en dessous de 6
  vérifications comme les mélanges ; ALERTE à 6 vérifications ou plus sans mélange, ou lecture au-dessus de -5,2.
- Témoins : chiffreur à part, dont un g placé entre les sources lues par le second mot connu (le cas que l'ancien
  calcul manquait). Régression : delta 0 redonne E50 lot 1 et E59 C4.

### W27-B : lettre perdue sur E75 et E71 ; tableaux différents pour E58 B1, B3-B5 et E60 G1-G4
- Partie 1 : E75 (deux clés libres + pas progressif + un flux, lots C1 à C5) et E71 (tableaux différents, lots T1 et
  T3a) rejoués sur les jeux 25 et 26 (indice vrai ; g énuméré pour l'autoclé de C1). Régression : jeu 0.
- Partie 2 : tableaux différents par étage (classe D7, définition de E71) pour E58 B1, B3, B4, B5 puis E60 G1 à G4, au
  jeu de base ; arrêt au premier lot qui ne tient pas en tranches de 15 minutes (G4 : 7,8e12 systèmes, sans doute non
  fait). Régression : tableaux identiques redonnent E58 et E60.
- Critères et témoins : comme W27-A ; testable à 6 vérifications ou plus ; K4 contre 20 mélanges.
Consignes complètes : work/W27-V/consigne_W27-A.txt, consigne_W27-B.txt (produites par fait_consignes.js).
