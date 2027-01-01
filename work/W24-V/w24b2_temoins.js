// work/W24-V/w24b2_temoins.js : session principale, vague 24. CHIFFREUR A PART des temoins de verif_w24b2.js
// (n'importe aucun solveur) : d[i] = k1[i mod p1] + k2[i mod p2] + d*floor(i/q) ; forme c-p : rang(C) = rang(P) + d[i] ;
// forme c+p : rang(C) = d[i] - rang(P). Clairs : work/W4-G/clairs.txt.
// Usage : node work/W24-V/w24b2_temoins.js   Sorties : work/W24-V/w24b2_tem.txt (K4 puis 3 temoins), w24b2_tem_secrets.json.
'use strict';
const fs = require('fs'), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4, CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N);
const W = [ { id: 'Z1', tab: 0, forme: 'c-p', p1: 5, p2: 7, k1: [3, 17, 8, 22, 11], k2: [5, 0, 19, 14, 9, 24, 2], q: 3, d: 9, clair: 0 },
  { id: 'Z2', tab: 1, forme: 'c+p', p1: 4, p2: 9, k1: [7, 21, 2, 15], k2: [18, 5, 11, 0, 24, 13, 6, 19, 8], q: 31, d: 25, clair: 1 },
  { id: 'Z3', tab: 1, forme: 'c-p', p1: 6, p2: 13, k1: [9, 1, 14, 23, 4, 18], k2: [2, 25, 7, 12, 20, 3, 16, 10, 21, 0, 5, 15, 8], q: 1, d: 5, clair: 2 } ];
const lignes = ['K4\t' + K4];
for (const w of W) { const a = AL[w.tab], P = Array.from(CL[w.clair], ch => a.indexOf(ch)), C = P.map((p, i) => { const x = w.k1[i % w.p1] + w.k2[i % w.p2] + w.d * Math.floor(i / w.q); return a[m26(w.forme === 'c-p' ? x + p : x - p)]; }); lignes.push(w.id + '\t' + C.join('')); }
fs.writeFileSync('work/W24-V/w24b2_tem.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W24-V/w24b2_tem_secrets.json', JSON.stringify(W, null, 1)); console.log(lignes.length + ' lignes');
