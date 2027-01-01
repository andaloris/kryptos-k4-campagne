// W22-B chiffreur22.js : CHIFFREUR DE TEMOINS, ecrit a part (n'importe ni w22.cs, ni a22.js, ni lib15/lib17/lib22 : aucun solveur).
//   Plante des chiffres au modele D1 avec AUTOCLE : clair VRAI de 98 lettres (delta = +1 : EASTNORTHEAST en 21-33, BERLINCLOCK en 64-74) ou de 96 lettres (delta = -1 : BERLINCLOCK en 62-72), 0-indexe,
//   chiffre EN ENTIER (l'autocle par le chiffre lit le vrai chiffre, par le clair le vrai clair), puis delta = +1 : la lettre chiffree d'indice vrai g est RETIREE (98 -> 97) ;
//   delta = -1 : une lettre au hasard est INSEREE a l'indice grave g (96 -> 97). Systeme : d_x = k[x mod p] + s1_x + s2_x (lots B, G) ou k1[x mod p1] + k2[x mod p2] + s_x (lots A1, A2),
//   d = A[c]-A[p] (forme 0) ou A[c]+A[p] (forme 1), A = alphabet standard (a=0) ou KRYPTOS (a=1), s = sg*A[...] (flux AC, AP, RK) ou sg*chiffre (GR). Pour x < L le flux d'autocle vaut 0 (pas d'amorce).
//   Calcule lui-meme (code independant) le nombre de verifications attendu : equations utilisables - rangs de cle touches (lots B, G) ou cycles du graphe biparti (lots A, union-find) ; une equation est utilisable si
//   les sources des flux sont connues du dechiffreur : AC : x >= L et source != lettre manquante (delta = +1, indice vrai g) ; AP : x >= L et clair connu en x-L (lettres connues) ; RK, GR : toujours.
// Usage : node chiffreur22.js        (lance depuis la racine du projet ; ecrit work/W22-B/temoins/temoins22.json et temoins/tem_<lot>_d<p|m>.txt = lignes id<TAB>texte grave de 97 lettres)
// Entrees : work/W22-B/fenetres.txt (fenetres RK, donnees). Sorties : voir ci-dessus.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = 'work/W22-B';
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const IDX = AL.map(s => { const m = {}; for (let i = 0; i < 26; i++) m[s[i]] = i; return m; });
const mod = x => ((x % 26) + 26) % 26;
const WINS = fs.readFileSync(path.join(ROOT, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === 97);
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function gromark(rule, primer, n) { const g = primer.slice(), Lp = primer.length; while (g.length < n) { const m = g.length; g.push(rule === 1 ? (g[m - Lp] + g[m - Lp + 1]) % 10 : (g[m - 1] + g[m - Lp]) % 10); } return g; }

// ---- un temoin
function plant(w) {
  const R = rng(w.seed), delta = w.delta, N = 97 + delta, b2 = delta === 1 ? 64 : 62, a = w.a, A = AL[a], I = IDX[a];
  const P = []; for (let i = 0; i < N; i++) P.push(A[Math.floor(R() * 26)]);
  const known = new Set(), pk = {};
  const put = (s, at) => { for (let i = 0; i < s.length; i++) { P[at + i] = s[i]; known.add(at + i); pk[at + i] = s[i]; } };
  put('EASTNORTHEAST', 21); put('BERLINCLOCK', b2);
  const k1 = [], k2 = []; const p1 = w.p1 || w.p, p2 = w.p2 || 0;
  for (let i = 0; i < p1; i++) k1.push(Math.floor(R() * 26)); for (let i = 0; i < p2; i++) k2.push(Math.floor(R() * 26));
  const streams = [w.s1, w.s2].filter(Boolean);
  for (const s of streams) if (s.kind === 'GR') s.digits = gromark(s.rule, s.primer, 97);
  const C = [];
  const sval = (s, x) => {
    if (s.kind === 'AC') return x >= s.L ? s.sg * I[C[x - s.L]] : 0;
    if (s.kind === 'AP') return x >= s.L ? s.sg * I[P[x - s.L]] : 0;
    if (s.kind === 'RK') return x < 97 ? s.sg * I[WINS[s.w][x]] : 0;
    return x < 97 ? s.sg * s.digits[x] : 0; // GR
  };
  for (let x = 0; x < N; x++) {
    let d = k1[x % p1] + (p2 ? k2[x % p2] : 0); for (const s of streams) d += sval(s, x); d = mod(d);
    const pi = I[P[x]]; C.push(A[w.f === 0 ? mod(pi + d) : mod(d - pi)]); // c-p : A[c] = A[p] + d ; c+p : A[c] = d - A[p]
  }
  let e;
  if (delta === 1) { e = C.slice(0, w.g).concat(C.slice(w.g + 1)); }
  else { e = C.slice(0, w.g).concat([A[Math.floor(R() * 26)]], C.slice(w.g)); }
  if (e.length !== 97) throw new Error('longueur ' + e.length);
  // verifications attendues (code independant)
  const kx = Object.keys(pk).map(Number).sort((u, v) => u - v), eq = [];
  for (const x of kx) {
    let ok = true;
    for (const s of streams) {
      if (s.kind === 'AC') { if (x < s.L) ok = false; else if (delta === 1 && x - s.L === w.g) ok = false; }
      else if (s.kind === 'AP') { if (x < s.L || !known.has(x - s.L)) ok = false; }
    }
    if (ok) eq.push(x);
  }
  let v;
  if (!p2) { const ranks = new Set(eq.map(x => x % p1)); v = eq.length - ranks.size; }
  else { // cycles du graphe biparti : aretes - noeuds + composantes
    const par = {}; const find = u => { while (par[u] !== u) { par[u] = par[par[u]]; u = par[u]; } return u; };
    const nodes = new Set(); for (const x of eq) { const u = 'a' + (x % p1), t = 'b' + (x % p2); for (const q of [u, t]) if (!(q in par)) par[q] = q; nodes.add(u); nodes.add(t); const ru = find(u), rt = find(t); if (ru !== rt) par[ru] = rt; }
    const comps = new Set(Array.from(nodes).map(find)).size; v = eq.length - nodes.size + comps;
  }
  return Object.assign({}, w, { text: e.join(''), plain: P.join(''), cipher: C.join(''), nEq: eq.length, expV: v, testable: v >= 6, grdigits: streams.filter(s => s.kind === 'GR').map(s => s.digits.join('')) });
}

// ---- liste des temoins : 4 par (lot, delta) ; delta +1 : g dans 34..63, delta -1 : g dans 34..62 ; b2 = debut du bloc 2 vrai
const W = [];
function add(lot, delta, slot, o) { W.push(Object.assign({ id: 'T' + lot + (delta === 1 ? 'p' : 'm') + slot, lot, delta, slot, seed: 1000 + W.length * 7 + 1 }, o)); }
for (const delta of [1, -1]) {
  const b2 = delta === 1 ? 64 : 62, gmax = delta === 1 ? 63 : 62, xm = b2 + 5;
  const gG = [34, gmax, 45, 50]; // g par emplacement : bord bas, bord haut, milieu, quelconque
  const strad = g => xm - g; // L dont les sources du bloc 2 (x-L, x = b2..b2+10) encadrent g
  for (let slot = 0; slot < 4; slot++) {
    const g = gG[slot], Ls = strad(g);
    const base = { delta, g };
    // B1 {AC,AC}
    add('B1', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p: 20, s1: { kind: 'AC', L: 1, sg: 1 }, s2: { kind: 'AC', L: 23, sg: -1 } }, { a: 1, f: 1, p: 5, s1: { kind: 'AC', L: 10, sg: -1 }, s2: { kind: 'AC', L: 31, sg: -1 } }, { a: 0, f: 1, p: 4, s1: { kind: 'AC', L: Ls, sg: 1 }, s2: { kind: 'AC', L: Ls + 7, sg: 1 } }, { a: 1, f: 0, p: 1, s1: { kind: 'AC', L: 1, sg: 1 }, s2: { kind: 'AC', L: 2, sg: -1 } }][slot]));
    // B2 {AC,RK}
    add('B2', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p: 20, s1: { kind: 'AC', L: 1, sg: 1 }, s2: { kind: 'RK', w: 1234, sg: 1 } }, { a: 1, f: 0, p: 15, s1: { kind: 'AC', L: 12, sg: -1 }, s2: { kind: 'RK', w: 5000, sg: -1 } }, { a: 0, f: 1, p: 11, s1: { kind: 'AC', L: Ls, sg: 1 }, s2: { kind: 'RK', w: 17000, sg: 1 } }, { a: 1, f: 1, p: 1, s1: { kind: 'AC', L: 3, sg: 1 }, s2: { kind: 'RK', w: 9, sg: -1 } }][slot]));
    // B3 {AC,AP}
    add('B3', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p: 20, s1: { kind: 'AC', L: 1, sg: 1 }, s2: { kind: 'AP', L: 1, sg: 1 } }, { a: 1, f: 1, p: 3, s1: { kind: 'AC', L: 12, sg: -1 }, s2: { kind: 'AP', L: 42, sg: -1 } }, { a: 0, f: 1, p: 2, s1: { kind: 'AC', L: Ls, sg: 1 }, s2: { kind: 'AP', L: 40, sg: -1 } }, { a: 1, f: 0, p: 1, s1: { kind: 'AC', L: 2, sg: -1 }, s2: { kind: 'AP', L: 3, sg: 1 } }][slot]));
    // B4 {AP,AP} (lags croises : le lag vrai d'un couple bloc 2 / bloc 1 vaut 29..53 selon delta)
    add('B4', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p: 20, s1: { kind: 'AP', L: 1, sg: 1 }, s2: { kind: 'AP', L: 2, sg: -1 } }, { a: 1, f: 1, p: 3, s1: { kind: 'AP', L: 1, sg: 1 }, s2: { kind: 'AP', L: 42, sg: 1 } }, { a: 0, f: 1, p: 2, s1: { kind: 'AP', L: 42, sg: -1 }, s2: { kind: 'AP', L: 3, sg: 1 } }, { a: 1, f: 0, p: 1, s1: { kind: 'AP', L: 2, sg: 1 }, s2: { kind: 'AP', L: 3, sg: -1 } }][slot]));
    // B5 {AP,RK}
    add('B5', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p: 20, s1: { kind: 'AP', L: 1, sg: 1 }, s2: { kind: 'RK', w: 77, sg: 1 } }, { a: 1, f: 0, p: 3, s1: { kind: 'AP', L: 41, sg: -1 }, s2: { kind: 'RK', w: 12000, sg: -1 } }, { a: 0, f: 1, p: 2, s1: { kind: 'AP', L: 42, sg: 1 }, s2: { kind: 'RK', w: 16999, sg: 1 } }, { a: 1, f: 1, p: 1, s1: { kind: 'AP', L: 3, sg: 1 }, s2: { kind: 'RK', w: 3, sg: -1 } }][slot]));
    // G1 {AC,GR} : amorces de 5 chiffres et de 2 a 4 chiffres, deux regles
    add('G1', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p: 20, s1: { kind: 'AC', L: 1, sg: 1 }, s2: { kind: 'GR', rule: 1, primer: [3, 1, 4, 1, 5], sg: 1 } }, { a: 1, f: 1, p: 15, s1: { kind: 'AC', L: 12, sg: -1 }, s2: { kind: 'GR', rule: 2, primer: [2, 7, 1, 8, 2], sg: -1 } }, { a: 0, f: 1, p: 10, s1: { kind: 'AC', L: Ls, sg: 1 }, s2: { kind: 'GR', rule: 1, primer: [9, 7, 3], sg: -1 } }, { a: 1, f: 0, p: 1, s1: { kind: 'AC', L: 2, sg: -1 }, s2: { kind: 'GR', rule: 2, primer: [4, 2, 6, 8], sg: 1 } }][slot]));
    // G2 {AP,GR}
    add('G2', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p: 20, s1: { kind: 'AP', L: 1, sg: 1 }, s2: { kind: 'GR', rule: 1, primer: [1, 6, 1, 8, 0], sg: 1 } }, { a: 1, f: 1, p: 3, s1: { kind: 'AP', L: 42, sg: -1 }, s2: { kind: 'GR', rule: 2, primer: [5, 7, 7, 2, 1], sg: -1 } }, { a: 0, f: 1, p: 2, s1: { kind: 'AP', L: 40, sg: 1 }, s2: { kind: 'GR', rule: 1, primer: [8, 5], sg: 1 } }, { a: 1, f: 0, p: 1, s1: { kind: 'AP', L: 3, sg: 1 }, s2: { kind: 'GR', rule: 2, primer: [0, 3, 9], sg: -1 } }][slot]));
    // A1 {k1,k2,AC}, A2 {k1,k2,AP} : couples (p1,p2) avec ppcm > 24
    add('A1', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p1: 14, p2: 21, s1: { kind: 'AC', L: 1, sg: 1 } }, { a: 1, f: 1, p1: 7, p2: 8, s1: { kind: 'AC', L: 12, sg: -1 } }, { a: 0, f: 1, p1: 5, p2: 6, s1: { kind: 'AC', L: Ls, sg: 1 } }, { a: 1, f: 0, p1: 2, p2: 13, s1: { kind: 'AC', L: 2, sg: -1 } }][slot]));
    add('A2', delta, slot, Object.assign({}, base, [{ a: 0, f: 0, p1: 14, p2: 21, s1: { kind: 'AP', L: 1, sg: 1 } }, { a: 1, f: 1, p1: 5, p2: 6, s1: { kind: 'AP', L: delta === 1 ? 42 : 40, sg: -1 } }, { a: 0, f: 1, p1: 9, p2: 15, s1: { kind: 'AP', L: 2, sg: 1 } }, { a: 1, f: 0, p1: 2, p2: 13, s1: { kind: 'AP', L: 3, sg: -1 } }][slot]));
  }
}
fs.mkdirSync(path.join(ROOT, 'temoins'), { recursive: true });
const out = W.map(plant);
fs.writeFileSync(path.join(ROOT, 'temoins', 'temoins22.json'), JSON.stringify(out, null, 1));
const byFile = {};
for (const t of out) { const fn = 'tem_' + t.lot + '_d' + (t.delta === 1 ? 'p' : 'm') + '.txt'; (byFile[fn] = byFile[fn] || []).push(t.id + '\t' + t.text); }
for (const fn of Object.keys(byFile)) fs.writeFileSync(path.join(ROOT, 'temoins', fn), byFile[fn].join('\n') + '\n');
const rows = out.map(t => [t.id, t.lot, 'delta' + t.delta, 'g' + t.g, 'a' + t.a, 'f' + t.f, 'p' + (t.p || (t.p1 + ',' + t.p2)), 'eq' + t.nEq, 'v' + t.expV, t.testable ? 'testable' : 'non testable'].join(' '));
fs.writeFileSync(path.join(ROOT, 'temoins', 'temoins22_resume.txt'), rows.join('\n') + '\n');
console.log(rows.join('\n'));
