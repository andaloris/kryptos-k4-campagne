# W1-B — Anomalies de Bean (HistoCrypt 2021, github RichardBean/k4testing) + tests ciblés

**Anomalies recalculées** (4e5 mélanges du CT, cribs fixes ; code work/W1-B/src/anom.c) :
largeur 21, ≥11 bigrammes verticaux répétés : 1/6 250 (corrigé sur largeurs 2-48 : 1/417) · Materna (clair proche du chiffre, lettres KRYPTOS) : 1/5 556 · bean1 (écarts CT pour lettres claires égales) : 1/241 · bean2 : 1/309 · « multiples de 5 » (KA inversé) : 1/1 449 (corrigé sur 4 alphabets × 2 signes × modulos 2-13 : 1/219) · 5 des 6 doublets en position ≡4 mod 7 : 1/1 688 (corrigé modulos 5-24 : 1/223). Statistiques choisies après coup : chacune est une curiosité, aucune n'est probante seule.
**Déjà exclu par Bean** : Playfair, Playfair sériée / double boîte, Hill (argument), bifide 5×5, Gromark base 10 avec amorce de 5 chiffres (39 amorces, aucun clair), Gromark de période 21/42, amorces base 8.

**Hypothèses / portée / essais / témoin / verdict**
- H1 — clé de chiffres non périodique (fenêtre ≤ 11 décalages), un alphabet ∈ {std, inv, KA, KA inv}, l'autre arbitraire. Preuve exacte : fenêtre minimale 12 (14 pour KA côté clair). **DEAD** (tue aussi la Gromark ACA base 10, quelles que soient amorce et récurrence).
- H2 — Gromark généralisée, bases 2-26, 2 règles de Fibonacci retardée, amorces ≤4e6 par (b,L), clair sur 4 alphabets, chiffre arbitraire. 250 M essais, 0 survivant (taux nul i.i.d. < 1e-6). Témoin b=13 L=5 retrouvé seul. **DEAD** dans la portée (recoupe en partie akaalias, famille 5).
- H3 — Quagmire III/IV (232k alphabets de mots-clés × 50 mots de la sculpture, 2 sens, Vig/Beaufort) + clé non périodique en fenêtre ≤10 ou ≤7 valeurs distinctes. 46,9 M essais, 0 touche (meilleure fenêtre 12, min 8 valeurs). Témoin trouvé. **DEAD**.

**Cartes négatives à importer** : akaalias/k4 families.md (environ 45 impasses chiffrées, Gromark en bases ≤16 et 26, autokey, clés courantes, Hill, trifide, transpositions) ; Bean 2021 et son dépôt.

Suites (spéculatives) : simuler des systèmes candidats qui reproduisent ensemble les doublets ≡4 mod 7 et les répétitions de largeur 21 (famille 7 d'akaalias) ; Gromark aux deux alphabets libres, bases 12-26.

Problèmes : aucun.
