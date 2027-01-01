// work/W23-A/enc23.js : sous-agent W23-A. CHIFFREUR de temoins plantes (n'importe aucun code du solveur w23.cs).
// Role    : fabrique des chiffres tels que  y = mu(A(P)), A(C_i) = y_i + s y_(i-L) + flux  (places a, b, c ; flux AC, RK, GR, cle periodique, progressive)
//           avec les 24 lettres connues aux bonnes positions ; calcule a part le nombre de verifications attendu (graphe ou rang par Gauss complet).
// Usage   : node work/W23-A/enc23.js [graine] > rien ; ecrit work/W23-A/temoins23.tsv (id lot place tab L s e p d L2 flux vexp chiffre clair) et temoins23_secrets.json
// Entrees : work/W6-F/jeux.json, work/W6-R/textes.txt. Sorties : temoins23.tsv, temoins23_secrets.json, temoins23_listes.txt (comptes des listes de flux).
'use strict';
const fs = require('fs'); const N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')); const KNP = new Array(N).fill(null); J.pairs.forEach(p => { KNP[p.pos] = p.p; });
let seed = parseInt(process.argv[2] || '2323'); function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = n => Math.floor(rnd() * n), m26 = x => ((x % 26) + 26) % 26;
// listes de flux (ecrites independamment)
const wins = []; { const seen = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const w = tx.substr(o, N); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
const grList = []; const grIdx = new Map(); function grGen(primer, rule) { const L = primer.length, k = primer.split('').map(Number); for (let n = L; n < N; n++) k[n] = (rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; return k.join(''); }
for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let rule = 1; rule <= 2; rule++) { const g = grGen(String(a).padStart(L, '0'), rule); if (!grIdx.has(g)) { grIdx.set(g, grList.length); grList.push(g); } }
fs.writeFileSync('work/W23-A/temoins23_listes.txt', 'fenetres RK ' + wins.length + ' ; flux Gromark ' + grList.length + '\n');
function randomPlain() { const P = []; for (let i = 0; i < N; i++) P.push(KNP[i] || String.fromCharCode(65 + ri(26))); return P.join(''); }
function perm() { const a = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function valid(i, L, L2) { return i >= L && i >= L2; }
// nombre de verifications attendu pour les lots a chaines : graphe construit a part
function vExpChain(kind, L, s, L2, place, tab, e, t) {
  const E = []; for (let r = 0; r < L; r++) { let a = -1; for (let i = r; i < N; i += L) { if (!valid(i, L, L2)) { a = KNP[i] ? i : -1; continue; } if (KNP[i]) { if (a >= 0) E.push([i, a]); a = i; } } }
  const node = i => place === 'c' ? m26(AL[tab].indexOf(KNP[i]) + e * t[i]) : KNP[i].charCodeAt(0) - 65;
  const par = new Map(); const f = x => { while (par.get(x) !== x) { par.set(x, par.get(par.get(x))); x = par.get(x); } return x; };
  for (const [b, a] of E) { const u = node(b), v = node(a); if (!par.has(u)) par.set(u, u); if (!par.has(v)) par.set(v, v); par.set(f(u), f(v)); }
  const nodes = par.size, comps = new Set([...par.keys()].map(f)).size; return E.length - (nodes - comps); }
// exces par Gauss sur le systeme COMPLET (toutes positions) modulo md, pour V/PG
function excess(L, s, p, d, md, R) {
  // variables : 13 lettres, y_i des positions inconnues, p cles
  const letters = []; for (let i = 0; i < N; i++) if (KNP[i] && !letters.includes(KNP[i])) letters.push(KNP[i]);
  const vid = {}; let nv = 0; letters.forEach(l => { vid[l] = nv++; }); const pv = []; for (let i = 0; i < N; i++) { if (!KNP[i]) pv[i] = nv++; } const kv0 = nv; nv += p;
  const col = i => KNP[i] ? vid[KNP[i]] : pv[i]; const rows = [];
  for (let i = L; i < N; i++) { const r = new Array(nv + 1).fill(0); r[col(i)] += 1; r[col(i - L)] += s; r[kv0 + (i % p)] += 1; r[nv] = m26(R[i] - d * Math.floor(i / p)) ; rows.push(r.map(x => ((x % md) + md) % md)); }
  // rang des coefficients (sans second membre)
  let rank = 0; const A = rows.map(r => r.slice(0, nv)); const inv = x => { for (let y = 1; y < md; y++) if (x * y % md === 1) return y; return 0; };
  for (let c = 0; c < nv && rank < A.length; c++) { let pr = -1; for (let r = rank; r < A.length; r++) if (A[r][c]) { pr = r; break; } if (pr < 0) continue; [A[pr], A[rank]] = [A[rank], A[pr]]; const iv = inv(A[rank][c]); A[rank] = A[rank].map(x => x * iv % md); for (let r = 0; r < A.length; r++) if (r !== rank && A[r][c]) { const fct = A[r][c]; A[r] = A[r].map((x, j) => (((x - fct * A[rank][j]) % md) + md) % md); } rank++; }
  return rows.length - rank; }
const W = []; // temoins
function enc(spec) {
  const { lot, place, tab, L, s, e = 1, p = 0, d = 0, L2 = 0, flux } = spec; const P = randomPlain(); const mu = perm(); const A = x => AL[tab].indexOf(x);
  let t = new Array(N).fill(0); if (lot === 'B') { for (let i = 0; i < N; i++) t[i] = A(flux[i]); } else if (lot === 'D') { for (let i = 0; i < N; i++) t[i] = +flux[i]; }
  const key = []; for (let j = 0; j < Math.max(p, 1); j++) key.push(ri(26));
  const rc = new Array(N).fill(0); // rangs chiffres
  const y = new Array(N), w = new Array(N);
  for (let i = 0; i < N; i++) { const a = A(P[i]); y[i] = place === 'c' ? mu[m26(a + e * (t[i] || 0))] : mu[a]; }
  // pour AC : t depend du chiffre
  const tt = lot === 'A' ? new Array(N).fill(0) : t; const prim = []; for (let i = 0; i < N; i++) prim.push(ri(26));
  for (let i = 0; i < N; i++) {
    if (lot === 'A') tt[i] = i >= L2 ? rc[i - L2] : prim[i];
    if (i < L) { rc[i] = ri(26); continue; }
    if (lot === 'A' || lot === 'B' || lot === 'D') {
      if (place === 'a') rc[i] = m26(y[i] + s * y[i - L] + e * tt[i]);
      else if (place === 'b') { w[i] = m26(y[i] + e * tt[i]); const wp = m26(y[i - L] + e * tt[i - L]); rc[i] = m26(w[i] + s * wp); }
      else rc[i] = m26(y[i] + s * y[i - L]);
    } else { rc[i] = m26(y[i] + s * y[i - L] + key[i % p] + d * Math.floor(i / p)); }
  }
  const C = rc.map(r => AL[tab][r]).join('');
  let vexp;
  if (lot === 'C' || lot === 'CPG') { const R = rc.slice(); vexp = excess(L, s, p, d, 13, R); }
  else vexp = vExpChain(lot, L, s, lot === 'A' ? L2 : 0, place, tab, e, lot === 'A' ? tt : t);
  return { C, P, vexp, mu, key, tt };
}
const out = []; const sec = {};
function add(id, spec) { const r = enc(spec); const fl = spec.flux || '-'; out.push([id, spec.lot, spec.place || '-', spec.tab, spec.L, spec.s, spec.e || 1, spec.p || 0, spec.d || 0, spec.L2 || 0, fl, r.vexp, r.C, r.P].join('\t')); sec[id] = { mu: r.mu, key: r.key, spec }; }
// lot A (AC, place a)
add('A_L1', { lot: 'A', place: 'a', tab: 0, L: 1, s: 1, e: 1, L2: 1 });
add('A_L12', { lot: 'A', place: 'a', tab: 1, L: 12, s: -1, e: -1, L2: 50 });
add('A_L52', { lot: 'A', place: 'a', tab: 0, L: 52, s: 1, e: 1, L2: 3 });
add('A_L7', { lot: 'A', place: 'a', tab: 1, L: 7, s: -1, e: 1, L2: 20 });
add('A_L43', { lot: 'A', place: 'a', tab: 0, L: 43, s: 1, e: -1, L2: 10 });
// lot B (RK) places a b c ; fenetres 0, milieu, derniere
const wsel = [0, 8715, wins.length - 1]; let n = 0;
for (const pl of ['a', 'b', 'c']) { const Ls = [1, 12, 52]; for (let q = 0; q < 3; q++) { n++; add('B_' + pl + '_L' + Ls[q] + '_w' + wsel[q], { lot: 'B', place: pl, tab: q % 2, L: Ls[q], s: q % 2 ? -1 : 1, e: (q + (pl === 'b' ? 1 : 0)) % 2 ? -1 : 1, flux: wins[wsel[q]] }); } }
// lot C (V et PG)
add('V_p8_L12', { lot: 'C', place: 'a', tab: 0, L: 12, s: 1, p: 8 }); add('V_p1_L1', { lot: 'C', place: 'a', tab: 1, L: 1, s: -1, p: 1 }); add('V_p5_L52', { lot: 'C', place: 'a', tab: 0, L: 52, s: 1, p: 5 }); add('V_p8_L8', { lot: 'C', place: 'a', tab: 1, L: 8, s: 1, p: 8 });
add('PG_p8_d25_L12', { lot: 'CPG', place: 'a', tab: 0, L: 12, s: -1, p: 8, d: 25 }); add('PG_p3_d7_L1', { lot: 'CPG', place: 'a', tab: 1, L: 1, s: 1, p: 3, d: 7 }); add('PG_p2_d13_L52', { lot: 'CPG', place: 'a', tab: 0, L: 52, s: 1, p: 2, d: 13 }); add('PG_p8_d3_L9', { lot: 'CPG', place: 'a', tab: 1, L: 9, s: -1, p: 8, d: 3 });
// lot D (GR) : amorce 5 chiffres regle 2, amorce 2 chiffres regle 1, amorce 4 chiffres ; places a b c
const grs = [['94713', 2], ['07', 1], ['5082', 2]]; const Ls2 = [1, 12, 5];
for (const pl of ['a', 'b', 'c']) for (let q = 0; q < 3; q++) { const g = grGen(grs[q][0], grs[q][1]); if (!grIdx.has(g)) throw new Error('GR absent'); add('D_' + pl + '_' + grs[q][0] + '_r' + grs[q][1] + '_L' + Ls2[q], { lot: 'D', place: pl, tab: (q + (pl === 'c' ? 1 : 0)) % 2, L: Ls2[q], s: (q + (pl === 'b' ? 1 : 0)) % 2 ? -1 : 1, e: (q + (pl === 'a' ? 1 : 0)) % 2 ? -1 : 1, flux: g }); }
fs.writeFileSync('work/W23-A/temoins23.tsv', out.join('\n') + '\n'); fs.writeFileSync('work/W23-A/temoins23_secrets.json', JSON.stringify(sec));
console.log(out.length + ' temoins ; RK ' + wins.length + ' ; GR ' + grList.length);
