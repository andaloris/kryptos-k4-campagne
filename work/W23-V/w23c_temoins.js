// work/W23-V/w23c_temoins.js : session principale, vague 23. CHIFFREUR A PART des temoins de mon recomptage de W23-C
// (n'importe aucun solveur). Un temoin par lot : d[i] = k1[i mod p1] + k2[i mod p2] + d*floor(i/q) + s*t[i] (mod 26),
//   forme c-p : rang(C) = rang(P) + d[i] ; forme c+p : rang(C) = d[i] - rang(P) ; rangs dans le tableau std ou KRYPTOS.
//   T1 (C1) : t = rang(C[i-L]) ; T2 (C2) : t = rang(P[i-L]) ; T3 (C3) : deux pas, pas de t ; T4 (C4) : t = une fenetre
//   de work/W6-R/textes.txt ; T5 (C5) : t = flux Gromark. Clairs : work/W4-G/clairs.txt (cribs en place).
// Usage  : node work/W23-V/w23c_temoins.js       Sorties : work/W23-V/w23c_tem.txt (K4 puis T1..T5, id<TAB>texte),
//          work/W23-V/w23c_tem_secrets.json (parametres plantes).
'use strict';
const fs = require('fs'), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const K4 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')).K4;
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N);
if (CL.length < 5) throw new Error('clairs');
const WS = [], vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } }
const gromark = (amorce, regle) => { const L = amorce.length, k = Array.from(amorce, Number); for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; return k; };
const T = [
  { id: 'T1', lot: 'C1', clair: 0, tab: 0, forme: 'c-p', p1: 5, p2: 7, k1: [3, 17, 8, 22, 11], k2: [5, 0, 19, 14, 9, 24, 2], q: 7, d: 25, s: -1, L: 1 },
  { id: 'T2', lot: 'C2', clair: 1, tab: 1, forme: 'c+p', p1: 3, p2: 11, k1: [20, 6, 13], k2: [1, 4, 9, 16, 25, 10, 23, 12, 3, 22, 17], q: 3, d: 4, s: 1, L: 2 },
  { id: 'T3', lot: 'C3', clair: 2, tab: 0, forme: 'c+p', p1: 4, p2: 9, k1: [7, 21, 2, 15], k2: [18, 5, 11, 0, 24, 13, 6, 19, 8], d1: 7, d2: 19 },
  { id: 'T4', lot: 'C4', clair: 3, tab: 1, forme: 'c-p', p1: 6, p2: 13, k1: [9, 1, 14, 23, 4, 18], k2: [2, 25, 7, 12, 20, 3, 16, 10, 21, 0, 5, 15, 8], q: 13, d: 11, s: 1, fenetre: 12345 },
  { id: 'T5', lot: 'C5', clair: 4, tab: 0, forme: 'c-p', p1: 8, p2: 9, k1: [12, 3, 19, 6, 25, 10, 1, 16], k2: [4, 22, 9, 17, 0, 13, 7, 20, 11], q: 8, d: 2, s: -1, amorce: '31415', regle: 2 } ];
const lignes = ['K4\t' + K4];
for (const w of T) { const a = AL[w.tab], P = Array.from(CL[w.clair], ch => a.indexOf(ch)), C = new Array(N), g = w.amorce ? gromark(w.amorce, w.regle) : null, fen = w.fenetre !== undefined ? Array.from(WS[w.fenetre], ch => a.indexOf(ch)) : null;
  for (let i = 0; i < N; i++) { let t = 0; if (w.lot === 'C1') t = i >= w.L ? C[i - w.L] : 0; else if (w.lot === 'C2') t = i >= w.L ? P[i - w.L] : 0; else if (w.lot === 'C4') t = fen[i]; else if (w.lot === 'C5') t = g[i];
    const pas = w.lot === 'C3' ? w.d1 * Math.floor(i / w.p1) + w.d2 * Math.floor(i / w.p2) : w.d * Math.floor(i / w.q);
    const x = w.k1[i % w.p1] + w.k2[i % w.p2] + pas + (w.s || 0) * t; C[i] = m26(w.forme === 'c-p' ? x + P[i] : x - P[i]); }
  w.chiffre = C.map(v => a[v]).join(''); lignes.push(w.id + '\t' + w.chiffre); }
fs.writeFileSync('work/W23-V/w23c_tem.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W23-V/w23c_tem_secrets.json', JSON.stringify(T, null, 1));
console.log(lignes.length + ' lignes dans work/W23-V/w23c_tem.txt');
