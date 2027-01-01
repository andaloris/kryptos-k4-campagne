// work/W24-V/w24b2b_temoins.js : session principale, vague 24. CHIFFREUR A PART des temoins de verif_w24b2b.js
// (n'importe aucun solveur) : d[i] = k[i mod p] + d1*floor(i/q1) + d2*floor(i/q2) ; forme c-p : rang(C) = rang(P) + d[i] ;
// forme c+p : rang(C) = d[i] - rang(P). Clairs : work/W4-G/clairs.txt.
// Usage : node work/W24-V/w24b2b_temoins.js   Sorties : work/W24-V/w24b2b_tem.txt (2 temoins), w24b2b_tem_secrets.json.
'use strict';
const fs = require('fs'), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N);
const W = [ { id: 'B1', tab: 0, forme: 'c-p', p: 7, k: [3, 17, 8, 22, 11, 0, 19], q1: 4, d1: 3, q2: 11, d2: 20, clair: 0 },
  { id: 'B2', tab: 1, forme: 'c+p', p: 20, k: [5, 0, 19, 14, 9, 24, 2, 7, 21, 15, 18, 11, 13, 6, 8, 1, 23, 4, 16, 10], q1: 1, d1: 25, q2: 26, d2: 1, clair: 1 } ];
const lignes = [];
for (const w of W) { const a = AL[w.tab], C = Array.from(CL[w.clair], (ch, i) => { const P = a.indexOf(ch), x = w.k[i % w.p] + w.d1 * Math.floor(i / w.q1) + w.d2 * Math.floor(i / w.q2); return a[m26(w.forme === 'c-p' ? x + P : x - P)]; }).join(''); w.chiffre = C; lignes.push(w.id + '\t' + C); }
fs.writeFileSync('work/W24-V/w24b2b_tem.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W24-V/w24b2b_tem_secrets.json', JSON.stringify(W, null, 1)); console.log(lignes.length + ' temoins');
