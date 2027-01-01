'use strict';
// enc14.js (W14-M) : chiffreur de temoins, ECRIT SEPAREMENT du solveur (n'importe rien de lib14.js).
// Ce que ca fait : applique des etages alignes (lettre i en face de lettre i) a un clair de 97 lettres.
//   Etages : M (masque = permutation de lettres), V (cle periodique, forme vig/beau/var), AC (autocle par le chiffre
//   de CET etage, decalage L, amorce libre), RK (cle courante = une fenetre de 97 lettres, signe +-1).
//   Les indices se lisent dans le tableau T (std ou KRYPTOS) : idx(lettre) = T.indexOf(lettre).
// Usage module : const {chiffrer, prng} = require('./enc14.js'); chiffrer(clair, 'std'|'ka', [etages])
const TAB = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ka: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
function prng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function permAlea(rnd) { const a = []; for (let i = 0; i < 26; i++) a.push(String.fromCharCode(65 + i)); for (let i = 25; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a.join(''); }
function chiffrer(clair, tab, etages) {
  const T = TAB[tab]; const ix = (c) => T.indexOf(c); const lt = (v) => T[((v % 26) + 26) % 26];
  let cur = clair;
  for (const st of etages) {
    let out = '';
    if (st.t === 'M') { for (const c of cur) out += st.perm[c.charCodeAt(0) - 65]; } // masque : lettre -> lettre
    else if (st.t === 'V') {
      for (let i = 0; i < cur.length; i++) { const x = ix(cur[i]), k = st.key[i % st.key.length]; out += lt(st.form === 'vig' ? x + k : st.form === 'beau' ? k - x : x - k); }
    } else if (st.t === 'AC') {
      for (let i = 0; i < cur.length; i++) {
        const x = ix(cur[i]); const k = i < st.L ? st.primer[i] : ix(out[i - st.L]);
        out += lt(st.s === 1 ? x + k : st.s === -1 ? x - k : k - x); // s = 'b' : Beaufort
      }
    } else if (st.t === 'RK') {
      for (let i = 0; i < cur.length; i++) out += lt(ix(cur[i]) + st.s * ix(st.win[i]));
    } else throw new Error('etage inconnu');
    cur = out;
  }
  return cur;
}
module.exports = { chiffrer, prng, permAlea, TAB };
