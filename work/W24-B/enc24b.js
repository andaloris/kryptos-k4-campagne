'use strict';
// enc24b.js (W24-B) : CHIFFREUR de temoins plantes, PARTIE 2. ECRIT A PART : n'importe aucun solveur (ni lib15/17/23, ni scan24b).
//  P2a : d_i = k1[i mod p1] + k2[i mod p2] + d*floor(i/q), q hors {p1,p2} ;  P2b : d_i = k[i mod p] + d1*floor(i/q1) + d2*floor(i/q2).
//  d_i = A(C_i) + g*A(P_i), g = -1 (f pair) ou +1 (f impair), tableau f>>1 (0 std, 1 KRYPTOS)  => A(C_i) = d_i - g*A(P_i).
//  jeu : 0 = base (24 lettres connues) ; j de 1 a 24 = la lettre d'indice j-1 de la liste (positions 21-33, 63-73 dans l'ordre) retiree. expChecks = nombre de verifications attendu : equations - rang,
//  decompte INDEPENDANT (P2a : aretes (rang p1, rang p2) : aretes - noeuds + composantes ; P2b : lettres - rangs utilises).
// Usage : node enc24b.js [graine] > temoins24b.json
const fs = require('fs'), path = require('path');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = parseInt(process.argv[2] || '2424', 10) >>> 0;
const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const m26 = (x) => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim());
const CRIBS = []; for (let i = 21; i <= 33; i++) CRIBS.push(i); for (let i = 63; i <= 73; i++) CRIBS.push(i);
function exp2a(p1, p2, jeu) { const pos = CRIBS.filter((_, a) => a !== jeu - 1); const par = new Map(); const find = (x) => { while (par.get(x) !== x) x = par.get(x); return x; }; let nodes = 0, comps = 0;
  for (const i of pos) { const a = 'x' + (i % p1), b = 'y' + (i % p2); for (const x of [a, b]) if (!par.has(x)) { par.set(x, x); nodes++; comps++; } const fa = find(a), fb = find(b); if (fa !== fb) { par.set(fa, fb); comps--; } } return pos.length - nodes + comps; }
function exp2b(p, jeu) { const pos = CRIBS.filter((_, a) => a !== jeu - 1); return pos.length - new Set(pos.map((i) => i % p)).size; }
const out = [];
function make(id, lot, spec, jeu) {
  const plain = clairs[rnd(clairs.length)]; const T = TAB[spec.f >> 1], g = spec.f % 2 === 0 ? -1 : 1; const C = [];
  const k1 = Array.from({ length: spec.p1 || spec.p }, () => rnd(26)), k2 = lot === 'P2a' ? Array.from({ length: spec.p2 }, () => rnd(26)) : null;
  for (let i = 0; i < 97; i++) { let dd;
    if (lot === 'P2a') dd = k1[i % spec.p1] + k2[i % spec.p2] + spec.d * Math.floor(i / spec.q);
    else dd = k1[i % spec.p] + spec.d1 * Math.floor(i / spec.q1) + spec.d2 * Math.floor(i / spec.q2);
    C.push(T[m26(dd - g * T.indexOf(plain[i]))]); }
  out.push(Object.assign({ id, lot, jeu, text: C.join(''), plain, k1: k1.join(','), k2: k2 ? k2.join(',') : null, expChecks: lot === 'P2a' ? exp2a(spec.p1, spec.p2, jeu) : exp2b(spec.p, jeu) }, spec));
}
// P2a (couples a ppcm > 24 ; q hors {p1,p2})
make('P2a_2_13_q48_d25_f3', 'P2a', { p1: 2, p2: 13, q: 48, d: 25, f: 3 }, 0);
make('P2a_4_7_q1_d1_f0', 'P2a', { p1: 4, p2: 7, q: 1, d: 1, f: 0 }, 0);
make('P2a_25_26_q2_d25_f1_nontestable', 'P2a', { p1: 25, p2: 26, q: 2, d: 25, f: 1 }, 0);
make('P2a_7_11_q14_d13_f2', 'P2a', { p1: 7, p2: 11, q: 14, d: 13, f: 2 }, 0);
make('P2a_12_13_q24_d7_f1', 'P2a', { p1: 12, p2: 13, q: 24, d: 7, f: 1 }, 0);
make('P2a_9_12_q3_d5_f3', 'P2a', { p1: 9, p2: 12, q: 3, d: 5, f: 3 }, 0);
make('P2a_5_24_q47_d24_f0', 'P2a', { p1: 5, p2: 24, q: 47, d: 24, f: 0 }, 0);
make('P2a_6_5_q9_d11_f2_jeu5', 'P2a', { p1: 5, p2: 6, q: 9, d: 11, f: 2 }, 5);
// P2b
make('P2b_p1_q1_26_d25_25_f3', 'P2b', { p: 1, q1: 1, q2: 26, d1: 25, d2: 25, f: 3 }, 0);
make('P2b_p20_q2_25_d1_24_f1', 'P2b', { p: 20, q1: 2, q2: 25, d1: 1, d2: 24, f: 1 }, 0);
make('P2b_p7_q7_14_d13_13_f2', 'P2b', { p: 7, q1: 7, q2: 14, d1: 13, d2: 13, f: 2 }, 0);
make('P2b_p12_q3_26_d25_1_f0', 'P2b', { p: 12, q1: 3, q2: 26, d1: 25, d2: 1, f: 0 }, 0);
make('P2b_p18_q1_2_d12_25_f3', 'P2b', { p: 18, q1: 1, q2: 2, d1: 12, d2: 25, f: 3 }, 0);
make('P2b_p5_q9_26_d2_3_f1', 'P2b', { p: 5, q1: 9, q2: 26, d1: 2, d2: 3, f: 1 }, 0);
make('P2b_p9_q4_10_d6_17_f2_jeu12', 'P2b', { p: 9, q1: 4, q2: 10, d1: 6, d2: 17, f: 2 }, 12);
console.log(JSON.stringify(out));
