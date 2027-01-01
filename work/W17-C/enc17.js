'use strict';
// enc17.js (W17-C) : chiffreur de temoins, ECRIT SEPAREMENT du solveur (n'importe ni lib14 ni c1lib ni c23lib).
// Ce que ca fait : applique des etages alignes a un clair de 97 lettres, dans un tableau T (std ou KRYPTOS : idx = T.indexOf).
//   Etages : {t:'M', perm}  masque lettre->lettre (perm = chaine de 26 lettres) ;
//            {t:'K1', k}  ajoute k[i % p] (indice du tableau) ;
//            {t:'K2', k1, k2}  ajoute k1[i % p1] + k2[i % p2] (indices du tableau) ;
//            {t:'AC', L, s, primer}  autocle par SA PROPRE sortie : out_i = in_i + s*out_{i-L} (i>=L), amorce sinon ;
//            {t:'AC3', L1, s1, L2, s2}  cle = DEUX lettres du chiffre final : out_i = in_i + s1*out_{i-L1} + s2*out_{i-L2} (termes absents = 0) ;
//            {t:'RK', win, s}  out_i = in_i + s*idx(win_i).
// Usage module : const {chiffrer, prng, permAlea} = require('./enc17.js'); chiffrer(clair, 'std'|'ka', [etages])
const TAB = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ka: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
function prng(seed) { let a = seed >>> 0; return function () { a = (a + 0x9E3779B9) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 16), 0x85ebca6b); t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; }
function permAlea(rnd) { const a = []; for (let i = 0; i < 26; i++) a.push(String.fromCharCode(65 + i)); for (let i = 25; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a.join(''); }
function chiffrer(clair, tab, etages) {
  const T = TAB[tab]; const ix = (c) => T.indexOf(c); const lt = (v) => T[((v % 26) + 26) % 26];
  let cur = clair;
  for (const st of etages) {
    let out = '';
    if (st.t === 'M') { for (const c of cur) out += st.perm[c.charCodeAt(0) - 65]; }
    else if (st.t === 'K1') { for (let i = 0; i < cur.length; i++) out += lt(ix(cur[i]) + st.k[i % st.k.length]); }
    else if (st.t === 'K2') { for (let i = 0; i < cur.length; i++) out += lt(ix(cur[i]) + st.k1[i % st.k1.length] + st.k2[i % st.k2.length]); }
    else if (st.t === 'AC') { for (let i = 0; i < cur.length; i++) { const k = i < st.L ? st.primer[i] : ix(out[i - st.L]); out += lt(ix(cur[i]) + (i < st.L ? k : st.s * k)); } }
    else if (st.t === 'AC3') { for (let i = 0; i < cur.length; i++) { let v = ix(cur[i]); if (i >= st.L1) v += st.s1 * ix(out[i - st.L1]); if (i >= st.L2) v += st.s2 * ix(out[i - st.L2]); out += lt(v); } }
    else if (st.t === 'RK') { for (let i = 0; i < cur.length; i++) out += lt(ix(cur[i]) + st.s * ix(st.win[i])); }
    else throw new Error('etage inconnu');
    cur = out;
  }
  return cur;
}
module.exports = { chiffrer, prng, permAlea, TAB };
