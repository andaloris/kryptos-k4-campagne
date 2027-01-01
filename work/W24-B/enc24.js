'use strict';
// enc24.js (W24-B) : CHIFFREUR de temoins plantes, PARTIE 1 (masque libre + cle periodique + cle progressive d*floor(i/q)). ECRIT A PART : n'importe ni lib21.js, ni cells24.js, ni aucun solveur.
// Usage : node enc24.js [graine] > temoins24.json     Sortie : tableau JSON de temoins {id, lot (P1a = q egal p ; P1b = q libre), kind, p, q, d, A, si, text, plain, mask, key, expChecks}
// Modele (A = rang dans le tableau std ou KRYPTOS, j = position, t_j = d*floor(j/q), s = +1/-1, k = cle de periode p, nu = permutation du masque) :
//   a : A(C_j) = nu[P_j] + k[j mod p] + s t_j            (nu : lettre -> 0..25, masque cote clair)
//   b : A(C_j) = nu[(A(P_j) + k[j mod p]) mod 26] + s t_j
//   c : C_j = lettre de code nu[(A(P_j) + s t_j + k[j mod p]) mod 26]                  (masque en dernier)
//   d : A(C_j) = nu[(A(P_j) + s t_j) mod 26] + k[j mod p]
// expChecks = nombre de verifications ATTENDU aux 24 lettres connues, calcule ici par un decompte independant : aretes - noeuds + composantes du graphe (noeud du masque, rang de cle), ou
//   noeud = lettre claire (a), A(C)-s t (b), lettre chiffree (c), A(P)+s t (d).
const fs = require('fs'), path = require('path');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = parseInt(process.argv[2] || '24', 10) >>> 0;
const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const m26 = (x) => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim());
const CRIBS = []; for (let i = 21; i <= 33; i++) CRIBS.push(i); for (let i = 63; i <= 73; i++) CRIBS.push(i);
function perm() { const a = [...Array(26).keys()]; for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [a[x], a[y]] = [a[y], a[x]]; } return a; }
function expChecks(kind, text, plain, A, s, p, q, d) {
  const T = TAB[A], edges = [];
  for (const j of CRIBS) { const t = d * Math.floor(j / q), AP = T.indexOf(plain[j]), AC = T.indexOf(text[j]); let nd;
    if (kind === 'a') nd = plain.charCodeAt(j) - 65; else if (kind === 'b') nd = m26(AC - s * t); else if (kind === 'c') nd = text.charCodeAt(j) - 65; else nd = m26(AP + s * t);
    edges.push(['m' + nd, 'r' + (j % p)]); }
  const par = new Map(); const find = (x) => { while (par.get(x) !== x) x = par.get(x); return x; }; let nodes = 0, comps = 0;
  for (const [a, b] of edges) { for (const x of [a, b]) if (!par.has(x)) { par.set(x, x); nodes++; comps++; } const fa = find(a), fb = find(b); if (fa !== fb) { par.set(fa, fb); comps--; } }
  return edges.length - nodes + comps;
}
const out = [];
function make(id, lot, kind, p, q, d, A, si) {
  const plain = clairs[rnd(clairs.length)]; if (plain.length !== 97 || plain.substr(21, 13) !== 'EASTNORTHEAST' || plain.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair');
  const T = TAB[A], s = si === 0 ? 1 : -1, key = Array.from({ length: p }, () => rnd(26)), nu = perm(); const C = [];
  for (let j = 0; j < 97; j++) { const AP = T.indexOf(plain[j]), P = plain.charCodeAt(j) - 65, t = d * Math.floor(j / q), k = key[j % p];
    if (kind === 'a') C.push(T[m26(nu[P] + k + s * t)]);
    else if (kind === 'b') C.push(T[m26(nu[m26(AP + k)] + s * t)]);
    else if (kind === 'c') C.push(String.fromCharCode(65 + nu[m26(AP + s * t + k)]));
    else C.push(T[m26(nu[m26(AP + s * t)] + k)]); }
  const text = C.join(''); out.push({ id, lot, kind, p, q, d, A, si, text, plain, mask: nu.join(','), key: key.join(','), expChecks: expChecks(kind, text, plain, A, s, p, q, d) });
}
// P1a : q = p
make('P1a_a_p7_d25_std_plus', 'P1a', 'a', 7, 7, 25, 0, 0);
make('P1a_b_p1_d1_kr_minus', 'P1a', 'b', 1, 1, 1, 1, 1);
make('P1a_c_p12_d13_std_minus', 'P1a', 'c', 12, 12, 13, 0, 1);
make('P1a_d_p9_d7_kr_plus', 'P1a', 'd', 9, 9, 7, 1, 0);
make('P1a_a_p12_d20_kr_minus', 'P1a', 'a', 12, 12, 20, 1, 1);
make('P1a_b_p6_d2_std_plus', 'P1a', 'b', 6, 6, 2, 0, 0);
make('P1a_d_p3_d24_kr_minus', 'P1a', 'd', 3, 3, 24, 1, 1);
// P1b : q libre
make('P1b_a_p5_q1_d25_std_plus', 'P1b', 'a', 5, 1, 25, 0, 0);
make('P1b_b_p7_q26_d1_kr_minus', 'P1b', 'b', 7, 26, 1, 1, 1);
make('P1b_c_p3_q13_d13_std_minus', 'P1b', 'c', 3, 13, 13, 0, 1);
make('P1b_d_p11_q2_d24_kr_plus', 'P1b', 'd', 11, 2, 24, 1, 0);
make('P1b_b_p2_q26_d25_std_minus', 'P1b', 'b', 2, 26, 25, 0, 1);
make('P1b_c_p4_q19_d5_kr_plus', 'P1b', 'c', 4, 19, 5, 1, 0);
make('P1b_a_p12_q7_d9_kr_plus', 'P1b', 'a', 12, 7, 9, 1, 0);
make('P1b_d_p6_q12_d3_std_plus', 'P1b', 'd', 6, 12, 3, 0, 0);
// d = 0 (flux nul : masque + cle periodique libre) : temoins de controle pour la regression R0 (ii), non rejoues par wit24.js
make('P1d0_a_p3_std', 'P1d0', 'a', 3, 1, 0, 0, 0);
make('P1d0_c_p2_kr', 'P1d0', 'c', 2, 1, 0, 1, 0);
make('P1d0_d_p4_std', 'P1d0', 'd', 4, 1, 0, 0, 0);
console.log(JSON.stringify(out));
