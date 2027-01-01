Fiche results/W20-B.md, 287 mots. Horaire lu dans ses fichiers : plan 23:47:50 (avant lui : validation par force
brute et tableau sans texte seulement) ; témoins 23:49-23:52 ; régression à partir de 23:53 ; première passe K4
00:04:12. Amendement 1 (00:08:44) : colonnes de largeur 8 sur K4 et M01-M05 seulement (règle de l'heure) ; plan du lot
clé-mot. Amendement 2 (02:10:07) : horaires corrigés, version finale du programme (colonne « carré » ajoutée),
calibrage de l'extension. Aucun processus laissé.
Contrôles de la session principale (work/W20-V/) :
- Q1 et Q2 : mêmes nombres de permutations (468 ; 52 988 ; 194 100) et même nombre de tests ; zéro système cohérent
  des deux côtés (moi : K4 partout ; M01 et M02 sur mots-clés, routes, rail, rotations).
- Son programme (w20b.exe) retrouve mes 8 témoins bifide et trifide dans la bonne cellule et la bonne famille : 8 sur
  8 (verifie_vtb.txt).
- Lot clé-mot Q3 recompté EN PARTIE avec mon solveur de W19-A (verif_q3.js ; validé d'abord sur ses 10 témoins Q3 :
  10 sur 10, rien d'autre de cohérent parmi 160 mots x 10 textes) : mots thématiques x 21 textes : 1 ligne des deux
  côtés (M02, KNOWS ; K4 rien) ; les 34 mots où il annonce une cohérence x 21 textes : 47 lignes des deux côtés, les
  mêmes ; tous les mots de 11 lettres pour K4 (73 014 mots, 7,7e8 tests) : 8 lignes des deux côtés, les mêmes ;
  @D1@ (compare_q3.txt). Aucun appel non résolu de mon côté.
- Résultat du lot clé-mot : K4 rien sur les 132 mots thématiques ni sur les 12 000 premiers mots de 4 lettres
  (mélanges : 0 à 2 lignes par texte). Extension à K4 SEUL sur les 749 544 mots de 4 à 15 lettres : 17 cellules
  cohérentes sur 16 mots (MRTD, BUTIC, CRINK, SOLEA, AIRMANSHIP, CANNABINOL, SUPERNALLY, AEROBACTERS deux fois,
  BAREINNAHME, FRACHTBRIEF, CYLINDROPHIS, FRUCTESCENCE, POLYHISTORIC, POKALFINALIST, MITTELSCHEITEL,
  UNERSCHWINGLICH), aucun thématique : 2,3e-5 par mot, contre 3,3e-5 par mot et par texte chez les mélanges (18
  cellules sur 539 042 mots-textes, échantillons de mots de 4 et de 11 lettres). K4 fait ce que fait le hasard.
- Coupe par étage, faite APRÈS coup par la session principale (donc à lire avec prudence) : K4 5 cellules avec la
  clé après F et 12 avant ; échantillons de mélanges 1 et 17. Rapporté aux tailles d'échantillon : p d'environ 0,2 ;
  sur les seuls mots de 11 lettres, K4 4 cellules pour 1,95 attendue, p d'environ 0,13. Pas un excès. Aucun calcul
  ajouté pour cela.
- Limite réelle du lot clé-mot : une cellule cohérente ne fixe pas le carré, donc rien ne s'y lit ; les lectures de
  la fiche (-7,0 à -8,5, lettres libres placées arbitrairement) ne prouvent rien dans un sens ni dans l'autre. Un
  vrai mot caché parmi les 17 ne se distinguerait qu'en cherchant les cases libres du carré qui donnent de
  l'anglais : NON FAIT, noté pour la vague 22 (même fermeture pour les 2 cellules Playfair de E67).
Non fait par l'agent : colonnes de largeur 8 sur 15 mélanges ; mots de plus de 15 lettres ; dictionnaire sur les
mélanges au-delà des échantillons.
Verdict : MORT dans la portée pour Q1 et Q2 ; clé-mot : rien de thématique, et le dictionnaire donne ce que donne le
hasard. Inscrit E68 au brief (sauvegarde work/W20-B/K4_BRIEF_avant_E68.md).
