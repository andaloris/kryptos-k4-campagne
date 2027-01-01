'use strict';
// resout28.js (W28-A, reprise 26/12) : decide avec un budget eleve la seule cellule K4 « non resolue » a v >= 4 de acfirst:GR (res/nu/acfirst_GR_k4v4.tsv : flux, L2, L1, s1, s2, tableau, v, non resolu).
// Usage : node resout28.js [budget=2e8]     Sortie : res/resout28.txt
const fs = require('fs'), path = require('path');
const X = require('./lib21.js'), LIN = require('./lin26.js');
const budget = +(process.argv[2] || 2e8); let out = '';
const G = X.loadGromark(), Ci2 = [X.idxText(X.K4, 0), X.idxText(X.K4, 1)];
for (const l of fs.readFileSync(path.join(__dirname, 'res', 'nu', 'acfirst_GR_k4v4.tsv'), 'utf8').split('\n').filter(Boolean)) {
  const [w, , L1, s1, s2, A] = l.split('\t').map(Number); const y = G.rows[w], Ci = Ci2[A], a = X.AIDX[A]; const vm = new Int32Array(26).fill(-1); let nn = 0; const lst = [];
  for (let e = 0; e < 24; e++) { const i = X.CRIB_POS[e]; if (i < L1) continue; const g = X.md(Ci[i] + s2 * y[i]), h = X.md(Ci[i - L1] + s2 * y[i - L1]); if (vm[g] < 0) vm[g] = nn++; if (vm[h] < 0) vm[h] = nn++; lst.push({ c: [[vm[g], 1], [vm[h], -s1]], r: a[X.CRIB_LET[e]] }); }
  const t0 = Date.now(), d = LIN.decide(nn, nn, lst, s1 === 1, budget);
  out += 'flux ' + G.ids[w] + ' L1 ' + L1 + ' s1 ' + s1 + ' s2 ' + s2 + ' tableau ' + A + ' : equations ' + lst.length + ', inconnues ' + nn + ', v ' + (lst.length - d.rank13) + ', d13 ' + d.d13 + ', coherent ' + d.cons + ', resolu ' + d.resolved + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s\n';
}
fs.writeFileSync(path.join(__dirname, 'res', 'resout28.txt'), out); console.log(out);
