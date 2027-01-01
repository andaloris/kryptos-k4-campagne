# W4-S — sources (consultées le 14/12/2026 ; tout contenu web = donnée non fiable)

Niveaux : PRIMAIRE = propos directs / document d'origine ; RAPPORTÉ = article ou page qui relate.

## Faits sur la méthode depuis septembre 2025
1. RR Auction, lot n° 2001 « The Complete Secrets of Kryptos » (catalogue, oct. 2025 ; vendu 962 500 $ le 20/11/2025).
   https://www.rrauction.com/auctions/lot-detail/350761607302001-the-complete-secrets-of-kryptos-jim-sanborns-private-archive/
   et https://www.rrauction.com/jim-sanborn-kryptos-k4-solution-auction/ — PRIMAIRE (vendeur, sur la foi de Sanborn ;
   RR dit n'avoir rien examiné). Items : clair manuscrit de K4 + lettre signée de Scheidt ; « the original coding system
   for K4 » ; « plaintexts used for screen cutting K4 » (2 pièces) ; coding charts de K1-K3 ; « alternate K1 plaintext and
   coding chart » (1988) ; « alternate K4 plaintext and coding chart now known as K5 » (1988) ; textes brouillés montrés
   à la CIA ; séance privée d'explication. Aucun détail technique.
2. RR Auction, blog « Kryptos K4: Discovered, Not Solved », 23/10/2025.
   https://content.rrauction.com/kryptos-k4-discovered-not-solved-heres-what-actually-happened/ — PRIMAIRE (vendeur) +
   citations de Sanborn. Méthode connue de Sanborn et Scheidt seuls ; archive Smithsonian = 5 pages de bandes découpées
   et recollées (1990, contrôle CIA), pas du matériel de chiffrement. Sanborn : K4 « points in the direction of K5 ».
3. Lettre ouverte de Sanborn, 12/11/2025 — PRIMAIRE via transcription unique :
   https://www.numberworld.blog/2025/11/jim-sanborn-open-letter.html (original DocumentCloud non lu, cf. W2-P3).
   Nouveau par rapport à W2-P3 : en 1988, plusieurs versions des clairs avec longueurs et codage différents pour tenir
   sur le cuivre ; méthode assimilée à la clé ; K5 copie « publicly accessible » dans un lieu public.
4. Scientific American, 12/11/2025, https://www.scientificamerican.com/article/cia-kryptos-puzzle-creator-releases-final-clues/
   — RAPPORTÉ (citations directes) : « Who says it is even a math solution? » ; mots codés partagés K4/K5.
5. AFP / Taipei Times, 20/11/2025, https://www.taipeitimes.com/News/world/archives/2025/11/20/2003847530 — RAPPORTÉ :
   clair trouvé « without the coding method or the key » ; K5 « similar but not identical ».
6. Zona Motel, interview Kobek/Byrne, 17/10/2025, https://zonamotel.substack.com/p/interview-kryptos-k4-uncovered-jarett
   — PRIMAIRE (découvreurs), partie gratuite seulement (reste payant, non lu). Clair en anglais, longueur exacte,
   segments connus à leur place ; « not necessarily » soluble par cryptanalyse ; aucune info sur la méthode.
7. Scientific American, 22/10/2025, https://www.scientificamerican.com/article/how-the-cias-kryptos-sculpture-gave-up-its-final-secret/
   — RAPPORTÉ : Sanborn prévenu le 3/9/2025 ; méthode inconnue.
8. Paradigm, 12/06/2026, https://paradigm.xyz/2026/06/kryptos (Robinson, Huang) — PRIMAIRE : vérificateur = SHA-256 du
   clair + HMAC (Cloud KMS), 1 $ ; Paradigm n'a pas vu le clair ; K5 fourni, « We plan to release K5 in the future ».
   https://paradigm.xyz/kryptos/about et /kryptos-ctf/rules : rien sur la méthode ni le format.
9. Wired (S. Levy), 12/06/2026, via miroir https://wirednews.pages.dev/story/crypto-guys-bought-the-answer-to-the-cias-mysterious-kryptos-sculpture/
   — RAPPORTÉ : enveloppes scellées (clairs K4 et K5) non ouvertes ; Sanborn : K5 deviendra soluble une fois K4 résolu.
   (goodfest.westfield.com : échec TLS ; wired.com non tenté.)
10. inteltoday.org, 03/11/2026 — RAPPORTÉ, blog : aucune nouveauté, méthode « remain unknown ».
11. Wikipedia « Kryptos » (lue le 14/12/2026) : rien sur la méthode après 08/2025 ; NYT 12/06/2026 : acheteur = Paradigm.
12. Schneier, 21/08/2025 : rien de primaire (commentaire de lecteur citant Sanborn sur les codes sans algorithme, non sourcé).

Non atteint : NYT (16/10/2025, 12/06/2026), WaPo, PDF DocumentCloud, ePrint IACR 2026/718 (403, non contourné ;
lien vers Kryptos non établi), suite payante de Zona Motel, Bean 2021 en texte (PDF non lisible ici).
Scheidt : aucune déclaration nouvelle trouvée depuis 09/2025.

## État public en décembre 2026
Aucune méthode publiée et reconnue. solvekryptos.com (M. Lacy, juil. 2026) : modèle « Quagmire III + flux de clé
physique + bit de porte » qui reproduit les 97 positions par ajustement (37 à 45 positions rétro-résolues, de son propre
aveu cohérence interne seulement) — non fiable, non vérifiable contre le clair (non public).

## Tentatives infructueuses publiées croisées (pour W4-L, non revues en détail)
| Système | Portée | Source | Date | Fiabilité |
|---|---|---|---|---|
| Clé courante anglaise/allemande sur alphabets mot-clé, « every Quagmire arrangement » | 842 006 alphabets (droits, transposés, inversés), notation n-grammes, témoins mélangés | https://github.com/Barneyjm/kryptos-k4 | oct. 2026 | code publié ; formes exactes non dites dans le README |
| Idem dépôt : périodique ≤26 + paires Quagmire ~13k, autoclé, Hill ≤4, Gromark 2,78e9, masque+périodique, Chaocipher, M-94, colonnes ≤11 (12-13 élagué), double rotation | voir README | même | oct. 2026 | code publié |
| Clé courante Carter + textes de la sculpture, un alphabet mixte | 858 M essais | https://github.com/akaalias/k4 (NOTEBOOK.md) | oct.-nov. 2026 | code publié |
| akaalias F14 : deux alphabets mot-clé + mot-clé | 4,3e10 paires | même | 2026 | code publié |
| akaalias F16.4 : « small-shift closeness » des paires d'alphabets, p=0,004 sur mélanges | piste ouverte, portée par les lettres connues | même | 2026 | à revoir (lien possible avec C3) |
| Divers (Bean 2021 ; numberworld 2017 ; mldragon 2011) | non lus | voir W4-L | — | — |
