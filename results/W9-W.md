# W9-W : Wheatstone, Slidefair, Portax, clé interrompue par une lettre
**Hypothèse** : K4 garde chaque lettre à sa place (ou dans sa paire) : quatre chiffres classiques jamais testés ici.
**Portée exacte** : W1 anneaux de 27 et 26 cases, 2 616 894 anneaux (654 267 alphabets mots-clés, std, KRYPTOS, 4 formes), 9 variantes (passage par le blanc, rôles inversés, I libre/std/KRYPTOS). W2 : 2 alphabets x 3 formes x 2 parités. W3 : p 1-12, définition conforme à la fiche officielle de l'ACA (9 exemples sur 9 reproduits le 17/12, valid_portax_aca.txt) et à l'exemple CryptoCrack. W4 : lettre d'interruption (26), L 1-16, côté chiffre ou clair, 12 flux. 27 jeux de lettres connues.
**Essais** : ~2,4e7 systèmes par texte (W1), 324 (W2), 648 (W3), 9,4e5 (W4) ; 201 textes (K4 + 200 mélanges).
**Témoins** : tous retrouvés, y compris les versions à une lettre fausse (voir resultats.md ; 2 témoins d'erreur non informatifs).
**Meilleur résultat contre le hasard** : aucun système cohérent sur K4, 24/24 comme avec une lettre retirée ; mélanges aussi 0. W2 : 1 paire concordante sur 11. FP 24/24 : W1 5e-5 à 2e-4 (I libre), 1e-25 (I fixe) ; W2 5e-15 ; W3 1e-30 à 3e-7 (p 7, 11, 12 non testables) ; W4 3e-32 à 9e-8.
**Verdict** : DEAD in scope pour les quatre familles (W3 sauf p = 7, 11, 12). Aucune alerte.
**Suites (spéculatives)** : (1) W1 avec anneau O quelconque (26!) et une lettre claire fausse.
