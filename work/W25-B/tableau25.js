'use strict';
// tableau24.js (W24-B) : TABLEAU SANS TEXTE. Aucun texte reel lu (ni K4 ni melanges) : les textes de la partie 1 sont 20 textes ALEATOIRES (graine fixe).
// Usage : node tableau24.js > tableau_sans_texte.txt
// Contenu : par lot (P1a, P1b, P2a, P2b) : nombre de systemes (par texte et par jeu), nombre de systemes testables (6 verifications ou plus),
//   attendu par hasard (somme de 26^-v sur les systemes testables ; partie 1 : verifications = aretes - noeuds + composantes du graphe de la cellule, compte directement, sans test de coherence,
//   moyenne sur 20 textes aleatoires), classes equivalentes (jeu de base).
const Z = require('./lib23.js'), X = Z.X, L = X.L, CRIB = X.cribs, m26 = Z.m26;
const JEU = +(process.argv[2] || 0); const set0 = X.J.sets[JEU], cr = CRIB(set0), n = cr.length; const pos = cr.map((e) => e.pos), idx = cr.map((e) => e.idx);
let seed = 24; const rnd = (k) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % k); };
const out = []; const P = (s) => out.push(s);
P('TABLEAU SANS TEXTE W25-B (derive de tableau24.js, jeu ' + JEU + ') (aucun texte de K4 ni de melange lu ; partie 1 : 20 textes aleatoires de graine fixe 24). Jeu ' + JEU + ' : 24 lettres connues aux positions gravees ' + pos.join(','));
// ---------------- PARTIE 1 : verifications du graphe d'une cellule (a, b, c, d) pour p 1..12
const STDI = X.L.ALPHS.map((A) => { const m = new Int32Array(26); for (let i = 0; i < 26; i++) m[A.charCodeAt(i) - 65] = i; return m; });
function graphChecks(nodeOf, rankOf) { // aretes (noeud masque 0..25, rang 26+r) ; renvoie aretes - noeuds + composantes
  const par = new Int32Array(64).fill(-1), seen = new Uint8Array(64); const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  let nodes = 0, comps = 0;
  for (let e = 0; e < n; e++) { const a = nodeOf[e], b = 26 + rankOf[e]; for (const x of [a, b]) if (!seen[x]) { seen[x] = 1; par[x] = x; nodes++; comps++; } const fa = find(a), fb = find(b); if (fa !== fb) { par[fa] = fb; comps--; } }
  return n - nodes + comps;
}
const TX = []; for (let t = 0; t < 20; t++) { let s = ''; for (let i = 0; i < 97; i++) s += String.fromCharCode(65 + rnd(26)); TX.push(s); }
function p1stats(name, getStream, perP) { // renvoie par (kind,p) : cellules, testables, attendu
  const NS = perP ? 25 : 650, res = []; for (let k = 0; k < 4; k++) for (let p = 1; p <= 12; p++) res.push({ cells: 0, test: 0, sumV: 0, expAll: 0, expTest: 0 });
  for (let w = 0; w < NS; w++) for (let p = 1; p <= 12; p++) {
    const t = getStream(w, p); // Int32Array(97)
    for (let A = 0; A < 2; A++) for (let si = 0; si < 2; si++) { const s = si === 0 ? 1 : -1;
      for (let tx = 0; tx < 20; tx++) { const text = TX[tx];
        for (let kind = 0; kind < 4; kind++) { const nodeOf = new Int32Array(n), rankOf = new Int32Array(n);
          for (let e = 0; e < n; e++) { const i = pos[e], ix = idx[e], ci = STDI[A][text.charCodeAt(i) - 65], ap = STDI[A][cr[e].p.charCodeAt(0) - 65], tv = s * t[ix];
            rankOf[e] = ix % p;
            nodeOf[e] = kind === 0 ? cr[e].p.charCodeAt(0) - 65 : kind === 1 ? m26(ci - tv) : kind === 2 ? text.charCodeAt(i) - 65 : m26(ap + tv); }
          const v = graphChecks(nodeOf, rankOf), r = res[kind * 12 + p - 1]; r.cells++; if (v >= 6) { r.test++; r.expTest += Math.pow(26, -v); } r.sumV += v; r.expAll += v >= 1 ? Math.pow(26, -v) : 1; } } } }
  return res;
}
const pgS = (q, d) => { const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = (d * Math.floor(i / q)) % 26; return v; };
const KN = ['a', 'b', 'c', 'd'];
for (const [name, fn, perP, nStr] of [['P1a (q = p, 25 flux par periode)', (w, p) => pgS(p, w + 1), true, 25], ['P1b (q 1..26 quelconque, 650 flux)', (w) => pgS(Math.floor(w / 25) + 1, (w % 25) + 1), false, 650]]) {
  const st = p1stats(name, fn, perP);
  P('\nPARTIE 1, lot ' + name + ' : cellules par texte et par jeu = flux x 4 types x 2 tableaux x 2 signes x p ; verifications = aretes - noeuds + composantes (moyenne sur 20 textes aleatoires)');
  P('type\tp\tcellules par texte\tverifs moyennes\tcellules testables (>=6 verifs) par texte\tattendu hasard (somme 26^-v des cellules a v>=6) par texte\tattendu hasard (somme 26^-v, v>=1, cellules v=0 comptees 1) par texte');
  let totC = 0, totT = 0;
  for (let k = 0; k < 4; k++) for (let p = 1; p <= 12; p++) { const r = st[k * 12 + p - 1], cells = nStr * (perP ? 1 : 12) * 0; const perText = r.cells / 20; totC += perText; totT += r.test / 20;
    P([KN[k], p, perText, (r.sumV / r.cells).toFixed(2), (r.test / 20).toFixed(0), (r.expTest / 20).toExponential(2), (r.expAll / 20).toExponential(2)].join('\t')); }
  P('TOTAL cellules par texte ' + totC + ' ; dont testables (>=6) ' + totT.toFixed(0) + ' ; essais 21 textes x 25 jeux : ' + (totC * 21 * 25).toExponential(2));
}
P('\nNote partie 1 : les cellules a < 6 vérifications ne sont pas "non testables" au sens E70 : un cellule est TESTABLE si au plus 1 melange sur 20 y est coherent ; cela se lit apres la passe.');
// ---------------- PARTIE 2a
const COUPLES = Z.COUPLES; let sysA = 0, testA = 0, expA = 0, clsA = 0, clsZero = 0, nCp = 0, cpTest = 0; const lines = [];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
for (const [p1, p2] of COUPLES) {
  const PP = X.getPrep(JEU, cr, cr.map((e, j) => j), p1, p2), C = PP.checks; nCp++;
  const qs = []; for (let q = 1; q <= 48; q++) if (q !== p1 && q !== p2) qs.push(q);
  sysA += qs.length * 25 * 4;
  const seen = new Set(); let zero = 0;
  for (const q of qs) { const Zq = Z.cycleSums(PP, idx.map((x) => Math.floor(x / q))); for (let d = 1; d <= 25; d++) { const key = Array.from(Zq, (v) => m26(d * v)).join(','); if (!seen.has(key)) { seen.add(key); if (Array.from(Zq, (v) => m26(d * v)).every((v) => v === 0)) zero++; } } }
  clsA += seen.size; clsZero += zero;
  if (C >= 6) { cpTest++; testA += qs.length * 25 * 4; expA += qs.length * 25 * 4 * Math.pow(26, -C); }
  lines.push([p1, p2, C, qs.length * 25 * 4, seen.size, zero].join('\t'));
}
P('\nPARTIE 2a (deux cles libres + pas d*floor(i/q), q 1..48 hors p1, p2) : jeu de base, 250 couples');
P('systemes par texte et par jeu ' + sysA + ' (somme sur les couples de (48 - nb de valeurs distinctes de {p1,p2}) x 25 x 4) ; couples a >= 6 verifications ' + cpTest + ' ; systemes testables (>=6) par texte ' + testA + ' ; attendu par hasard de systemes coherents testables par texte (somme 26^-C) ' + expA.toExponential(3));
P('classes equivalentes (couple, vecteur d*Z_q des sommes de cycles distinct, tous niveaux) : ' + clsA + ' sur ' + sysA + ' systemes (dont ' + clsZero + ' classes de vecteur nul = pas absorbe par les cles) ; essais totaux 21 textes x 25 jeux : ' + (sysA * 21 * 25).toExponential(2));
P('p1\tp2\tverifs C\tsystemes\tclasses\tclasses nulles');
for (const l of lines) P(l);
// ---------------- PARTIE 2b
let sysB = 0, testB = 0, expB = 0, clsB = 0; const linesB = [];
for (let p = 1; p <= 20; p++) {
  const groups = new Map(); idx.forEach((x, j) => { const r = x % p; if (!groups.has(r)) groups.set(r, []); groups.get(r).push(j); });
  const edges = []; for (const [, js] of groups) for (let k = 1; k < js.length; k++) edges.push([js[0], js[k]]); const C = edges.length;
  const nsys = 325 * 625 * 4; sysB += nsys; if (C >= 6) { testB += nsys; expB += nsys * Math.pow(26, -C); }
  const seen = new Set(); let cls = 0;
  if (C >= 1) { for (let q1 = 1; q1 <= 26; q1++) for (let q2 = q1 + 1; q2 <= 26; q2++) {
    const U = edges.map(([a, b]) => Math.floor(idx[b] / q1) - Math.floor(idx[a] / q1)), V = edges.map(([a, b]) => Math.floor(idx[b] / q2) - Math.floor(idx[a] / q2));
    for (let d1 = 1; d1 <= 25; d1++) for (let d2 = 1; d2 <= 25; d2++) { let key = ''; for (let e = 0; e < C; e++) key += String.fromCharCode(65 + m26(d1 * U[e] + d2 * V[e])); seen.add(key); } } cls = seen.size; clsB += cls; }
  linesB.push([p, groups.size, C, nsys, cls].join('\t'));
}
P('\nPARTIE 2b (une cle libre p 1..20 + deux pas (q1<q2 <= 26, d1, d2 1..25)) : jeu de base');
P('systemes par texte et par jeu ' + sysB + ' ; testables (>=6 verifications) ' + testB + ' ; attendu par hasard de coherents testables par texte (somme 26^-C) ' + expB.toExponential(3) + ' ; classes equivalentes (p, vecteur des differences intra-rang) : ' + clsB + ' (hors C = 0) ; essais 21 textes x 25 jeux : ' + (sysB * 21 * 25).toExponential(2));
P('p\trangs utilises\tverifs C\tsystemes\tclasses');
for (const l of linesB) P(l);
console.log(out.join('\n'));
