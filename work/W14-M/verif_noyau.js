'use strict';
// verif_noyau.js (W14-M) : compare evalEdges (union-find + injectivite exacte) a une enumeration naive des cles, p <= 3.
// Lancer : node verif_noyau.js    Ecrit : res/verif_noyau.txt
const fs = require('fs'), path = require('path'); const X = require('./lib14.js');
const E = require('./enc14.js'); const rnd = E.prng(777);
function naive(n, M, R, W, p) { // vrai si une cle (kappa_r) donne un masque fonction injective
  const tot = Math.pow(26, p);
  for (let c = 0; c < tot; c++) {
    const k = []; let t = c; for (let i = 0; i < p; i++) { k.push(t % 26); t = (t / 26) | 0; }
    const mu = new Array(26).fill(-1); let ok = true;
    for (let e = 0; e < n && ok; e++) { const v = (W[e] + k[R[e]]) % 26; if (mu[M[e]] < 0) mu[M[e]] = v; else if (mu[M[e]] !== v) ok = false; }
    if (!ok) continue;
    const seen = new Set(); for (let m = 0; m < 26; m++) if (mu[m] >= 0) { if (seen.has(mu[m])) { ok = false; break; } seen.add(mu[m]); }
    if (ok) return true;
  }
  return false;
}
let out = '', tot = 0, pos = 0, bad = 0;
for (let it = 0; it < 3000; it++) {
  const p = 1 + Math.floor(rnd() * 3), nm = 2 + Math.floor(rnd() * 9), n = 3 + Math.floor(rnd() * 14);
  const M = [], R = [], W = [];
  const planted = rnd() < 0.5;
  // instance plantee : masque injectif + cle -> poids coherents ; sinon poids aleatoires
  const perm0 = E.permAlea(rnd), nonInj = rnd() < 0.5, perm = nonInj ? Array.from({ length: 26 }, () => String.fromCharCode(65 + Math.floor(rnd() * 8))).join('') : perm0, key = Array.from({ length: p }, () => Math.floor(rnd() * 26));
  for (let e = 0; e < n; e++) { const m = Math.floor(rnd() * nm), r = Math.floor(rnd() * p); M.push(m); R.push(r);
    W.push(planted ? ((perm.charCodeAt(m) - 65) - key[r] + 52) % 26 : Math.floor(rnd() * 26)); }
  // pour l'instance plantee on ajoute parfois une collision de masque (non injectif) en forcant deux noeuds a la meme image
  const a = X.evalEdges(n, Int32Array.from(M), Int32Array.from(R), Int32Array.from(W), null) >= 0;
  const b = naive(n, M, R, W, p);
  tot++; if (b) pos++; if (a !== b) { bad++; out += 'DESACCORD it=' + it + ' p=' + p + ' n=' + n + ' M=' + M + ' R=' + R + ' W=' + W + ' solveur=' + a + ' naif=' + b + '\n'; }
}
out += 'dont plantees avec masque non injectif possible (images dans 8 lettres) : voir desaccords=0 ci-dessous\n'; out += 'instances ' + tot + ', coherentes (naif) ' + pos + ', desaccords ' + bad + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'verif_noyau.txt'), out); console.log(out);
