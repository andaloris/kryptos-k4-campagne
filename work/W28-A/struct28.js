'use strict';
// struct28.js (W28-A, reprise 26/12) : v STRUCTUREL (equations - rang Z13, ne lit que l'identite des lettres chiffrees) du lot acacm, texte K4 et melanges : cellules a v >= 4 et >= 6, v max.
// Usage : node struct28.js     Sortie : res/struct28_acacm.txt
const fs = require('fs'), path = require('path'), os = require('os');
const LIN = require('./lin26.js'), C4 = require('./c4_28.js'), X = require('./lib21.js');
try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
const T = C4.loadTexts(path.join(X.ROOT, 'work/W13-K/textes_nul.txt')); let out = 'texte\tcellules\tv>=4\tv>=6\tv_max\n';
for (let t = 0; t < 21; t++) { const c = Array.from(T.txt[t], (x) => x.charCodeAt(0) - 65); let n = 0, n4 = 0, n6 = 0, mx = 0;
  for (let L1 = 1; L1 <= 96; L1++) for (let L2 = L1; L2 <= 96; L2++) for (const [s1, s2] of L1 < L2 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 1], [1, -1], [-1, -1]]) {
    const vm = new Int32Array(26).fill(-1); let nn = 0; const eqs = [];
    for (const i of X.CRIB_POS) { if (i < L1 + L2) continue; const cs = [c[i], c[i - L2], c[i - L1], c[i - L1 - L2]]; for (const x of cs) if (vm[x] < 0) vm[x] = nn++; eqs.push({ c: [[vm[cs[0]], 1], [vm[cs[1]], -s2], [vm[cs[2]], -s1], [vm[cs[3]], s1 * s2]], r: 0 }); }
    const v = eqs.length ? eqs.length - LIN.decide(nn, nn, eqs, false, 1).rank13 : 0; n += 2; if (v >= 4) n4 += 2; if (v >= 6) n6 += 2; if (v > mx) mx = v; }
  out += [T.ids[t], n, n4, n6, mx].join('\t') + '\n'; }
fs.writeFileSync(path.join(__dirname, 'res', 'struct28_acacm.txt'), out); console.log(out);
