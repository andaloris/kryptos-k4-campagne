# W6-O — regard neuf (détail : work/W6-O/hypotheses.md)

**Aucun candidat. Aucune famille plausible restée intacte.** Il ne reste que des pistes à faible probabilité.

**Suppositions implicites**
- **Il n'y a aucune erreur dans les 24 couples.** C'est la plus fragile. K1 a une faute de clé, K2 une lettre omise. On estime à environ 10 % la probabilité qu'une lettre connue soit fausse, et à environ 7 % celle qu'un décalage entre 35 et 63 désaligne BERLINCLOCK. Toutes nos exclusions exactes cèdent à une seule erreur. Les exclusions statistiques (E11) tiennent.
- **La lettre i est en face de la lettre i.** Cette supposition est au contraire SOUTENUE. Dans le NYT 2010, Sanborn dit que les lettres 64-69 gravées, NYPVTT, se déchiffrent en BERLIN, et il donne la même forme en 2014 et en 2020. Les familles « transposition x clé » étaient donc improbables a priori.
- **Un seul système sur les 97 lettres** : non garanti.
- **La clé est réutilisable** : soutenu. K5 deviendra soluble une fois K4 résolu, ce qui va contre une clé jetable.

**Diagnostics** (plan déclaré avant ; témoins retrouvés, 9/9). Chacun est testé aussi avec une lettre fausse et avec le bloc 2 décalé de ±1.
- D1, clé « ligne + colonne » : largeurs 2-48, tous décalages, 8 flux, 9 400 systèmes par variante. K4 : c max 2, comme les mélanges (max 2).
- D2, clé périodique écrite en colonnes (T⁻¹∘Vig∘T) : largeurs 2-96, L 1-26, 158 080 systèmes. K4 : c max 1 (mélanges : 1,5 en moyenne).
- D3, clé qui repart à chaque mot, forme additive : 0 cohérent sur 352.
- Verdict : rien au-dessus du hasard.

**Familles** (probabilité résiduelle, coût)
1. F3, système déjà exclu + une erreur : autoclé, progressive, Gromark, Hill, Quagmire non périodique, rejoués sur 27 jeux de lettres connues. 1-3 %, quelques minutes avec le code existant.
2. F4, clé interrompue par mot, mot-clé court bouclé : 0,05 %, quelques secondes.
3. F2, suite : ordres de colonnes libres en largeur 9-14, clé courante en colonnes. 0,1 %, quelques minutes.
4. F5, clé lue sur la sculpture en superposition miroir (tableau ou panneau 14 x 31) : 0,05 %, quelques secondes une fois la grille transcrite.
5. F1 avec un masque libre : 0,1 %, environ une heure de code.

**Recommandation** : lancer F3 d'abord, avec les solveurs exacts validés de W3-M, W1-B, W3-H et W5-X, et le hasard mesuré sur des mélanges. C'est la seule piste où une supposition vraiment fragile rouvre ce qui est fermé. Baisser la priorité des transpositions encore ouvertes (W4-G en largeurs 27-30, W5-D).
