// W25-T correction pour le nombre de regards (partie 1) et remarque sur la statistique S3.
// Usage : node correction.js  -> correction.txt. Entrées : aucune (valeurs corrigées publiées dans K4_BRIEF.md, recopiées
// ci-dessous avec leur source). Aucune donnée de K4 lue ici, sauf le clair connu (pour la remarque sur S3).
'use strict';
const fs = require('fs'); const out = [];
// p corrigées par la campagne elle-même (brief) : fait -> [basse, haute]
const P = { 'C1 (Bean 1/220 ; Barneyjm ~1/4)': [1 / 220, 0.25], 'C3 (W2-P2)': [0.05, 0.11], 'C4 (W9-Q/W9-E)': [0.05, 0.05],
  'C2 (modèle général)': [0.5, 0.5], 'C5 (E56 : 1 mélange sur 20 égal)': [0.05, 0.1], 'E52 lot B': [0.08, 0.08], 'E75': [0.09, 0.09] };
out.push('# correction (W25-T) : p corrigées publiées, par fait indépendant');
for (const [k, v] of Object.entries(P)) out.push(`  ${k} : ${v[0].toPrecision(2)} - ${v[1].toPrecision(2)}`);
const prodLo = Object.values(P).reduce((a, v) => a * v[0], 1), prodHi = Object.values(P).reduce((a, v) => a * v[1], 1);
out.push(`Produit des p corrigées (indépendance) : ${prodLo.toExponential(2)} - ${prodHi.toExponential(2)} (n'a pas de sens seul : chaque fait est le meilleur de son regard)`);
// binomiale : parmi M regards à p uniforme, P(au moins un <= 1/220) et P(au moins 5 autres <= 0,1)
const lnC = (n, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i); return s; };
const binGe = (n, p, k) => { let s = 0; for (let j = k; j <= n; j++) s += Math.exp(lnC(n, j) + j * Math.log(p) + (n - j) * Math.log(1 - p)); return Math.min(1, s); };
out.push('M regards (statistiques comparées au hasard)\tP(min p <= 1/220)\tP(>= 5 autres à p <= 0,1 : C3 C4 C5 E52 E75)\tproduit\tattendu à p <= 0,1');
for (const M of [20, 40, 100, 300, 1000]) {
  const a = 1 - Math.pow(1 - 1 / 220, M), b = binGe(M - 1, 0.1, 5);
  out.push(`${M}\t${a.toFixed(3)}\t${b.toExponential(2)}\t${(a * b).toExponential(2)}\t${(0.1 * M).toFixed(0)}`);
}
// remarque : clé Vigenère constante sur les mots connus -> (c+p) = 2p + k ; paires égales = paires p_i = p_j mod 13
const pl = 'EASTNORTHEAST' + 'BERLINCLOCK'; const h = new Array(13).fill(0); let s = 0;
for (const ch of pl) { const v = (ch.charCodeAt(0) - 65) % 13; s += h[v]++; }
out.push(`Remarque : avec une clé Vigenère std CONSTANTE aux 24 positions, S3 = paires p_i = p_j (mod 13) du clair connu = ${s} (>= 22) : S3 seul ne distingue pas une clé Beaufort concentrée d'une clé Vigenère presque constante (qui, elle, concentrerait aussi c - p).`);
fs.writeFileSync(__dirname + '/correction.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
