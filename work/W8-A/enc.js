// W7-C : moteur de chiffrement / dechiffrement par etages (ecrit a part des solveurs ; sert aux temoins et aux dechiffrements).
// Lettres = indices std 0-25. Un etage : {type, alpha, form, ...}. Formes : Vig y=x+k, Beau y=k-x, Var y=x-k (indices de alpha).
// Types : V {key[], d (glissement, defaut 0)}, RK {text[], off}, GR {g[]}, AC {L, primer[]}, AP {L, primer[]}, M {perm[26]},
//         GRID {w, o, a[], b[]}.  delta : indice de cle t(j) = j (j<63) ou j+delta.  Date : 14/12/2026.
'use strict';
const { AIDX, ALET, md } = require('./common.js');
function kval(st, t) {
  switch (st.type) {
    case 'V': { const p = st.key.length; return st.key[t % p] + (st.d || 0) * Math.floor(t / p); }
    case 'RK': return AIDX[st.alpha][st.text[st.off + t]];
    case 'GR': return st.g[t];
    case 'GRID': return st.a[(t + st.o) % st.w] + st.b[Math.floor((t + st.o) / st.w)];
  }
  throw new Error('kval ' + st.type);
}
const F = { Vig: (x, k) => x + k, Beau: (x, k) => k - x, Var: (x, k) => x - k };
const FI = { Vig: (y, k) => y - k, Beau: (y, k) => k - y, Var: (y, k) => y + k };
function stage(st, inp, dir, delta) {
  const n = inp.length, out = new Array(n);
  if (st.type === 'M') { const inv = new Array(26); st.perm.forEach((v, i) => inv[v] = i); for (let j = 0; j < n; j++) out[j] = dir > 0 ? st.perm[inp[j]] : inv[inp[j]]; return out; }
  const A = AIDX[st.alpha], Lt = ALET[st.alpha];
  // dir>0 : inp = entree x, out = sortie y ; dir<0 : inp = sortie y, out = entree x
  for (let j = 0; j < n; j++) {
    let k;
    if (st.type === 'AC') k = j >= st.L ? A[dir > 0 ? out[j - st.L] : inp[j - st.L]] : A[st.primer[j]];
    else if (st.type === 'AP') k = j >= st.L ? A[dir > 0 ? inp[j - st.L] : out[j - st.L]] : A[st.primer[j]];
    else k = kval(st, j >= 63 ? j + delta : j);
    out[j] = Lt[md((dir > 0 ? F : FI)[st.form](A[inp[j]], k))];
  }
  return out;
}
function encrypt(stages, P, delta = 0) { let x = P; for (const s of stages) x = stage(s, x, 1, delta); return x; }
function decrypt(stages, C, delta = 0) { let x = C; for (let i = stages.length - 1; i >= 0; i--) x = stage(stages[i], x, -1, delta); return x; }
// Gromark ACA base 10 : amorce de L chiffres, k_n = k_{n-L} + k_{n-L+1} mod 10
function gromark(primer, n) { const g = primer.slice(); const L = primer.length; while (g.length < n) g.push((g[g.length - L] + g[g.length - L + 1]) % 10); return g; }
// clair de controle (anglais, 97 lettres, lettres connues a leur place)
const CTRL = 'THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEOLDTOWERWHEREWEMETATNOON' + 'BERLINCLOCK' + 'STRUCKMIDNIGHTONTHEWALL';
if (CTRL.length !== 97) throw new Error('CTRL');
module.exports = { encrypt, decrypt, gromark, CTRL, CTRLA: Array.from(CTRL, c => c.charCodeAt(0) - 65) };
