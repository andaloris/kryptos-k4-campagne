'use strict';
// cells27.js (W27-A) : constructeurs de cellules LISIBLES (entree de lis27.js) pour les cellules du LOT A (E50 lot 1, avec classes de g) et de E59 C2 (deux autocles, delta 0).
// Role   : transforme (texte, parametres de la cellule) en {type, p, A, C[97], T[97], R[97], JUGE[97]} : flux t tel que D_i = C_i - t_i.
//   LOT A : t_i = A(e[src]) (signe '-') ou -A(e[src]) (signe '+') ; src = source lue sur le chiffre vrai, en indice grave ; rang = x mod p ; type a (cote clair) ou b (cote chiffre).
//     Delta non nul : zone jugee = positions 0-33 et 63-96 ; la source n'est retenue que si elle est LA MEME pour toutes les valeurs de g de la classe (la lecture vaut alors pour tout g de la classe) ;
//     positions 34-62 : flux inconnu (non notees).
//   C2 (delta 0) : mode 0 : D = C_i + s1 C_{i-L1} + s2 C_{i-L2} (i >= L2) ; mode 1 : D = C_i - s2 C_{i-L2} - s1 C_{i-L1} + s1 s2 C_{i-L1-L2} (i >= L1+L2) ; type a, p = 1.
// Usage  : bibliotheque : require('./cells27.js').
const L7 = require('./lib27.js'); const X = L7.X; const { AIDX, md } = X;
const N = 97;
function readerA(text, delta, cl, p, A, sg, side) {
  const Ci = X.idxText(text, A), T = new Array(N).fill(null), R = new Int32Array(N), JUGE = new Array(N).fill(false);
  for (let i = 0; i < N; i++) {
    JUGE[i] = delta === 0 || i <= 33 || i >= 63;
    if (!JUGE[i]) continue;
    const x = delta === 0 ? i : (i <= 33 ? i : i + delta), z = x - cl.L; R[i] = x % p;
    if (z < 0) continue;
    let s0 = null, ok = true;
    for (const g of cl.gs) { const s = L7.srcOf(delta, g, z); if (s < 0) { ok = false; break; } if (s0 === null) s0 = s; else if (s !== s0) { ok = false; break; } }
    if (!ok) continue;
    T[i] = sg === 0 ? Ci[s0] : md(-Ci[s0]);
  }
  return { type: side === 0 ? 'a' : 'b', p, A, C: Ci, T, R, JUGE };
}
function readerC2(text, mode, L1, L2, s1, s2, A) {
  const Ci = X.idxText(text, A), T = new Array(N).fill(null), R = new Int32Array(N), JUGE = new Array(N).fill(true);
  const Lm = mode === 0 ? L2 : L1 + L2;
  for (let i = Lm; i < N; i++) T[i] = md(mode === 0 ? -(s1 * Ci[i - L1] + s2 * Ci[i - L2]) : (s2 * Ci[i - L2] + s1 * Ci[i - L1] - s1 * s2 * Ci[i - L1 - L2]));
  return { type: 'a', p: 1, A, C: Ci, T, R, JUGE };
}
module.exports = { readerA, readerC2 };
