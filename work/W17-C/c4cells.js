'use strict';
// c4cells.js (W17-C) : lot C4, equations et decision exacte pour les ordres (V,AC,M) [=O1, et (AC,V,M)=O2 par le test necessaire a k' libre]
//   et (AC,M,V) [=O3]. Moteur : lin26.decide (systeme lineaire mod 26, nu injectif).
//   O1 : A(P_i) = nu(C_i) - s nu(C_{i-L}) - k[(i+dl) mod p]  (i >= L connu) ; inconnues : nu aux lettres chiffrees touchees, k aux rangs touches.
//   O3 : a_j = A(C_j) - k[(j+dl) mod p] ; A(P_i) = nu(a_i) - s nu(a_{i-L}) ; cle enumeree (k[0] = 0, p <= 3), inconnues : nu aux valeurs a touchees.
//   v = n - rang Z13 des equations (hors jauge). budget = 13^d13 maximal enumere ; au-dela : coherence lineaire seule (non resolu, signale).
// Bibliotheque : require('./c4cells.js').
const X = require('./lib14.js'), LIN = require('./lin26.js');
const { AIDX, md } = X; const BUDGET = 400000, BUDGET3 = 2500; // O1 : 13^d13 <= 400000 ; O3 : 13^d13 <= 2500 (amendement)
const TXT = new Map();
function letters(text) { let a = TXT.get(text); if (!a) { a = Int32Array.from(text, (c) => c.charCodeAt(0) - 65); TXT.set(text, a); } return a; }
// O1 : renvoie {cons, resolved, v, n}
function o1Cell(text, set, p, L, s, A) {
  const C = letters(text); const a = AIDX[A]; const vm = new Int32Array(26).fill(-1); const km = new Int32Array(p).fill(-1); let nn = 0;
  const lst = [];
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i < L) continue; lst.push(e); const x = C[i], y = C[i - L]; if (vm[x] < 0) vm[x] = nn++; if (vm[y] < 0) vm[y] = nn++; }
  let nk = 0; for (const e of lst) { const r = (set.pos[e] + set.dl[e]) % p; if (km[r] < 0) km[r] = nk++; }
  const eqs = [];
  for (const e of lst) { const i = set.pos[e], r = (i + set.dl[e]) % p; eqs.push({ c: [[vm[C[i]], 1], [vm[C[i - L]], -s], [nn + km[r], -1]], r: a[set.pc[e]] }); }
  if (!lst.length) return { cons: true, resolved: true, v: 0, n: 0 };
  const d = LIN.decide(nn + nk, nn, eqs, true, BUDGET);
  return { cons: d.cons, resolved: d.resolved, v: lst.length - d.rank13, n: lst.length };
}
// O3 : une cle k (tableau de p entiers, k[0] = 0) ; renvoie {cons, resolved, v, n}
function o3Key(text, set, k, L, s, A) {
  const C = letters(text); const a = AIDX[A]; const p = k.length; const vm = new Int32Array(26).fill(-1); let nn = 0; const lst = [];
  const val = (j, e) => md(a[C[j]] - k[(j + set.dl[e]) % p]);
  const ai = [], aj = [];
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i < L) continue; lst.push(e); const x = val(i, e), y = md(a[C[i - L]] - k[(i - L + set.dl[e]) % p]); ai.push(x); aj.push(y); if (vm[x] < 0) vm[x] = nn++; if (vm[y] < 0) vm[y] = nn++; }
  if (!lst.length) return { cons: true, resolved: true, v: 0, n: 0 };
  const eqs = lst.map((e, q) => ({ c: [[vm[ai[q]], 1], [vm[aj[q]], -s]], r: a[set.pc[e]] }));
  const d = LIN.decide(nn, nn, eqs, s === 1, BUDGET3);
  return { cons: d.cons, resolved: d.resolved, v: lst.length - d.rank13, n: lst.length };
}
// O3 : cellule (p, L, s, A) : toutes les cles ; renvoie {any, any6, best, unres, nk}
function o3Cell(text, set, p, L, s, A) {
  const nk = Math.pow(26, p - 1); let any = false, any6 = false, best = -1, unres = 0, ncons = 0;
  for (let kc = 0; kc < nk; kc++) { const k = [0]; let q = kc; for (let r = 1; r < p; r++) { k.push(q % 26); q = (q / 26) | 0; }
    const r = o3Key(text, set, k, L, s, A); if (!r.cons) continue; ncons++; any = true; if (!r.resolved) unres++; if (r.v > best) best = r.v; if (r.v >= 6) any6 = true; }
  return { any, any6, best, unres, ncons, nk };
}
module.exports = { o1Cell, o3Key, o3Cell, BUDGET, BUDGET3 };
