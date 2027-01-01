// W27-B cout_g3.js : MESURE DU COUT du lot G3 {GR,RK} (aucun resultat sur K4) : jointure sur 4 positions (2 premieres equations) pour une cellule (arrangement, p) et les 324 variantes, sur donnees factices :
//   index des fenetres par tuple de 4 rangs (26^4), index des flux GR par tuple de 4 chiffres (10^4) ; par variante : 10^4 tuples GR x 26^2 tuples de fenetres compatibles = 6,76e6 recherches. Temps mesure, extrapole a 13 k cellules x 21 textes.
// Usage : node cout_g3.js   Entrees : fenetres.txt, plus aucune autre. Sortie : cout_g3_out.txt
'use strict';
const fs = require('fs');
const wins = fs.readFileSync('fenetres.txt', 'utf8').split(/\r?\n/).filter(x => x.length === 97);
const pos = [21, 22, 23, 24]; const xc = new Int32Array(26 ** 4);
for (const w of wins) { let k = 0; for (const p of pos) k = k * 26 + (w.charCodeAt(p) - 65); xc[k]++; }
const t0 = Date.now(); let surv = 0, lookups = 0; const NV = 324; const perm = i => (i * 7 + 3) % 26;
for (let v = 0; v < NV; v++) for (let g = 0; g < 10000; g++) { const d0 = g % 10; for (let a = 0; a < 26; a++) { const b = (a + d0 + v) % 26; for (let c = 0; c < 26; c++) { const d = (c + Math.floor(g / 10) % 10 + v) % 26; surv += xc[((a * 26 + b) * 26 + c) * 26 + d]; lookups++; } } }
const sec = (Date.now() - t0) / 1000; const cells = 40 * 1; // 20 p x 2 arrangements = 40 cellules, 324 variantes chacune
const txt = 'cout G3 : une cellule (324 variantes) : ' + lookups + ' recherches en ' + sec.toFixed(1) + ' s (node, 1 fil) ; survivants factices ' + surv + ' ; 40 cellules : ' + (40 * sec / 60).toFixed(0) + ' min par texte (1 fil), x21 textes : ' + (40 * sec * 21 / 3600).toFixed(1) + ' h (1 fil), ' + (40 * sec * 21 / 3600 / 3).toFixed(1) + ' h a 3 fils (hors verification des survivants)';
fs.writeFileSync('cout_g3_out.txt', txt + '\n'); console.log(txt);
