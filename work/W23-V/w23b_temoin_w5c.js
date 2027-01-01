// work/W23-V/w23b_temoin_w5c.js : session principale, vague 23. CHIFFREUR A PART d'un temoin Hill 3x3 + transposition
// par colonnes de la famille W5-C APRES Hill (largeur 7, ordre 3605142, colonnes lues a l'envers, permutation inverse),
// pour le rejeu de E55 H5 avec la signature corrigee. C[T[i]] = lettre de rang h[i] ; T[i] = position chiffree de la
// lettre claire i. Clair : ligne 4 de work/W4-G/clairs.txt ; rangs KRYPTOS cote clair, std cote chiffre, phase 1.
// Usage : node work/W23-V/w23b_temoin_w5c.js    Sortie : work/W23-V/w23b_tem_w5c.txt (K4 puis le temoin VW5C).
'use strict';
const fs = require('fs'), N = 97, STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ', m26 = x => ((x % 26) + 26) % 26;
const K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4, CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N)[3];
const lu = []; for (const c of [3, 6, 0, 5, 1, 4, 2]) { const col = []; for (let p = c; p < N; p += 7) col.push(p); col.reverse(); for (const p of col) lu.push(p); }
const T0 = new Array(N); lu.forEach((p, k) => { T0[p] = k; }); const T = new Array(N); for (let i = 0; i < N; i++) T[T0[i]] = i;
const A = [[1, 2, 3], [0, 1, 4], [5, 6, 0]], b = [7, 0, 22], x = Array.from(CL, ch => KRY.indexOf(ch)), h = x.slice();
for (let s = 1; s + 2 < N; s += 3) for (let r = 0; r < 3; r++) h[s + r] = m26(b[r] + A[r][0] * x[s] + A[r][1] * x[s + 1] + A[r][2] * x[s + 2]);
const C = new Array(N); for (let i = 0; i < N; i++) C[T[i]] = STD[h[i]];
fs.writeFileSync('work/W23-V/w23b_tem_w5c.txt', 'K4\t' + K4 + '\nVW5C\t' + C.join('') + '\n'); console.log('temoin ecrit : colonnes w=7 ordre=3605142 sens=1 inverse, pa=kry ac=std ph=1');
