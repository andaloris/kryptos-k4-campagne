'use strict';
// naif24.js (W24-B) : REGRESSION R0 (ii) et verification du noyau : enumeration NAIVE de toutes les cles periodiques (26^p, p 1..4) pour les 4 types, 2 tableaux, 21 textes (K4 + 20 melanges, jeu de base),
//   flux t_i = d*floor(i/q) (d = 0 : « masque + cle periodique libre » sans flux ; d > 0 : cle progressive), signes s = +1 et -1 ; puis masque = fonction injective partielle.
//   Compare a la coherence du solveur (cells24.js / lib21.js evalEdges) cellule par cellule. Ce fichier importe le solveur SEULEMENT pour la comparaison ; le test naif lui-meme est autonome.
// Usage : node naif24.js > naif24_out.txt
const fs = require('fs'), path = require('path');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8')); const pairs = J.pairs;
const texts = fs.readFileSync(path.join(__dirname, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split('\t')[1]);
const m26 = (x) => ((x % 26) + 26) % 26;
function naive(text, kind, A, s, p, q, d) { // vrai si il existe une cle de periode p telle que le masque soit une fonction injective
  const T = TAB[A], n = pairs.length; const key = new Array(p).fill(0);
  const pre = pairs.map((e) => { const i = e.pos, t = s * d * Math.floor(i / q), AP = T.indexOf(e.p), AC = T.indexOf(text[i]); return { r: i % p, P: e.p.charCodeAt(0) - 65, Cc: text.charCodeAt(i) - 65, AP, AC, t }; });
  const total = Math.pow(26, p);
  for (let kk = 0; kk < total; kk++) { let x = kk; for (let r = 0; r < p; r++) { key[r] = x % 26; x = Math.floor(x / 26); }
    const f = new Array(26).fill(-1), g = new Array(26).fill(-1); let ok = true; // f : noeud -> valeur ; g : valeur -> noeud
    for (let e = 0; e < n && ok; e++) { const o = pre[e], k = key[o.r]; let nd, val;
      if (kind === 0) { nd = o.P; val = m26(o.AC - o.t - k); }            // mu(P) = A(C) - s t - k : masque cote clair (type a)
      else if (kind === 1) { nd = m26(o.AC - o.t); val = m26(o.AP + k); }  // mu(X) = A(P) + k , X = A(C) - s t (type b)
      else if (kind === 2) { nd = o.Cc; val = m26(o.AP + o.t + k); }       // mu(C) = A(P) + s t + k (type c)
      else { nd = m26(o.AP + o.t); val = m26(o.AC - k); }                 // mu(A(P)+s t) = A(C) - k (type d)
      if (f[nd] === -1 && g[val] === -1) { f[nd] = val; g[val] = nd; } else if (f[nd] !== val || g[val] !== nd) ok = false; }
    if (ok) return true; }
  return false;
}
// solveur
const X = require('./lib21.js'), C = require('./cells24.js');
const PM = 4, NT = 21; const ctx = C.mkCtx(0, PM), td = C.prep(ctx, texts); const res = new Int8Array(4 * PM * 4 * NT);
const streams = [[0, 1], [0, 7], [1, 1], [2, 5], [3, 7], [4, 25], [4, 13], [1, 25], [3, 3], [2, 12]]; // [q (0 = flux nul ; sinon q), d] ; q = 0 : d = 0 ; q = p demande par 'perP' : voir plus bas
let n = 0, bad = 0, cohN = 0;
function flux(q, d) { const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = d === 0 ? 0 : (d * Math.floor(i / q)) % 26; return [v, v]; }
const t0 = Date.now();
const cases = [[1, 0], [1, 1], [2, 7], [3, 3], [4, 25], [2, 13], [1, 25], [4, 12], [2, 5]]; // (q, d) ; q = 1 .. 4 ; d = 0 flux nul ; la solveur est appele pour chaque p ; en plus q = p ("perP") pour d = 7, 25
for (const [q, d] of cases.concat([[-1, 7], [-1, 25]])) {
  for (let p = 1; p <= PM; p++) { const qq = q === -1 ? p : q; C.streamCells(ctx, td, flux(qq, d), res, p, p);
    for (let kind = 0; kind < 4; kind++) for (let A = 0; A < 2; A++) for (let si = 0; si < 2; si++) { if (d === 0 && si === 1) continue;
      for (let t = 0; t < NT; t++) { const sol = res[(((kind * PM + (p - 1)) * 4) + A * 2 + si) * NT + t] >= 0; if (sol) cohN++;
        if (p === 4 && t > 0 && kind > 0 && (t % 3 !== 0)) continue; // allegement : p = 4 (456 976 cles) seulement pour K4, M03, M06, ... (types b, c, d) ; types a complets
        const nv = naive(texts[t], kind, A, si === 0 ? 1 : -1, p, qq, d); n++; if (nv !== sol) { bad++; if (bad < 8) console.log('ECART q' + qq + ' d' + d + ' p' + p + ' type ' + kind + ' A' + A + ' si' + si + ' texte ' + t + ' naif ' + nv + ' solveur ' + sol); } } } }
}
console.log('R0 (ii) : ' + n + ' cellules comparees (naif vs solveur), dont ' + cohN + ' coherentes cote solveur (tous les p), ecarts ' + bad + ' -> ' + (bad === 0 ? 'IDENTIQUE' : 'ECART') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)');
