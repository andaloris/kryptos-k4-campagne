// work/W22-V/w22a_temoins.js : session principale, vague 22. TEMOINS PLANTES pour verif_w22a.js (masque libre + autocle
// par le clair + un troisieme etage, modeles X2, X3, X4). Chiffreur ecrit a part, lettre par lettre.
// Role    : chiffrer des clairs de work/W4-G/clairs.txt avec un masque mu tire au hasard (permutation de 26),
//           x_i = A(P_(i-L1)) (amorce au hasard pour i < L1) et un troisieme etage y :
//           X2 : A(C_i) = mu[P_i] - s1 x_i - s2 y_i ;  X3 : C_i = lettre mu[A(P_i) + s1 x_i + s2 y_i] ;
//           X4 : A(C_i) = mu[A(P_i) + s1 x_i] - s2 y_i.   y : aucun ; AC(L2) = A(C_(i-L2)) ; AP(L2) = A(P_(i-L2)) ;
//           PG = d*floor(i/q) ; RK = rang de la lettre i d'une fenetre de la sculpture. Rangs dans le tableau du temoin.
// Usage   : node work/W22-V/w22a_temoins.js
// Sorties : work/W22-V/w22a_temoins.txt (id<TAB>texte), work/W22-V/w22a_temoins_secrets.json (lot, cellule attendue).
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], STD = AL[0], m26 = x => ((x % 26) + 26) % 26, N = 97;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), POS = J.pairs.map(p => p.pos).sort((a, b) => a - b);
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const sculpt = new Map(), rang = new Map(); { let n = 0;
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = f[1].toUpperCase().replace(/[^A-Z]/g, ''); sculpt.set(f[0], tx);
    for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (!rang.has(s)) rang.set(s, n++); } } }
const pgRang = new Map(); { let n = 0; for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const k = POS.map(i => (d * Math.floor(i / q)) % 26).join(','); if (!pgRang.has(k)) pgRang.set(k, n++); } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
function fabrique(w) { const al = AL[w.tab], r = rng(w.graine), P = clairs[w.clair], am = Array.from({ length: 2 * N }, () => Math.floor(r() * 26));
  const mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  const win = w.y.t === 'RK' ? sculpt.get(w.y.ligne).substr(w.y.o, N) : null; let C = '';
  for (let i = 0; i < N; i++) { const x = i >= w.L1 ? al.indexOf(P[i - w.L1]) : am[i];
    const y = w.y.t === '-' ? 0 : w.y.t === 'AC' ? (i >= w.y.L ? al.indexOf(C[i - w.y.L]) : am[N + i]) : w.y.t === 'AP' ? (i >= w.y.L ? al.indexOf(P[i - w.y.L]) : am[N + i]) : w.y.t === 'PG' ? (w.y.d * Math.floor(i / w.y.q)) % 26 : al.indexOf(win[i]);
    if (w.modele === 'X2') C += al[m26(mu[STD.indexOf(P[i])] - w.s1 * x - w.s2 * y)];
    else if (w.modele === 'X3') C += STD[mu[m26(al.indexOf(P[i]) + w.s1 * x + w.s2 * y)]];
    else C += al[m26(mu[m26(al.indexOf(P[i]) + w.s1 * x)] - w.s2 * y)]; }
  const num = { '-': '1', AC: '2', AP: '3', PG: '4', RK: '5' }[w.y.t]; w.lot = { X2: 'A', X3: 'B', X4: 'C' }[w.modele] + num;
  w.detail = w.y.t === '-' ? '-' : w.y.t === 'AC' ? 'AC' + w.y.L : w.y.t === 'AP' ? 'AP' + w.y.L : w.y.t === 'PG' ? 'PG' + pgRang.get(POS.map(i => (w.y.d * Math.floor(i / w.y.q)) % 26).join(',')) : 'RK' + rang.get(win);
  return C; }
const W = [
  { id: 'WA01', modele: 'X2', tab: 0, L1: 3, s1: 1, y: { t: 'AC', L: 7 }, s2: -1, clair: 0, graine: 301 },
  { id: 'WA02', modele: 'X2', tab: 1, L1: 5, s1: -1, y: { t: 'RK', ligne: 'pt:K3', o: 40 }, s2: 1, clair: 1, graine: 302 },
  { id: 'WA03', modele: 'X3', tab: 0, L1: 1, s1: 1, y: { t: 'AP', L: 2 }, s2: 1, clair: 2, graine: 303 },
  { id: 'WA04', modele: 'X3', tab: 1, L1: 1, s1: -1, y: { t: 'PG', q: 7, d: 3 }, s2: 1, clair: 3, graine: 304 },
  { id: 'WA05', modele: 'X4', tab: 0, L1: 4, s1: 1, y: { t: 'RK', ligne: 'ct:K2', o: 100 }, s2: -1, clair: 4, graine: 305 },
  { id: 'WA06', modele: 'X4', tab: 1, L1: 6, s1: 1, y: { t: 'AP', L: 6 }, s2: -1, clair: 0, graine: 306 },
  { id: 'WA07', modele: 'X4', tab: 1, L1: 1, s1: -1, y: { t: 'AC', L: 52 }, s2: 1, clair: 1, graine: 307 },
  { id: 'WA08', modele: 'X2', tab: 0, L1: 2, s1: -1, y: { t: '-' }, s2: 0, clair: 2, graine: 308 },
  { id: 'WA09', modele: 'X3', tab: 1, L1: 3, s1: 1, y: { t: 'RK', ligne: 'pt:K2eng', o: 31 }, s2: -1, clair: 3, graine: 309 },
  { id: 'WA10', modele: 'X2', tab: 0, L1: 1, s1: 1, y: { t: 'PG', q: 5, d: 11 }, s2: -1, clair: 4, graine: 310 },
  { id: 'WA11', modele: 'X3', tab: 0, L1: 1, s1: -1, y: { t: '-' }, s2: 0, clair: 0, graine: 311 },
  { id: 'WA12', modele: 'X4', tab: 0, L1: 2, s1: 1, y: { t: 'PG', q: 26, d: 25 }, s2: 1, clair: 1, graine: 312 },
  { id: 'WA13', modele: 'X3', tab: 0, L1: 43, s1: -1, y: { t: '-' }, s2: 0, clair: 0, graine: 313 },
  { id: 'WA14', modele: 'X2', tab: 1, L1: 12, s1: 1, y: { t: 'AC', L: 1 }, s2: -1, clair: 2, graine: 314 },
];
fs.writeFileSync('work/W22-V/w22a_temoins.txt', W.map(w => w.id + '\t' + fabrique(w)).join('\n') + '\n');
fs.writeFileSync('work/W22-V/w22a_temoins_secrets.json', JSON.stringify(W, null, 1));
console.log(W.map(w => w.id + ' ' + w.modele + ' lot ' + w.lot + ' tableau ' + w.tab + ' L1=' + w.L1 + ' s1=' + w.s1 + ' y=' + w.detail + ' s2=' + w.s2).join('\n'));
