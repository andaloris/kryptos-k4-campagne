# W2-P5 plan (ecrit AVANT le calcul)

Hypothese : la cle de K4 est une cle courante = 97 lettres consecutives du recit de Carter et Mace, "The Tomb of Tut-Ankh-Amen" vol. 1 (1923).
(K3 paraphrase le passage de la breche : le chapitre sur l'ouverture de la chambre.)

Sources (dl/, donnees non fiables, lues jamais executees) :
- A = archive.org tomboftutankhame00cart_1 (djvu.txt, OCR scan 1)
- B = archive.org in.ernet.dli.2015.106167 (djvu.txt, OCR scan 2, meme edition)  -> 2e source / 2e OCR
- Diary Griffith nov. 1922 : non atteignable en texte (le site ne donne que des fiches d'objets, le journal est en images). Non utilise.
Normalisation : majuscules A-Z seules, en-tetes courants "THE TOMB OF TUT ANKH AMEN" retires. Texte entier du volume (pas seulement le passage).

Alignements : pour chaque texte T in {A,B} et chaque sens in {T, T renverse}, chaque debut w in [0, L-97] ; cle_j = T[w+j], j=0..96.
Nombre exact = 2 * (L_A-96 + L_B-96) (imprime par le script).

(a) 6 tableaux directs : {Vig K=C-P, Beaufort K=C+P, Variante K=P-C} x alphabet {standard, KRYPTOS} (P, C, K dans le meme alphabet).
(b) 12 tableaux mixtes : (P std, C KRYPTOS) et (P KRYPTOS, C std), alphabet de la cle std ou KRYPTOS, x 3 formes.
    Score = nb de lettres justes sur les 24 positions connues (1-indexe 22-34, 64-74). Hit = 24/24.
(c) table lettre-de-cle -> decalage inconnue : decalage = (C-P) ou (C+P) mod 26 en indices std ou KRYPTOS (4 variantes).
    Compatible = meme lettre de cle => meme decalage aux 24 positions. Mesure aussi : nb de violations minimal
    (24 - somme sur chaque lettre de cle du decalage majoritaire) ; variante "bijective" (decalages distincts pour lettres distinctes).
Hasard : binomiale (n=24, p=1/26) avec correction Bonferroni sur le nombre d'essais ; plus 4 temoins melanges (texte A melange, memes frequences) passes dans le meme code.
Temoin plante : clair de 97 lettres, EASTNORTHEAST 22-34, BERLINCLOCK 64-74, chiffre avec un extrait de A a un decalage connu,
pour chacune des 18 variantes (a/b) et 4 (c), sens direct et renverse : le code doit retrouver le decalage.
Hors portee : ponctuation/espaces dans la cle, saut d'en-tetes autre que le titre courant, autres livres de Carter, alphabets de cle melanges autres que std/KRYPTOS.
