// W10-V chiffre_E39_b.js -- témoin de remplacement T1b pour E39 (le T1 de chiffre_E39.js, périodes 4 et 44, est
// dégénéré : 4 divise 44, donc il se réduit à une seule clé de période 44). Mêmes fonctions que chiffre_E39.js.
// T1b : même tableau STD, étage 1 Beaufort (y = k - x) p1 = 5, étage 2 Vigenère p2 = 43 (5 et 43 premiers entre eux).
// Lancer : node chiffre_E39_b.js -> temoins_E39_b.txt ; secrets ajoutés à secrets_E39.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
const { stage, invStage } = require('./chiffre_E39.js');
const r = L.rng(3902);
const rk = p => { const k = []; for (let j = 0; j < p; j++) k.push(Math.floor(r() * 26)); return k; };
const cl = L.clairs();
const k1 = rk(5), k2 = rk(43); const pt = cl[2];
const ct = stage(stage(pt, L.STD, 'B', k1), L.STD, 'V', k2);
if (invStage(invStage(ct, L.STD, 'V', k2), L.STD, 'B', k1) !== pt) throw 'aller-retour';
fs.writeFileSync(__dirname + '/temoins_E39_b.txt', ct + '\n');
fs.appendFileSync(__dirname + '/secrets_E39.txt', `ecrit ${new Date().toString()}\nT1b meme tableau STD ; etage1 Beaufort p1=5 k1=${k1.join(',')} ; etage2 Vig p2=43 k2=${k2.join(',')} ; clair #3\n`);
console.log(ct);
