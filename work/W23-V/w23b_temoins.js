// work/W23-V/w23b_temoins.js : session principale, vague 23. CHIFFREUR A PART des temoins de mon recomptage de W23-B
// (n'importe aucun solveur). Hill affine m x m (m = 2 ou 3) + une transposition prise dans les listes de W23-B
// (route.txt, rail.txt, rot.txt, lues comme donnees ; T[i] = position chiffree de la lettre claire i).
//   Mode a : h = Hill(rangs pa du clair), C[T[i]] = lettre de rang h[i] dans l'alphabet ac.
//   Mode b : x[T[i]] = rang pa de P[i], C = Hill(x) lu dans l'alphabet ac. Blocs a partir de la phase ; le reste inchange.
// Clairs : work/W4-G/clairs.txt (cribs en place). Matrices inversibles modulo 26 (determinants 11 et 1).
// Usage  : node work/W23-V/w23b_temoins.js     Sorties : work/W23-V/w23b_tem.txt (K4 puis 8 temoins, id<TAB>texte),
//          work/W23-V/w23b_tem_secrets.json.
'use strict';
const fs = require('fs'), N = 97, AL = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', kry: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' }, m26 = x => ((x % 26) + 26) % 26;
const K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4;
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N);
const MAT = { 2: { A: [[3, 5], [2, 7]], b: [4, 19] }, 3: { A: [[1, 2, 3], [0, 1, 4], [5, 6, 0]], b: [7, 0, 22] } };
const lis = (f, n) => { const q = fs.readFileSync('work/W23-B/' + f + '.txt', 'utf8').split(/\r?\n/)[n].split('\t'); return { d: q[0], T: q[2].trim().split(/\s+/).map(Number) }; };
const W = [
  { id: 'V2A1', lot: 't2a', f: 'route', n: 3000, pa: 'std', ac: 'kry', ph: 1, clair: 0 }, { id: 'V2A2', lot: 't2a', f: 'rot', n: 25000, pa: 'kry', ac: 'kry', ph: 0, clair: 1 },
  { id: 'V2B1', lot: 't2b', f: 'rail', n: 1500, pa: 'kry', ac: 'std', ph: 1, clair: 2 }, { id: 'V2B2', lot: 't2b', f: 'route', n: 9000, pa: 'std', ac: 'std', ph: 0, clair: 3 },
  { id: 'V3A1', lot: 't3a', f: 'rail', n: 3000, pa: 'std', ac: 'std', ph: 2, clair: 4 }, { id: 'V3A2', lot: 't3a', f: 'route', n: 12000, pa: 'kry', ac: 'std', ph: 1, clair: 0 },
  { id: 'V3B1', lot: 't3b', f: 'rot', n: 5000, pa: 'std', ac: 'kry', ph: 0, clair: 1 }, { id: 'V3B2', lot: 't3b', f: 'rot', n: 30000, pa: 'kry', ac: 'kry', ph: 2, clair: 2 } ];
function hill(x, m, ph) { const h = x.slice(), { A, b } = MAT[m]; for (let s = ph; s + m - 1 < N; s += m) for (let r = 0; r < m; r++) { let v = b[r]; for (let c = 0; c < m; c++) v += A[r][c] * x[s + c]; h[s + r] = m26(v); } return h; }
const lignes = ['K4\t' + K4];
for (const w of W) { const m = +w.lot[1], mode = w.lot[2], { d, T } = lis(w.f, w.n), P = Array.from(CL[w.clair], ch => AL[w.pa].indexOf(ch)), C = new Array(N);
  if (new Set(T).size !== N) throw new Error('T ' + d);
  if (mode === 'a') { const h = hill(P, m, w.ph); for (let i = 0; i < N; i++) C[T[i]] = AL[w.ac][h[i]]; }
  else { const x = new Array(N); for (let i = 0; i < N; i++) x[T[i]] = P[i]; const h = hill(x, m, w.ph); for (let k = 0; k < N; k++) C[k] = AL[w.ac][h[k]]; }
  w.desc = d; w.T = T; w.clairTexte = CL[w.clair]; w.chiffre = C.join(''); lignes.push(w.id + '\t' + w.chiffre); }
fs.writeFileSync('work/W23-V/w23b_tem.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W23-V/w23b_tem_secrets.json', JSON.stringify(W));
console.log(lignes.length + ' lignes dans work/W23-V/w23b_tem.txt');
