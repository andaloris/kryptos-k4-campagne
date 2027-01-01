// W11-V chiffre_E40.js -- chiffreur à l'aveugle pour l'audit de E40 (W9-B), écrit d'après le TEXTE du brief, de
// results/W9-B.md et de la DÉFINITION des modèles B2 et B10 dans work/W9-B/plan.md (pas du code).
// Lancer : node chiffre_E40.js   (depuis work/W11-V)
// Lit : work/W3-P7/alphabets.txt (liste de mots-clés : données), work/W4-G/clairs.txt.
// Écrit : temoins_E40.txt ; affiche les paramètres secrets (recopiés dans secrets_E40.txt).
// Conventions : positions t = 0..96 ; alphabet mot-clé A (ligne de alphabets.txt, éventuellement lu à l'envers) ;
//   T1 (B2, M>QG) : masque libre M (permutation de A-Z) côté clair, puis Quagmire III Vigenère : C = A[A^-1(M(P)) + K_{t mod p}].
//   T2 (B10, {G,QG}) : Quagmire I (clair dans A, chiffre std), forme Beaufort, clé progressive :
//        std(C) = K_{t mod p} + d*floor(t/p) - A^-1(P)   (mod 26).
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const R = L.rng(4040);
const lines = fs.readFileSync(path.join(__dirname, '..', 'W3-P7', 'alphabets.txt'), 'utf8').split(/\r?\n/).filter(x => x);
const clairs = L.clairs();
const out = [];
const rk = p => { let k = []; for (let i = 0; i < p; i++) k.push(Math.floor(R() * 26)); return k; };
const kstr = k => k.map(x => L.STD[x]).join('');
// T1 : B2 M>QG, p = 9 (bord de la portée morte M>QG p<=9)
{
  const ln = lines[Math.floor(R() * lines.length)].split(' '); const A = ln[1];
  const perm = L.STD.split(''); for (let i = 25; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const M = perm.join(''); const p = 9; const K = rk(p); const P = clairs[3];
  let C = '';
  for (let t = 0; t < 97; t++) { const x = M[L.STD.indexOf(P[t])]; C += A[L.mod(A.indexOf(x) + K[t % p], 26)]; }
  out.push(['E40-T1', C]);
  console.log(`E40-T1 (B2 M>QG) clair=clairs[3] ; mot ${ln[0]} alphabet ${A} (sens direct) ; masque M(A..Z)=${M} ; p=${p} clé ${kstr(K)} ; QIII Vigenère C=A[A^-1(M(P))+K]`);
}
// T2 : B10 {G,QG}, type I, Beaufort, alphabet lu à l'envers, p = 14 (bord), d tiré dans 1..25
{
  const ln = lines[Math.floor(R() * lines.length)].split(' '); const A = ln[1].split('').reverse().join('');
  const p = 14; const K = rk(p); const d = 1 + Math.floor(R() * 25); const P = clairs[4];
  let C = '';
  for (let t = 0; t < 97; t++) C += L.STD[L.mod(K[t % p] + d * Math.floor(t / p) - A.indexOf(P[t]), 26)];
  out.push(['E40-T2', C]);
  console.log(`E40-T2 (B10 G+QG) clair=clairs[4] ; mot ${ln[0]} alphabet lu à l'envers ${A} ; type I (clair A, chiffre std) Beaufort ; p=${p} clé ${kstr(K)} ; d=${d}`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_E40.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
