// W10-V chiffre_E43_sup.js -- témoins SUPPLÉMENTAIRES pour E43 (hors des 12 comptés), conçus APRÈS lecture du plan de
// W9-D (donc pas à l'aveugle ; ils servent à délimiter la portée réelle, pas à juger le solveur) :
//   S1 : mêmes paramètres que T1 de chiffre_E43.js (autoclé chiffrée, retard 69, QII-KRY, indicateur 7) mais alphabet
//        GUERTEN en construction 1 (la liste W9-L ne contient que la construction 1).
//   S2 : QI-std, autoclé CLAIRE, retard 5, lettre de clé lue dans l'alphabet du CHIFFRE (std) et non du clair (A) :
//        lecture « ACA » défendable que le modèle D2a de W9-D (r_P(P_{i-L})) ne couvre pas.
// Lancer : node chiffre_E43_sup.js -> temoins_E43_sup.txt ; secrets ajoutés à secrets_E43.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
const { enc, dec } = require('./chiffre_E43.js');
const r = L.rng(4302);
const rk = n => { const k = []; for (let j = 0; j < n; j++) k.push(Math.floor(r() * 26)); return k; };
const cl = L.clairs(); const out = [], sec = [];
{ const A = L.kwAlpha1('GUERTEN'); const par = { lag: 69, primer: rk(69), ind: 7 }; const pt = cl[0];
  const ct = enc(pt, 'QII-KRY', A, 'autochiffre', par); if (dec(ct, 'QII-KRY', A, 'autochiffre', par) !== pt) throw 'S1';
  out.push('S1\t' + ct); sec.push(`S1 QII-KRY autochiffre GUERTEN construction1 A=${A} lag=69 ind=7 clair#1`); }
{ const A = L.kwAlpha1('DEVILSHIP'); const par = { lag: 5, primer: rk(5) }; const pt = cl[1];
  const ct = enc(pt, 'QI-std', A, 'autoclair', par); if (dec(ct, 'QI-std', A, 'autoclair', par) !== pt) throw 'S2';
  out.push('S2\t' + ct); sec.push(`S2 QI-std autoclair (cle lue dans l'alphabet du chiffre, std) DEVILSHIP construction1 A=${A} lag=5 clair#2`); }
fs.writeFileSync(__dirname + '/temoins_E43_sup.txt', out.join('\n') + '\n');
fs.appendFileSync(__dirname + '/secrets_E43.txt', `ecrit ${new Date().toString()}\n` + sec.join('\n') + '\n');
console.log(sec.join('\n'));
