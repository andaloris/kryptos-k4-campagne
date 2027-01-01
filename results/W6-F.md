# W6-F : exclusions exactes rejouées avec UNE erreur (27 jeux)
**Hypothèse** : une lettre connue fausse, ou une lettre omise/ajoutée entre les blocs (indice du bloc 2 ±1), a caché le vrai système. Plan : work/W6-F/plan.md.

| Famille | Essais | Témoins | K4 contre mélanges | Verdict |
|---|---|---|---|---|
| Clé périodique p 1-52 | 5 260 | 4/4 | 0 ; mélanges 18,6 (200) | MORT |
| Hill 2x2, 3x3 | 1 080 | 4/4 | 0 ; mélanges 0 (200) | MORT |
| Hill 4x4 | 4,9e5 | 3/3 | 6, mélanges 1,7, rang 20/201 ; clairs illisibles | MORT |
| Fenêtre de chiffres | 25 jeux | 25/25 | base 12 (= brief) ; retraits 6, 22 : 9, hasard (rang 141/200) | non discriminant |
| Gromark décimal, un alphabet connu | 2,7e9 | 5/5 | 0 ; 2 mélanges seulement, trop permissifs | MORT |
| W3-M M1-M6 (+M3x, M5n, M6n) | 2,4e5/chiffre | 20/20 ; copie identique | K4 + 8 mélanges (30 prévus) | MORT |
| Quagmire non périodique, W1-B H2/H3, W3-P7, Gromark de Bean | NON REJOUÉES (code absent, 6,6e14 couples, recuit hors budget) | | | ouvert |

**F1, coïncidences distinctes** : K4 en a 6 (85 hits bruts), les mélanges 0 à 4. Toutes à FP 1,5e-3, aucune sous 1e-4. M5 KRYPTOS L=52, déjà notée par W3-M, répétée dans 21 jeux, ne relie que les positions 21 et 73. Aucune ne fixe les 73 autres lettres : pas un candidat.

**Limites** : mélanges F1 : 8, Gromark : 2 ; Hill 4x4 : écart g de 60 à 62 non couvert.
**Reprise** : `wsl.exe -d Ubuntu-22.04 -- bash /mnt/c/Users/utilisateur/Desktop/k4-campagne/work/W6-F/lancer_f1.sh` ; `node work/W6-F/gromark_f.js 30`.
**Verdict** : aucun jeu ne ressuscite une famille ; pas de candidat.
