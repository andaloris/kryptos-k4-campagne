// W15-V lib15.js : noyau du solveur (bibliotheque ; rien a lancer).
// Hypothese : d[i] = k1[i mod p1] + k2[i mod p2] + s*R[i] (mod 26), k1 et k2 libres, R = fenetre de 97 lettres d'un texte
//   de la sculpture (les 17 430 fenetres de W6-R), s = +1/-1, d = c-p ou c+p, meme alphabet (std ou KRYPTOS) pour tout.
// Methode : le graphe biparti (noeud = rang de cle, arete = lettre connue) est une matrice d'incidence totalement
//   unimodulaire : le systeme est coherent mod 26 <=> chaque cycle fondamental du graphe a une somme alternee nulle.
//   Les cycles (vecteurs de coefficients +-1 sur les lettres connues) sont calcules une fois par (jeu, couple de periodes) ;
//   le test d'une fenetre se ramene a  A_c = s * B_c (mod 26), A_c lie au texte et au flux, B_c a la fenetre seule.
//   Nombre de verifications = nombre de cycles = n - N + composantes = 24 - rang.
// Entrees : work/W6-R/textes.txt, work/W6-F/jeux.json (via W13-S/lib.js), work/W2-P4/quadgrams.txt.
// Sorties : aucune (module).
'use strict';
const fs = require('fs'), path = require('path');
const L13 = require('../W13-S/lib.js');
const J = L13.J;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const ALPHS = [STD, KRY];
const KNOWNPOS = new Set(J.pairs.map(p => p.pos));
const mod26 = x => ((x % 26) + 26) % 26;
// flux f : alphabet f>>1, d = idx(c) + sg*idx(p), sg = -1 (c-p) pour f pair, +1 (c+p) pour f impair
const FLUXNOM = ['std C-P', 'std C+P', 'KRY C-P', 'KRY C+P'];
const SG = [-1, 1, -1, 1];

function loadWindows() {
  const lignes = fs.readFileSync(path.join(__dirname, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
  const vu = new Set(), wins = [];
  for (const l of lignes) {
    const [nom, t] = l.split('\t');
    if (t.length < 97) continue;
    for (let off = 0; off + 97 <= t.length; off++) { const s = t.substr(off, 97); if (!vu.has(s)) { vu.add(s); wins.push({ nom, off, s }); } }
  }
  const nW = wins.length, RW = [new Int8Array(nW * 97), new Int8Array(nW * 97)];
  for (let w = 0; w < nW; w++) for (let i = 0; i < 97; i++) for (let a = 0; a < 2; a++) RW[a][w * 97 + i] = ALPHS[a].indexOf(wins[w].s[i]);
  return { wins, nW, RW };
}

// cribs d'un jeu : [{idx, p, pos}] (meme convention que W13-S/lib.js : indice de cle ET de R = pos + delta pour pos >= 63)
function cribsDuJeu(set) { return L13.cribs(set); }

// preparation d'un (jeu, p1, p2) : graphe, arbre couvrant, cycles
function prep(cr, p1, p2) {
  const n = cr.length, nn = p1 + p2;
  const ea = new Int32Array(n), eb = new Int32Array(n), adj = [];
  for (let v = 0; v < nn; v++) adj.push([]);
  for (let j = 0; j < n; j++) { ea[j] = cr[j].idx % p1; eb[j] = p1 + (cr[j].idx % p2); adj[ea[j]].push(j); adj[eb[j]].push(j); }
  const coef = new Array(nn).fill(null), comp = new Int32Array(nn).fill(-1), treeEdge = new Uint8Array(n);
  let nc = 0, N = 0;
  for (let root = 0; root < p1; root++) {
    if (comp[root] >= 0 || adj[root].length === 0) continue;
    coef[root] = new Int8Array(n); comp[root] = nc; N++;
    const pile = [root];
    while (pile.length) {
      const u = pile.pop();
      for (const j of adj[u]) {
        const w = (u === ea[j]) ? eb[j] : ea[j];
        if (comp[w] < 0) { comp[w] = nc; N++; treeEdge[j] = 1; const c = new Int8Array(n); for (let t = 0; t < n; t++) c[t] = -coef[u][t]; c[j] += 1; coef[w] = c; pile.push(w); }
      }
    }
    nc++;
  }
  // noeuds cle 2 non atteints depuis une racine cle 1 : impossible (chaque arete touche un noeud cle 1)
  const cycles = [];
  for (let j = 0; j < n; j++) {
    if (treeEdge[j]) continue;
    const v = new Int8Array(n); for (let t = 0; t < n; t++) v[t] = coef[ea[j]][t] + coef[eb[j]][t]; v[j] -= 1;
    const js = [], cs = [], ri = [];
    for (let t = 0; t < n; t++) if (v[t] !== 0) { js.push(t); cs.push(v[t]); ri.push(cr[t].idx); }
    cycles.push({ js: Int32Array.from(js), cs: Int32Array.from(cs), ri: Int32Array.from(ri) });
  }
  return { n, p1, p2, N, nc, checks: cycles.length, cycles, coef, comp, cr };
}

// d_j (indice dans l'alphabet du flux) pour un texte
function Dvec(ct, cr, f) {
  const A = ALPHS[f >> 1], sg = SG[f], d = new Int32Array(cr.length);
  for (let j = 0; j < cr.length; j++) d[j] = mod26(A.indexOf(ct[cr[j].pos]) + sg * A.indexOf(cr[j].p));
  return d;
}

// Test d'une cellule. texts : chaines de 97 lettres. W : {nW,RW} ou null (R nul : s sans objet, 4 variantes).
// record : plafond de hits memorises par texte (0 = comptage seul). Renvoie {counts[t], hits[t] : [[w,f,s],...]}
function runCell(P, texts, W, record) {
  const T = texts.length, C = P.cycles.length;
  const counts = new Array(T).fill(0), hits = texts.map(() => []);
  if (C === 0) return { counts, hits, trivial: true };
  const A = []; // A[t][f][c]
  for (let t = 0; t < T; t++) { A.push([]); for (let f = 0; f < 4; f++) { const d = Dvec(texts[t], P.cr, f), a = new Int32Array(C); for (let c = 0; c < C; c++) { let s = 0; const cy = P.cycles[c]; for (let k = 0; k < cy.js.length; k++) s += cy.cs[k] * d[cy.js[k]]; a[c] = mod26(s); } A[t].push(a); } }
  if (!W) {
    for (let t = 0; t < T; t++) for (let f = 0; f < 4; f++) { let ok = true; for (let c = 0; c < C; c++) if (A[t][f][c] !== 0) { ok = false; break; } if (ok) { counts[t]++; if (hits[t].length < record) hits[t].push([-1, f, 1]); } }
    return { counts, hits };
  }
  const nW = W.nW, cy0 = P.cycles[0];
  for (let a = 0; a < 2; a++) {
    const R = W.RW[a], byA = []; for (let v = 0; v < 26; v++) byA.push([]);
    for (let t = 0; t < T; t++) for (let fi = 0; fi < 2; fi++) byA[A[t][2 * a + fi][0]].push(t * 2 + fi);
    const l0 = cy0.js.length;
    for (let w = 0; w < nW; w++) {
      const base = w * 97; let b = 0;
      for (let k = 0; k < l0; k++) b += cy0.cs[k] * R[base + cy0.ri[k]];
      b = mod26(b);
      for (let sgn = 1; sgn >= -1; sgn -= 2) {
        const lst = byA[sgn === 1 ? b : (26 - b) % 26];
        for (let q = 0; q < lst.length; q++) {
          const t = lst[q] >> 1, f = 2 * a + (lst[q] & 1); let ok = true;
          for (let c = 1; c < C; c++) {
            const cy = P.cycles[c]; let s = 0;
            for (let k = 0; k < cy.js.length; k++) s += cy.cs[k] * R[base + cy.ri[k]];
            if (A[t][f][c] !== mod26(sgn * s)) { ok = false; break; }
          }
          if (ok) { counts[t]++; if (hits[t].length < record) hits[t].push([w, f, sgn]); }
        }
      }
    }
  }
  return { counts, hits };
}

// lecture directe : plaintext sur 97 positions ('?' si non fixee). Rarr : Int8Array de R (alphabet du flux) ou null.
function lire(P, ct, f, sgn, Rarr, delta) {
  const A = ALPHS[f >> 1], D = Dvec(ct, P.cr, f), n = P.n, nn = P.p1 + P.p2;
  const b = new Int32Array(n);
  for (let j = 0; j < n; j++) b[j] = mod26(D[j] - (Rarr ? sgn * Rarr[P.cr[j].idx] : 0));
  const val = new Int32Array(nn);
  for (let v = 0; v < nn; v++) if (P.coef[v]) { let s = 0; for (let j = 0; j < n; j++) s += P.coef[v][j] * b[j]; val[v] = mod26(s); }
  let out = '';
  for (let x = 0; x < 97; x++) {
    if (delta !== 0 && x > 33 && x < 63) { out += '?'; continue; }
    const idx = x >= 63 ? x + delta : x;
    if (Rarr && idx >= 97) { out += '?'; continue; }
    const na = idx % P.p1, nb = P.p1 + (idx % P.p2);
    if (!P.coef[na] || !P.coef[nb] || P.comp[na] !== P.comp[nb]) { out += '?'; continue; }
    const d = mod26(val[na] + val[nb] + (Rarr ? sgn * Rarr[idx] : 0)), ci = A.indexOf(ct[x]);
    out += A[SG[f] === -1 ? mod26(ci - d) : mod26(d - ci)];
  }
  return out;
}
// score : fenetres de 4 lettres fixees ; "hors" = au moins une lettre hors des 24 positions connues ; "strict" = aucune
function score(plain) {
  let n = 0, s = 0, ns = 0, ss = 0;
  for (let i = 0; i + 4 <= 97; i++) {
    const g = plain.substr(i, 4); if (g.indexOf('?') >= 0) continue;
    let kn = 0; for (let k = 0; k < 4; k++) if (KNOWNPOS.has(i + k)) kn++;
    if (kn === 4) continue;
    const q = L13.qscore(g); n++; s += q;
    if (kn === 0) { ns++; ss += q; }
  }
  return { n, mean: n ? s / n : null, nStrict: ns, meanStrict: ns ? ss / ns : null };
}
function lireTexte(txt) { return fs.readFileSync(txt, 'utf8').split(/\r?\n/).filter(Boolean); }
function couples(lo, hi) { const o = []; for (let a = lo; a <= hi; a++) for (let b = a; b <= hi; b++) o.push([a, b]); return o; }
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
module.exports = { J, ALPHS, STD, KRY, KNOWNPOS, FLUXNOM, SG, loadWindows, cribsDuJeu, prep, Dvec, runCell, lire, score, lireTexte, couples, lcm, gcd, mod26, L13 };
