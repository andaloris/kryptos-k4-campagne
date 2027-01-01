// W11-V chiffre_E32.js -- chiffreur à l'aveugle pour l'audit de E32 (W7-H, chaque bloc connu testé seul), écrit
// d'après le TEXTE du brief et de results/W7-H.md seulement.
// Lancer : node chiffre_E32.js (depuis work/W11-V). Lit work/W4-G/clairs.txt, work/W3-P7/alphabets.txt (données).
// Écrit temoins_E32.txt ; affiche les secrets.
// Chaque témoin : positions 0-48 chiffrées par le système S1 (porte le bloc 1, 21-33), positions 49-96 par S2 (bloc 2, 63-73).
// Flux (alphabet clair Ap, alphabet chiffré Ac) : C-P : Ac(C) = Ap(P) + k ; C+P : Ac(C) = k - Ap(P).
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const R = L.rng(3232);
const clairs = L.clairs();
const kw = fs.readFileSync(path.join(__dirname, '..', 'W3-P7', 'alphabets.txt'), 'utf8').split(/\r?\n/).filter(x => x);
const ri = n => Math.floor(R() * n);
const rk = n => Array.from({ length: n }, () => ri(26));
const ks = k => k.map(x => L.STD[x]).join('');
function e(Ap, Ac, form, P, k) { const p = Ap.indexOf(P); return Ac[L.mod(form === 'C-P' ? p + k : k - p, 26)]; }
const out = [];
{ // T1 : S1 = clé progressive p = 6, d tiré, k_t = K[t mod 6] + d*floor(t/6), Ap KRYPTOS, Ac std, C+P.
  //      S2 = clé périodique p = 9 (n-2 du bloc 2), std/std, C-P.
  const P = clairs[0], K1 = rk(6), d = 1 + ri(25), K2 = rk(9); let C = '';
  for (let t = 0; t < 97; t++) C += t < 49 ? e(L.KRY, L.STD, 'C+P', P[t], K1[t % 6] + d * Math.floor(t / 6)) : e(L.STD, L.STD, 'C-P', P[t], K2[t % 9]);
  out.push(['E32-T1', C]);
  console.log(`E32-T1 clair=clairs[0] ; S1 (0-48) progressive p6 K=${ks(K1)} d=${d} k=K[t mod 6]+d*floor(t/6), clair KRYPTOS / chiffré std, C+P ; S2 (49-96) périodique p9 K=${ks(K2)} std/std C-P`);
}
{ // T2 : S1 = tableau à alphabet mot-clé (Quagmire III : même alphabet A des deux côtés), p = 5, C-P.
  //      S2 = autoclé par le chiffré, retard 70, KRYPTOS/KRYPTOS, C+P, amorce libre (k_t = Ac(C_{t-70})).
  const P = clairs[3], line = kw[ri(kw.length)].split(' '), A = line[1], K1 = rk(5), pr = rk(70); let C = '';
  for (let t = 0; t < 97; t++) {
    if (t < 49) C += e(A, A, 'C-P', P[t], K1[t % 5]);
    else C += e(L.KRY, L.KRY, 'C+P', P[t], t < 70 ? pr[t] : L.KRY.indexOf(C[t - 70]));
  }
  out.push(['E32-T2', C]);
  console.log(`E32-T2 clair=clairs[3] ; S1 (0-48) Quagmire III mot ${line[0]} alphabet ${A} p5 K=${ks(K1)} C-P ; S2 (49-96) autoclé chiffrée retard 70 KRYPTOS/KRYPTOS C+P, amorce ${ks(pr)}`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_E32.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
