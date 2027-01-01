# W4-K : plan déclaré avant calcul (14/12/2026)

Hypothèse : K4 empile une ou deux couches à mot-clé tirées du vocabulaire de la sculpture, avec une transposition
placée à n'importe quel rang. Suite de W3-K, qui se limitait aux trois clés PALIMPSEST, ABSCISSA, KRYPTOS (mais
jusqu'à trois couches).

Mots-clés (fichier mots.txt, figé avant le calcul) : tous les mots distincts d'au moins 4 lettres des clairs de K1,
K2 et K3 et du morse des dalles, avec leurs fautes d'origine, plus une liste courte de noms liés à la sculpture
(KRYPTOS, PALIMPSEST, ABSCISSA, BERLIN, CLOCK, EAST, NORTHEAST, LAYERTWO, IDBYROWS, SANBORN, SCHEIDT, WEBSTER,
WELTZEITUHR, ALEXANDERPLATZ, URANIA, EGYPT, CARTER, TUTANKHAMUN, LODESTONE, COMPASS, DYAHR, HILL, YAR et les
orthographes corrigées des fautes). Les clairs de K1-K3 sont cités de mémoire (textes publics).

Couches : chaque mot, toutes ses phases ; Vigenère, Beaufort, Variante ; alphabet standard ou KRYPTOS.
Empilements : 1 ou 2 couches, transposition insérée après 0, 1 ou 2 couches.
Transpositions : les mêmes que W3-K (aucune ; rotations simples et doubles, largeurs 2 à 48 ; tous les ordres de
colonnes, largeurs 2 à 8, 2 sens ; colonnes PALIMPSEST ; chaque permutation et son inverse).

Test : clé entièrement connue, donc comparaison directe des 24 lettres ; 26^-24 par hasard par configuration.
Témoins : deux chiffrés plantés (un par type de transposition), retrouvés avant de lancer K4.
Contrôle : nombre de configurations à 6, 7, 8 lettres justes d'affilée comparé à l'attendu par hasard.
