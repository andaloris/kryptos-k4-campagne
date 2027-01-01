// W17-A chiffreur17.js : CHIFFREUR de temoins, ecrit a part du solveur (n'importe NI lib15.js NI lib17.js).
// Hypothese chiffree : d_i = k1[i mod p1] + k2[i mod p2] + s_i (mod 26) ; d_i = idx(c_i) + sg*idx(p_i) (sg = -1 : d = c-p ; +1 : d = c+p),
//   donc idx(c_i) = d_i - sg*idx(p_i). Alphabet 'std' ou 'KRY'. Flux s :
//   ZERO : 0 ; AC : s_i = sig*idx(c_{i-L}) (i >= L, sinon amorce aleatoire) ; AP : s_i = sig*idx(p_{i-L}) ; G : s_i = dd*floor(i/q) ;
//   GR : s_i = sig*g_i, g Gromark base 10 (regle 1 : g_n = g_{n-L}+g_{n-L+1} ; regle 2 : g_n = g_{n-1}+g_{n-L}, mod 10, L = nb de chiffres de l'amorce).
// Usage : module : encrypt(spec) -> chaine de 97 lettres. spec = {plain, alph, sg, p1, p2, k1[], k2[], flux:{type, L, sig, q, dd, rule, primer[]}, amorce[] (valeurs de depart)}
// Sorties : aucune (module).
'use strict';
const AL = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const m26 = x => ((x % 26) + 26) % 26;
function gromarkSeq(rule, primer, n) {
  const L = primer.length, g = primer.slice();
  for (let i = L; i < n; i++) g.push(rule === 1 ? (g[i - L] + g[i - L + 1]) % 10 : (g[i - 1] + g[i - L]) % 10);
  return g;
}
function encrypt(spec) {
  const A = AL[spec.alph], n = spec.plain.length, ci = new Array(n), pi = Array.from(spec.plain, ch => A.indexOf(ch));
  const fl = spec.flux, g = fl.type === 'GR' ? gromarkSeq(fl.rule, fl.primer, n) : null;
  for (let i = 0; i < n; i++) {
    let s = 0;
    if (fl.type === 'AC') s = i >= fl.L ? fl.sig * ci[i - fl.L] : (spec.amorce ? spec.amorce[i] : 0);
    else if (fl.type === 'AP') s = i >= fl.L ? fl.sig * pi[i - fl.L] : (spec.amorce ? spec.amorce[i] : 0);
    else if (fl.type === 'G') s = fl.dd * Math.floor(i / fl.q);
    else if (fl.type === 'GR') s = fl.sig * g[i];
    const d = spec.k1[i % spec.p1] + spec.k2[i % spec.p2] + s;
    ci[i] = m26(d - spec.sg * pi[i]);
  }
  return ci.map(v => A[v]).join('');
}
module.exports = { encrypt, gromarkSeq, AL };
