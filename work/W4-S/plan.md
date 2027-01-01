# W4-S — plan (écrit AVANT tout calcul, 14/12/2026)

## Indices retenus (sources dans sources.md)
- Lot RR Auction n° 2001 (PRIMAIRE, catalogue du vendeur, oct.-nov. 2025) : l'archive contient « the original coding
  system for K4 », les « coding charts » de K1-K3, une « alternate K1 plaintext and coding chart » (1988) et une
  « alternate K4 plaintext and coding chart now known as K5 » (1988). K5 est donc une variante de K4 du même type que
  la variante de K1 : un clair + UNE table de codage.
- Lettre de Sanborn du 12/11/2025 (PRIMAIRE via transcription) : en 1988 il a fait plusieurs versions des clairs avec
  des longueurs et un codage différents pour tenir sur le cuivre ; il assimile la méthode à la clé.
- AFP 20/11/2025 (RAPPORTÉ) : K5 « similar but not identical » ; Sanborn : clair trouvé « without the coding method or the key ».

## Ce qui n'est PAS testable
- K4/K5 en profondeur : attend la publication de K5 (W2-P3, inchangé).
- « Plusieurs versions de longueur et de codage différents » : ne fixe aucun paramètre.
- Rôle du morse, de l'Égypte 1986 : thématique, aucune règle précise.

## DÉCISION (avant tout calcul, consigne de l'utilisateur du 14/12) : H1 NON LANCÉE
H1 a déjà été tentée publiquement avec code publié : https://github.com/Barneyjm/kryptos-k4 (oct. 2026), clé courante
anglaise et allemande sur 842 006 alphabets mot-clé, « every Quagmire arrangement », témoins mélangés : K4 dans le bruit.
Source jugée fiable (code et journaux publiés), portée plus large que la mienne (29 066 alphabets). Aucune autre hypothèse
précise ne découle des faits sourcés (voir « Ce qui n'est PAS testable ») : aucun calcul fait. Essais : 0.

## H1 (seule hypothèse envisagée — abandonnée, voir ci-dessus) : table de K4 = tableau à alphabet mot-clé comme K1, clé courante en anglais
Parallèle « alternate K1 ... coding chart » / « alternate K4 ... coding chart » : la table de K4 serait un tableau de
Vigenère à alphabet désordonné par mot-clé (comme le tableau KRYPTOS de K1), mais la clé serait un texte anglais
NON périodique (le périodique est mort : E2, E3, E4). Le brief n'a tué la clé courante anglaise que pour les tableaux
standard et KRYPTOS, et pour des textes précis (E7, E13, E17).

Portée exacte :
- Alphabets X : 29 064 alphabets mot-clé (liste work/W3-P7/alphabets.txt) + standard + KRYPTOS.
- Paires (alphabet clair A, alphabet chiffré B) : (X,X) Quagmire III, (std,X) Quagmire II, (X,std) Quagmire I.
- Formes : k = B⁻¹(c) − A⁻¹(p) (Vigenère), k = B⁻¹(c) + A⁻¹(p) (Beaufort), k = A⁻¹(p) − B⁻¹(c) (Variante), mod 26.
- Étiquetage de la lettre de clé : std[k] ou X[k].
- Positions de clair = positions de chiffré (hypothèse habituelle), clé alignée sur la position (pas de transposition).
- Test : la clé implicite aux 24 positions (13 lettres en 22-34, 11 lettres en 64-74) doit être de l'anglais.
  Note = moyenne log10 des 18 quadgrammes internes (table work/W2-P4/quadgrams.txt).
- Essais : 29 066 × 3 paires × 3 formes × 2 étiquettes (doublons non retirés) ≈ 523 000 systèmes.
- Hasard : même calcul sur 100 chiffrés mélangés (permutation aléatoire des 97 lettres) ; on compare le maximum K4 à la
  distribution des maxima mélangés.
- Témoin planté : clair de contrôle (data/candidats_clair.json), alphabet mot-clé pris dans la liste, Quagmire III
  Vigenère étiquetage X, clé = passage anglais de pg1342 ; il doit sortir au 1er rang. Un second témoin en Quagmire I
  Beaufort étiquetage std.
- Critère : « intéressant » si le maximum K4 dépasse le 99e centile des maxima mélangés ET les deux fragments se
  lisent en anglais. Un vrai hit exigerait en plus de retrouver le texte-clé (73 lettres restantes) : hors portée ici.
