// W10-V chiffre_E37_b.js -- témoin de remplacement T1b pour E37 {G,N} : le T1 de chiffre_E37.js (p = 8) tombe sous le
// seuil de testabilité du solveur (lfp 3,2 < 4 : 3 lettres connues par classe) ; T1b prend p = 5 (5 lettres par classe)
// et le pas maximal d = 25. Même modèle et même fonction enc que chiffre_E37.js.
// Lancer : node chiffre_E37_b.js -> temoins_E37_b.txt ; secrets ajoutés à secrets_E37.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
const { enc } = require('./chiffre_E37.js');
const r = L.rng(3702);
const rk = (n, m) => { const k = []; for (let j = 0; j < n; j++) k.push(Math.floor(r() * (m || 26))); return k; };
const cl = L.clairs();
const p = 5, d = 25, base = rk(5), dig = rk(97, 10);
const K = []; for (let i = 0; i < 97; i++) K.push(base[i % p] + d * Math.floor(i / p) + dig[i]);
const ct = enc(cl[3], L.KRY, L.STD, 'Beau', K);
fs.writeFileSync(__dirname + '/temoins_E37_b.txt', ct + '\n');
fs.appendFileSync(__dirname + '/secrets_E37.txt', `ecrit ${new Date().toString()}\nT1b {G,N} G: p=${p} d=${d} base=${base.join(',')} ; N: chiffres=${dig.join('')} ; s1=KRY s2=STD forme=Beau (c=K-p) clair#4\n`);
console.log(ct);
