'use strict';
// reg_c2_17.js (W17-C) : regression 3. Le test "fonction injective sur D" de C2/C3 (c23lib.checkInj), reduit a UNE autocle par le chiffre
//   (D_i = A(C_i) + s A(C_{i-L}), i >= L), doit redonner "masque + autocle par le chiffre" (E20) : on le compare, pour K4 et les 20 melanges,
//   a la cellule (p = 1, cote clair) du lot 1 de W14-M (cells14.lot1Text, qui contient E20 : cle constante absorbee par le masque).
//   Jeu de base. Ecrit res/reg_c2_17.txt.   Usage : node reg_c2_17.js
const fs = require('fs'), path = require('path'); const X = require('./lib14.js'), K = require('./c23lib.js'), C14 = require('./cells14.js');
const texts = X.loadTexts(); const S = X.SETS[0]; const buf = new Int8Array(C14.NC1); let n = 0, bad = 0, k4 = 0, k4t = 0;
const P = new Int32Array(32), D = new Int32Array(32);
const cons = []; for (let t = 0; t < 21; t++) { cons.push(new Int8Array(2 * 96 * 2)); }
for (let t = 0; t < 21; t++) { C14.lot1Text(texts[t], S, buf);
  for (let A = 0; A < 2; A++) { const Ci = X.idxText(texts[t], A); for (let L = 1; L <= 96; L++) for (let sg = 0; sg < 2; sg++) { let m = 0;
    for (let e = 0; e < S.n; e++) { const i = S.pos[e]; if (i < L) continue; P[m] = S.pc[e]; D[m] = X.md(sg === 0 ? Ci[i] - Ci[i - L] : Ci[i] + Ci[i - L]); m++; }
    const mine = K.checkInj(m, P, D), ref = buf[((((1 - 1) * 96 + (L - 1)) * 2 + A) * 2 + sg) * 2 + 0]; n++; if ((mine >= 0) !== (ref >= 0) || (mine >= 0 && mine !== ref)) bad++;
    cons[t][(A * 96 + L - 1) * 2 + sg] = mine >= 0 ? 1 : 0; if (t === 0 && mine >= 0) k4++; } } }
let tst = 0, k4tt = 0; for (let c = 0; c < 2 * 96 * 2; c++) { let ns = 0; for (let t = 1; t < 21; t++) ns += cons[t][c]; if (ns <= 1) { tst++; if (cons[0][c]) k4tt++; } }
const out = 'regression 3 (une autocle, test de fonction injective vs W14-M p=1 cote clair) : ' + n + ' cellules comparees, ecarts (coherence ou v) ' + bad + ' ; K4 coherent dans ' + k4 + '/384 cellules (non testables : lags longs), dont testables ' + k4tt + ' sur ' + tst + ' testables\n';
fs.writeFileSync(path.join(__dirname, 'res', 'reg_c2_17.txt'), out); console.log(out);
