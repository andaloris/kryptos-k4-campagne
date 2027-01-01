// W23-C chiffreur23.js : CHIFFREUR de temoins, ecrit a part du solveur (n'importe NI lib15, NI lib17, NI lib23).
// Hypothese chiffree : d_i = k1[i mod p1] + k2[i mod p2] + sum_j dd_j*floor(i/q_j) + s_i (mod 26) ; d_i = idx(c_i) + sg*idx(p_i), donc idx(c_i) = d_i - sg*idx(p_i).
//   Alphabet 'std' ou 'KRY'. spec.steps = [[dd, q], ...] (pas progressifs). Flux s (spec.flux) :
//   NONE : 0 ; AC : sig*idx(c_{i-L}) (i >= L, sinon amorce spec.amorce[i]) ; AP : sig*idx(p_{i-L}) ; WIN : sig*idx(win[i]) (win = chaine de 97 lettres, meme alphabet) ;
//   GR : sig*g_i, g Gromark base 10 (regle 1 : g_n = g_{n-L}+g_{n-L+1} ; regle 2 : g_n = g_{n-1}+g_{n-L}, mod 10, L = nb de chiffres de l'amorce).
// Usage : module : encrypt(spec) -> chaine de 97 lettres. Sorties : aucune (module).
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
    if (fl.type === 'AC') s = i >= fl.L ? fl.sig * ci[i - fl.L] : spec.amorce[i];
    else if (fl.type === 'AP') s = i >= fl.L ? fl.sig * pi[i - fl.L] : spec.amorce[i];
    else if (fl.type === 'WIN') s = fl.sig * A.indexOf(fl.win[i]);
    else if (fl.type === 'GR') s = fl.sig * g[i];
    let st = 0; for (const [dd, q] of (spec.steps || [])) st += dd * Math.floor(i / q);
    const d = spec.k1[i % spec.p1] + spec.k2[i % spec.p2] + st + s;
    ci[i] = m26(d - spec.sg * pi[i]);
  }
  return ci.map(v => A[v]).join('');
}
module.exports = { encrypt, gromarkSeq, AL };
