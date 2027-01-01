'use strict';
// verif_naif17.js (W17-C) : compare c1lib.solve2 (jauge + profondeur + noyau) a une enumeration NAIVE de toutes les cles (k1, k2),
//   sans jauge, avec test direct "mu fonction injective". Petits cas p1 + p2 <= 4 ; 1500 instances plantees ou aleatoires.
//   Verifie aussi rank13 contre le rang calcule par enumeration de l'espace des solutions (nb de solutions = 13^(cols-rang)*2^.. non fait :
//   rank13 est controle sur cas simples : p1=1 doit donner arêtes - noeuds + composantes).
// Usage : node verif_naif17.js   Sortie : res/verif_naif17.txt
const fs = require('fs'), path = require('path'); const E = require('./enc14.js'); const L = require('./c1lib.js');
const rnd = E.prng(1717);
function naive(n, M, W, R1, R2, p1, p2) {
  const t1 = Math.pow(26, p1), t2 = Math.pow(26, p2);
  for (let a = 0; a < t1; a++) { const k1 = []; let t = a; for (let i = 0; i < p1; i++) { k1.push(t % 26); t = (t / 26) | 0; }
    for (let b = 0; b < t2; b++) { const k2 = []; let u = b; for (let i = 0; i < p2; i++) { k2.push(u % 26); u = (u / 26) | 0; }
      const mu = new Array(26).fill(-1); let ok = true;
      for (let e = 0; e < n && ok; e++) { const v = (W[e] + k1[R1[e]] + k2[R2[e]]) % 26; if (mu[M[e]] < 0) mu[M[e]] = v; else if (mu[M[e]] !== v) ok = false; }
      if (!ok) continue; const seen = new Set(); for (let m = 0; m < 26; m++) if (mu[m] >= 0) { if (seen.has(mu[m])) { ok = false; break; } seen.add(mu[m]); }
      if (ok) return true; } }
  return false;
}
let out = '', tot = 0, pos = 0, bad = 0, badr = 0;
for (let it = 0; it < 1500; it++) {
  const cfg = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 2], [1, 1], [2, 3], [3, 2]][Math.floor(rnd() * 8)];
  const [p1, p2] = (cfg[0] + cfg[1] <= 4 || it % 5 === 0) ? cfg : [1, 2];
  if (p1 + p2 > 5) continue;
  const nm = 2 + Math.floor(rnd() * 9), n = 3 + Math.floor(rnd() * 14);
  const M = [], R1 = [], R2 = [], W = [];
  const planted = rnd() < 0.5, nonInj = rnd() < 0.4;
  const perm = nonInj ? Array.from({ length: 26 }, () => Math.floor(rnd() * 7)) : E.permAlea(rnd).split('').map((c) => c.charCodeAt(0) - 65);
  const k1 = Array.from({ length: p1 }, () => Math.floor(rnd() * 26)), k2 = Array.from({ length: p2 }, () => Math.floor(rnd() * 26));
  for (let e = 0; e < n; e++) { const m = Math.floor(rnd() * nm), a = Math.floor(rnd() * p1), b = Math.floor(rnd() * p2); M.push(m); R1.push(a); R2.push(b);
    W.push(planted ? (((perm[m] - k1[a] - k2[b]) % 26) + 26) % 26 : Math.floor(rnd() * 26)); }
  const a = L.solve2(n, Int32Array.from(M), Int32Array.from(W), Int32Array.from(R1), Int32Array.from(R2), p1, p2, null);
  const b = naive(n, M, W, R1, R2, p1, p2);
  tot++; if (b) pos++; if (a !== b) { bad++; out += 'DESACCORD it=' + it + ' p=' + p1 + ',' + p2 + ' n=' + n + ' M=' + M + ' R1=' + R1 + ' R2=' + R2 + ' W=' + W + ' solveur=' + a + ' naif=' + b + '\n'; }
}
// rang : p1 = 1, doit valoir noeuds touches + 1 cle (rang de la matrice d'incidence) - composantes ; on le compare a un calcul independant par graphe
function rkGraph(n, M, R2, p2) { const par = {}; const f = (x) => { while (par[x] !== x) x = par[x]; return x; }; const nodes = new Set();
  for (let e = 0; e < n; e++) { const a = 'm' + M[e], b = 'k' + R2[e]; nodes.add(a); nodes.add(b); par[a] = par[a] || a; par[b] = par[b] || b; }
  for (const x of nodes) par[x] = x; for (let e = 0; e < n; e++) { const a = f('m' + M[e]), b = f('k' + R2[e]); if (a !== b) par[a] = b; }
  const comps = new Set([...nodes].map(f)).size; return nodes.size - comps; }
let rkbad = 0, rkn = 0;
for (let it = 0; it < 500; it++) { const p2 = 1 + Math.floor(rnd() * 7), n = 5 + Math.floor(rnd() * 20); const M = [], R1 = [], R2 = [];
  for (let e = 0; e < n; e++) { M.push(Math.floor(rnd() * 13)); R1.push(0); R2.push(Math.floor(rnd() * p2)); }
  const r = L.rank13(n, Int32Array.from(M), Int32Array.from(R1), Int32Array.from(R2), 1, p2); rkn++; if (r !== rkGraph(n, M, R2, p2)) rkbad++; }
out += 'instances ' + tot + ', coherentes (naif) ' + pos + ', desaccords ' + bad + ' ; rang p1=1 vs graphe : ' + rkn + ' cas, ecarts ' + rkbad + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'verif_naif17.txt'), out); console.log(out);
