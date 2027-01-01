'use strict';
// enc25.js (W25-B) : CHIFFREUR de temoins plantes pour la PARTIE 1 (jeux decales 25 et 26). ECRIT A PART : n'importe ni lib*.js, ni cells*.js, ni scan25b.js, ni aucun solveur.
// Role : fabrique le chiffre VRAI (98 lettres si delta = +1 : lettre omise ; 96 lettres si delta = -1 : lettre en trop) avec les flux et les cles lus a l'indice VRAI x, puis l'ENGRAVE (97 lettres) :
//   delta +1 : la lettre vraie d'indice g (34..63) est omise ; delta -1 : une lettre aleatoire est inseree a l'indice grave g (34..62).
//   Lettres connues : EASTNORTHEAST aux indices vrais 21-33, BERLINCLOCK aux indices vrais 63+delta .. 73+delta (positions gravees 63-73).
// Modeles (identiques a ceux de W24-B/enc24.js et enc24b.js, ecrits ici de nouveau ; A = rang dans le tableau, x = indice vrai) :
//   P1a (q = p) / P1b (q libre) : types a-d, masque nu, cle k de periode p, t_x = d*floor(x/q), signe s :
//     a : A(C) = nu[P] + k[x mod p] + s t ; b : A(C) = nu[(A(P)+k) mod 26] + s t ; c : C = lettre de code nu[(A(P) + s t + k) mod 26] ; d : A(C) = nu[(A(P)+s t) mod 26] + k
//   P2a : d_x = k1[x mod p1] + k2[x mod p2] + d*floor(x/q) ; P2b : d_x = k[x mod p] + d1*floor(x/q1) + d2*floor(x/q2) ; d_x = A(C) + g*A(P), g = -1 (f pair, c-p) ou +1 (f impair, c+p), tableau f>>1.
// expChecks : nombre de verifications attendu, decompte INDEPENDANT aux 24 lettres connues (P1 : aretes - noeuds + composantes ; P2a idem sur le graphe (rang p1, rang p2) ; P2b : lettres - rangs utilises), aux indices vrais.
// Usage : node enc25.js [graine] > temoins25.json   Sortie : tableau JSON de temoins {id, lot, jeu (25|26), delta, g, ..., text (97 gravees), plain (alignee sur les positions gravees, '?' en 34..62), expChecks}
const fs = require('fs'), path = require('path');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = parseInt(process.argv[2] || '25', 10) >>> 0;
const rnd = (n) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); };
const m26 = (x) => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim());
function perm() { const a = [...Array(26).keys()]; for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [a[x], a[y]] = [a[y], a[x]]; } return a; }
// positions gravees connues (jeu de base) et indices vrais
const GPOS = []; for (let i = 21; i <= 33; i++) GPOS.push(i); for (let i = 63; i <= 73; i++) GPOS.push(i);
const trueIdx = (pos, delta) => (pos <= 33 ? pos : pos + delta);
// clair vrai : 98 lettres (delta +1, une lettre aleatoire inseree a l'indice 34) ou 96 (delta -1, la lettre d'indice 40 du clair retiree) ; connues aux indices vrais
function truePlain(delta) {
  let c = clairs[rnd(clairs.length)]; if (c.length !== 97 || c.substr(21, 13) !== 'EASTNORTHEAST' || c.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair');
  if (delta === 1) return c.slice(0, 34) + String.fromCharCode(65 + rnd(26)) + c.slice(34);
  return c.slice(0, 40) + c.slice(41);
}
function engrave(Ctrue, delta, g) { // Ctrue : tableau de lettres ; renvoie 97 lettres gravees
  if (delta === 1) return Ctrue.filter((_, z) => z !== g).join('');
  const out = []; for (let z = 0; z < Ctrue.length; z++) { if (z === g) out.push(String.fromCharCode(65 + rnd(26))); out.push(Ctrue[z]); } return out.join('');
}
const gravePlain = (Pt, delta) => { let s = ''; for (let x = 0; x < 97; x++) s += (x <= 33 ? Pt[x] : x >= 63 ? Pt[x + delta] : '?'); return s; };
function uf(edges) { const par = new Map(); const find = (x) => { while (par.get(x) !== x) x = par.get(x); return x; }; let nodes = 0, comps = 0;
  for (const [a, b] of edges) { for (const x of [a, b]) if (!par.has(x)) { par.set(x, x); nodes++; comps++; } const fa = find(a), fb = find(b); if (fa !== fb) { par.set(fa, fb); comps--; } } return edges.length - nodes + comps; }
const out = [];
function make1(id, lot, delta, g, kind, p, q, d, A, si) {
  const Pt = truePlain(delta), N = Pt.length, T = TAB[A], s = si === 0 ? 1 : -1, key = Array.from({ length: p }, () => rnd(26)), nu = perm(), C = [];
  for (let x = 0; x < N; x++) { const AP = T.indexOf(Pt[x]), P = Pt.charCodeAt(x) - 65, t = d * Math.floor(x / q), k = key[x % p];
    if (kind === 'a') C.push(T[m26(nu[P] + k + s * t)]); else if (kind === 'b') C.push(T[m26(nu[m26(AP + k)] + s * t)]);
    else if (kind === 'c') C.push(String.fromCharCode(65 + nu[m26(AP + s * t + k)])); else C.push(T[m26(nu[m26(AP + s * t)] + k)]); }
  const edges = []; for (const pos of GPOS) { const x = trueIdx(pos, delta), t = d * Math.floor(x / q), AP = T.indexOf(Pt[x]), AC = T.indexOf(C[x]); let nd;
    if (kind === 'a') nd = Pt.charCodeAt(x) - 65; else if (kind === 'b') nd = m26(AC - s * t); else if (kind === 'c') nd = C[x].charCodeAt(0) - 65; else nd = m26(AP + s * t); edges.push(['m' + nd, 'r' + (x % p)]); }
  const text = engrave(C, delta, g); out.push({ id, lot, jeu: delta === 1 ? 26 : 25, delta, g, kind, p, q, d, A, si, text, plain: gravePlain(Pt, delta), mask: nu.join(','), key: key.join(','), expChecks: uf(edges) });
}
function make2(id, lot, delta, g, spec) {
  const Pt = truePlain(delta), N = Pt.length, T = TAB[spec.f >> 1], sg = spec.f % 2 === 0 ? -1 : 1, C = [];
  const k1 = Array.from({ length: spec.p1 || spec.p }, () => rnd(26)), k2 = lot === 'P2a' ? Array.from({ length: spec.p2 }, () => rnd(26)) : null;
  for (let x = 0; x < N; x++) { let dd;
    if (lot === 'P2a') dd = k1[x % spec.p1] + k2[x % spec.p2] + spec.d * Math.floor(x / spec.q); else dd = k1[x % spec.p] + spec.d1 * Math.floor(x / spec.q1) + spec.d2 * Math.floor(x / spec.q2);
    C.push(T[m26(dd - sg * T.indexOf(Pt[x]))]); }
  const xs = GPOS.map((pos) => trueIdx(pos, delta));
  const exp = lot === 'P2a' ? uf(xs.map((x) => ['x' + (x % spec.p1), 'y' + (x % spec.p2)])) : xs.length - new Set(xs.map((x) => x % spec.p)).size;
  out.push(Object.assign({ id, lot, jeu: delta === 1 ? 26 : 25, delta, g, text: engrave(C, delta, g), plain: gravePlain(Pt, delta), k1: k1.join(','), k2: k2 ? k2.join(',') : null, expChecks: exp }, spec));
}
for (const delta of [1, -1]) {
  const tg = delta === 1 ? 'j26' : 'j25', gl = delta === 1 ? 63 : 62;
  // P1a : q = p
  make1('P1a_a_p7_d25_std_plus_' + tg, 'P1a', delta, 34, 'a', 7, 7, 25, 0, 0);
  make1('P1a_b_p1_d1_kr_minus_' + tg, 'P1a', delta, gl, 'b', 1, 1, 1, 1, 1);
  make1('P1a_c_p12_d13_std_minus_' + tg, 'P1a', delta, 48, 'c', 12, 12, 13, 0, 1);
  make1('P1a_d_p9_d7_kr_plus_' + tg, 'P1a', delta, 40, 'd', 9, 9, 7, 1, 0);
  make1('P1a_a_p12_d20_kr_minus_' + tg, 'P1a', delta, 55, 'a', 12, 12, 20, 1, 1);
  // P1b : q libre
  make1('P1b_a_p5_q1_d25_std_plus_' + tg, 'P1b', delta, 34, 'a', 5, 1, 25, 0, 0);
  make1('P1b_b_p7_q26_d1_kr_minus_' + tg, 'P1b', delta, gl, 'b', 7, 26, 1, 1, 1);
  make1('P1b_c_p3_q13_d13_std_minus_' + tg, 'P1b', delta, 50, 'c', 3, 13, 13, 0, 1);
  make1('P1b_d_p11_q2_d24_kr_plus_' + tg, 'P1b', delta, 36, 'd', 11, 2, 24, 1, 0);
  make1('P1b_b_p2_q26_d25_std_minus_' + tg, 'P1b', delta, 58, 'b', 2, 26, 25, 0, 1);
  make1('P1b_a_p12_q7_d9_kr_plus_' + tg, 'P1b', delta, 45, 'a', 12, 7, 9, 1, 0);
  // P2a
  make2('P2a_2_13_q48_d25_f3_' + tg, 'P2a', delta, 34, { p1: 2, p2: 13, q: 48, d: 25, f: 3 });
  make2('P2a_4_7_q1_d1_f0_' + tg, 'P2a', delta, gl, { p1: 4, p2: 7, q: 1, d: 1, f: 0 });
  make2('P2a_7_11_q14_d13_f2_' + tg, 'P2a', delta, 47, { p1: 7, p2: 11, q: 14, d: 13, f: 2 });
  make2('P2a_12_13_q24_d7_f1_' + tg, 'P2a', delta, 52, { p1: 12, p2: 13, q: 24, d: 7, f: 1 });
  make2('P2a_9_12_q3_d5_f3_' + tg, 'P2a', delta, 41, { p1: 9, p2: 12, q: 3, d: 5, f: 3 });
  make2('P2a_25_26_q2_d25_f1_nontestable_' + tg, 'P2a', delta, 44, { p1: 25, p2: 26, q: 2, d: 25, f: 1 });
  // P2b
  make2('P2b_p1_q1_26_d25_25_f3_' + tg, 'P2b', delta, 34, { p: 1, q1: 1, q2: 26, d1: 25, d2: 25, f: 3 });
  make2('P2b_p20_q2_25_d1_24_f1_' + tg, 'P2b', delta, gl, { p: 20, q1: 2, q2: 25, d1: 1, d2: 24, f: 1 });
  make2('P2b_p7_q7_14_d13_13_f2_' + tg, 'P2b', delta, 49, { p: 7, q1: 7, q2: 14, d1: 13, d2: 13, f: 2 });
  make2('P2b_p12_q3_26_d25_1_f0_' + tg, 'P2b', delta, 56, { p: 12, q1: 3, q2: 26, d1: 25, d2: 1, f: 0 });
  make2('P2b_p18_q1_2_d12_25_f3_' + tg, 'P2b', delta, 39, { p: 18, q1: 1, q2: 2, d1: 12, d2: 25, f: 3 });
  make2('P2b_p5_q9_26_d2_3_f1_' + tg, 'P2b', delta, 60, { p: 5, q1: 9, q2: 26, d1: 2, d2: 3, f: 1 });
}
console.log(JSON.stringify(out));
