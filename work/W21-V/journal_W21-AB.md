
### W21-A rendue (03:03) et vérifiée (03:14) : lettre perdue ou ajoutée, clé à rétroaction (E69)
Fiche 293 mots. Plan daté 02:36, témoins (02:41 à 02:48) avant les passes décalées de K4 (02:49 à 02:58). Aucun
processus laissé. Incident déclaré par l'agent : un essai de durée de la clé à rétroaction a tourné 7 s sur K4 avant
ses témoins, sortie effacée sans être lue ; sans effet, mon recomptage était fait à part, témoins d'abord.
Comparaison à mes recomptages (work/W21-V/compare_w21a.txt) : A3 et A4 à tous les niveaux (260 cellules), B6, G3, G4 à
6 vérifications ou plus (180 cellules), clé à rétroaction (840 cellules) : identiques pour les 21 textes, 0 écart.
Résultat : K4 jamais au-dessus du meilleur mélange, à aucun niveau ; rien pour la clé à rétroaction. MORT dans la
portée. Non couvert : les lots à autoclé (il faut la position de la lettre), E53 sous décalage, deux lettres ou plus.

### W21-B rendue (02:59) et vérifiée (03:14) : masque + clé + Gromark, lettre perdue sur les systèmes à masque (E70)
Fiche 295 mots. Plan daté 02:37, témoins 02:43, première passe K4 02:45. Aucun processus laissé.
Mes programmes, écrits à part : verif_mv.js (test exact masque + clé périodique + un flux ; contrôlé contre l'essai de
toutes les clés sur 30 000 petites instances, 0 désaccord ; mes 9 témoins retrouvés) et verif_d1_c.js (adapté de mon
recomptage de E62 ; mes 10 témoins retrouvés au bon décalage, absents sans décalage).
- Partie 1, ses deux passes décalées, E50 lot 2 sans et avec décalage (compare_w21b.txt) : identiques pour les 21
  textes (histogrammes, 28 lignes type et période, liste des cellules de K4), 0 écart.
- 17 lots masque + flux à delta 0, +1, -1 (d1c_delta*.txt) : identiques pour les 21 textes. Non recomptés : les 11
  lots à deux flux dont une clé progressive.
Résultat : K4 cohérent nulle part aux périodes 1 à 5 ni dans les types a, c, d (sans décalage) ; nulle part dans les
lots masque + flux décalés. Réserve que la fiche ne dit pas : aux périodes 6 et 7 du type b (clair, clé, masque,
flux) et du type d sous décalage, le test n'a que 0 à 2 vérifications. K4 y a 126 cellules cohérentes (24 et 41
sous décalage ; 16, 3 et 6 avec la fenêtre), moins que tous les mélanges (220 à 1 798) : ce n'est pas un signal
(les mélanges ne gardent pas les lettres répétées de K4 aux positions connues), mais ce n'est pas non plus une
exclusion. Inscrit « non discriminant » dans E70 ; fermeture possible en cherchant l'anglais sur les cases libres du
masque, cellule par cellule (à joindre à la piste de fermeture de la vague 22).
