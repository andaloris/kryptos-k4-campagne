// work/W23-A/lect_k4.js : sous-agent W23-A. Fabrique des lignes de lecture (format des temoins) pour les cellules K4 les plus fortes (v=5) afin de les lire avec w23.exe tem.
// Usage : node work/W23-A/lect_k4.js > work/W23-A/res/lect_k4.tsv ; Entrees : res/B_k4.tsv, res/D1_k4.tsv, textes ; Sortie : stdout (colonnes de temoins, clair = '?' partout).
'use strict'; const fs = require('fs'); const N = 97;
const k4 = fs.readFileSync('work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/)[0].split('\t')[1].trim();
const wins = []; { const seen = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const w = tx.substr(o, N); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
const gr = []; { const seen = new Set(); for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let rule = 1; rule <= 2; rule++) { const k = String(a).padStart(L, '0').split('').map(Number); for (let n = L; n < N; n++) k[n] = (rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const g = k.join(''); if (!seen.has(g)) { seen.add(g); gr.push(g); } } }
const q = '?'.repeat(N); const out = [];
for (const [f, lot, mx] of [['work/W23-A/res/B_k4.tsv', 'B', 3], ['work/W23-A/res/D1_k4.tsv', 'D', 6]]) { let n = 0;
  for (const ln of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const c = ln.split('\t'); if (c.length < 9 || +c[7] < 5 || !'abc'.includes(c[0]) ) continue; if (lot === 'D' && c[0] !== 'c') continue; if (n++ >= mx) break;
    const fl = lot === 'B' ? wins[+c[1]] : gr[+c[1]]; out.push(['K4_' + lot + '_' + c[0] + '_f' + c[1], lot, c[0], c[2], c[3], c[4], c[5], 0, 0, 0, fl, c[7], k4, q].join('\t')); } }
console.log(out.join('\n'));
