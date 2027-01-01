'use strict';
// naif25a.js (W25-B) : verification INDEPENDANTE du lot P2a aux jeux decales : coherence de d_x = k1[x mod p1] + k2[x mod p2] + d*floor(x/q) par ELIMINATION DE GAUSS modulo 2 et modulo 13 (CRT), x = indice vrai,
//   comparee a la coherence donnee par scan25b.scan2a (graphe + cycles) pour un echantillon de systemes (tous les couples, q dans {1,5,13,27,48} hors p1 p2, d dans {1,7,13,25}, 4 flux f), textes 0..3 + temoins P2a du jeu.
//   Le test de Gauss est autonome ; le solveur n'est importe que pour la comparaison. Nombre de verifications : equations - rang (max des rangs mod 2 et mod 13) - 0 (les inconnues k1, k2 sont les seules).
// Usage : node naif25a.js <jeu> temoins25.json > naif25a_j<jeu>_out.txt
const fs = require('fs'), path = require('path');
const S = require('./scan25b.js'), X = S.X;
const JEU = +process.argv[2], DELTA = JEU === 25 ? -1 : JEU === 26 ? 1 : 0, set = X.J.sets[JEU];
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8')), pairs = J.pairs;
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const texts = fs.readFileSync(path.join(__dirname, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split('\t')[1]);
const W = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).filter((w) => w.lot === 'P2a' && w.jeu === JEU);
const xs = pairs.map((e) => (e.pos <= 33 ? e.pos : e.pos + DELTA));
const m = (x, p) => ((x % p) + p) % p;
function consistent(rows, rhs, ncol, p) { // Gauss mod p ; renvoie {ok, rank}
  const A = rows.map((r, i) => r.concat([rhs[i]]).map((x) => m(x, p))); let r = 0;
  const inv = (a) => { for (let z = 1; z < p; z++) if ((a * z) % p === 1) return z; return 0; };
  for (let c = 0; c < ncol && r < A.length; c++) { let pv = -1; for (let i = r; i < A.length; i++) if (A[i][c] !== 0) { pv = i; break; } if (pv < 0) continue; [A[r], A[pv]] = [A[pv], A[r]]; const iv = inv(A[r][c]);
    for (let i = 0; i < A.length; i++) if (i !== r && A[i][c] !== 0) { const f = (A[i][c] * iv) % p; for (let j = 0; j <= ncol; j++) A[i][j] = m(A[i][j] - f * A[r][j], p); } r++; }
  for (let i = r; i < A.length; i++) if (A[i][ncol] !== 0) return { ok: false, rank: r }; return { ok: true, rank: r };
}
function naive(text, p1, p2, q, d, f) {
  const T = TAB[f >> 1], sg = f % 2 === 0 ? -1 : 1, n = pairs.length, rows = [], rhs = [];
  for (let j = 0; j < n; j++) { const row = new Array(p1 + p2).fill(0); row[xs[j] % p1] = 1; row[p1 + (xs[j] % p2)] += 1; rows.push(row);
    rhs.push(T.indexOf(text[pairs[j].pos]) + sg * T.indexOf(pairs[j].p) - d * Math.floor(xs[j] / q)); } // d_j = A(C) + g A(P), g = -1 (c-p) ou +1 (c+p) comme scan2a
  const a = consistent(rows, rhs, p1 + p2, 2), b = consistent(rows, rhs, p1 + p2, 13);
  return { ok: a.ok && b.ok, checks: n - Math.max(a.rank, b.rank) };
}
// solveur : toutes les coherences (minRecord 1) pour les textes de l'echantillon
const sample = texts.slice(0, 4).concat(W.map((w) => w.text)); const nT = sample.length;
const got = new Map(); const cb = (t, rec) => { got.set(t + '|' + rec.p1 + '|' + rec.p2 + '|' + rec.q + '|' + rec.d + '|' + rec.f, rec.checks); };
S.scan2a(set, sample, { minRecord: 1, qMode: 'new' }, cb);
let n = 0, bad = 0, coh = 0; const t0 = Date.now();
for (const [p1, p2] of S.COUPLES) for (const q of [1, 5, 13, 27, 48]) { if (q === p1 || q === p2) continue; for (const d of [1, 7, 13, 25]) for (let f = 0; f < 4; f++) for (let t = 0; t < nT; t++) {
  const r = naive(sample[t], p1, p2, q, d, f), key = t + '|' + p1 + '|' + p2 + '|' + q + '|' + d + '|' + f, s = got.get(key); n++;
  const sol = s !== undefined; if (sol) coh++;
  if (r.checks >= 1 && r.ok !== sol) { bad++; if (bad < 8) console.log('ECART ' + key + ' naif ' + r.ok + ' solveur ' + sol); }
  if (r.ok && sol && r.checks !== s) { bad++; if (bad < 8) console.log('ECART verifs ' + key + ' naif ' + r.checks + ' solveur ' + s); } } }
console.log('jeu ' + JEU + ' : ' + n + ' systemes P2a compares (Gauss mod 2 et 13 vs graphe+cycles), textes K4,M01-M03 + ' + W.length + ' temoins, dont ' + coh + ' coherents (>= 1 verification) cote solveur ; ecarts ' + bad + ' -> ' + (bad === 0 ? 'IDENTIQUE' : 'ECART') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)');
