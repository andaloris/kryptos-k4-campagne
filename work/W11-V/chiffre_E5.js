// W11-V chiffre_E5.js -- chiffreur à l'aveugle pour l'audit de E5 (autoclé, clé progressive, deux couches périodiques),
// écrit d'après le TEXTE du brief seulement.
// Lancer : node chiffre_E5.js (depuis work/W11-V). Lit work/W4-G/clairs.txt. Écrit temoins_E5.txt ; affiche les secrets.
// Conventions : tableau d'alphabet A, a(x) = rang dans A, lettre de clé lue dans A.
//   Vig C = A[a(P)+a(K)], Beau C = A[a(K)-a(P)], Var C = A[a(P)-a(K)].
//   T1 autoclé par le CLAIR, retard L : K_t = P_{t-L} pour t >= L, amorce libre pour t < L.
//   T2 deux couches périodiques : X = E1(P, K1_{t mod p1}) puis C = E2(X, K2_{t mod p2}), t = 0..96.
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const R = L.rng(505);
const clairs = L.clairs();
function enc(form, A, p, k) {
  const a = x => A.indexOf(x);
  if (form === 'Vig') return A[L.mod(a(p) + a(k), 26)];
  if (form === 'Beau') return A[L.mod(a(k) - a(p), 26)];
  return A[L.mod(a(p) - a(k), 26)];
}
const rk = n => { let s = ''; for (let i = 0; i < n; i++) s += L.STD[Math.floor(R() * 26)]; return s; };
const out = [];
{ // T1 : autoclé claire, retard 42, Beaufort KRYPTOS
  const P = clairs[1], Lg = 42, primer = rk(Lg); let C = '';
  for (let t = 0; t < 97; t++) C += enc('Beau', L.KRY, P[t], t < Lg ? primer[t] : P[t - Lg]);
  out.push(['E5-T1', C]);
  console.log(`E5-T1 clair=clairs[1] autoclé par le clair, retard ${Lg}, Beaufort KRYPTOS, amorce ${primer}`);
}
{ // T2 : deux couches périodiques p1 = 8 (Vig std) puis p2 = 11 (Beau KRYPTOS) ; p1 + p2 = 19
  const P = clairs[4], k1 = rk(8), k2 = rk(11); let C = '';
  for (let t = 0; t < 97; t++) C += enc('Beau', L.KRY, enc('Vig', L.STD, P[t], k1[t % 8]), k2[t % 11]);
  out.push(['E5-T2', C]);
  console.log(`E5-T2 clair=clairs[4] couche1 Vig std p8 clé ${k1} ; couche2 Beau KRYPTOS p11 clé ${k2}`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_E5.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
