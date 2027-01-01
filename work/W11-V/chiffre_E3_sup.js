// W11-V chiffre_E3_sup.js -- copie de chiffre_E3.js (même définition), témoin supplémentaire p = 45 pour le solveur de remplacement (b_q.js B3, p <= 48).
// écrit d'après le TEXTE du brief seulement.
// Lancer : node chiffre_E3.js (depuis work/W11-V). Lit work/W4-G/clairs.txt. Écrit temoins_E3_sup.txt ; affiche les secrets.
// Définition : période p ; pour chaque rang r = t mod p (t = 0..96) une permutation libre S_r de A-Z ; C_t = S_{t mod p}(P_t).
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const R = L.rng(304);
const clairs = L.clairs();
function perm() { const a = L.STD.split(''); for (let i = 25; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join(''); }
const out = [];
for (const [name, p, ci] of [['E3-T1b', 45, 0]]) {
  const S = []; for (let r = 0; r < p; r++) S.push(perm());
  const P = clairs[ci]; let C = '';
  for (let t = 0; t < 97; t++) C += S[t % p][L.STD.indexOf(P[t])];
  out.push([name, C]);
  console.log(`${name} clair=clairs[${ci}] p=${p} alphabets libres par rang (graine 304) ; S_0=${S[0]}`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_E3_sup.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
