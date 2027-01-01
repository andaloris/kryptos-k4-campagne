// W23-B chiffreur6.js : TEMOINS PLANTES du lot H6 (Hill 2x2 affine + autocle par le CLAIR, decalage L, signe sg). Programme SEPARE du solveur h6.cs.
// Usage   : node chiffreur6.js   Entrees : ../W4-G/clairs.txt   Sorties : temoins6_h6a.txt, temoins6_h6b.txt (id TAB chiffre), temoins6_secrets.json (lu par verif6.js seulement)
// Modeles : x = indices du clair (alphabet pa) ; blocs de 2 lettres commencant en position phase + 2j (lettres hors blocs inchangees) ; Hill y = A x + b ; lettre = ac[y].
//   h6a (autocle APRES Hill) : C_i = ac[ h_i + sg*x_(i-L) ] (i >= L ; sinon ac[h_i]) ;  h6b (autocle AVANT Hill) : q_i = x_i + sg*x_(i-L) (i >= L), y = Hill(q), C = ac[y].
'use strict';
const fs = require('fs'), path = require('path'); const here = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ', AL = { std: STD, kry: KRY }; const N = 97;
const clairs = fs.readFileSync(path.join(here, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === N);
const mod = (x, m) => ((x % m) + m) % m;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randA(R) { for (;;) { const A = [[Math.floor(R() * 26), Math.floor(R() * 26)], [Math.floor(R() * 26), Math.floor(R() * 26)]]; const d = mod(A[0][0] * A[1][1] - A[0][1] * A[1][0], 26); if (d % 2 !== 0 && d % 13 !== 0) return A; } }
function hill(x, ph, A, b) { const y = x.slice(); for (let s = ph; s + 2 <= N; s += 2) for (let r = 0; r < 2; r++) y[s + r] = mod(b[r] + A[r][0] * x[s] + A[r][1] * x[s + 1], 26); return y; }
const TEM = [ // id, lot, clair, phase, pa, ac, L, sg, graine
  ['H6A1', 'h6a', 0, 1, 'std', 'kry', 3, 1, 401], ['H6A2', 'h6a', 1, 0, 'kry', 'std', 6, -1, 402], ['H6A3', 'h6a', 2, 0, 'kry', 'kry', 42, -1, 403],
  ['H6B1', 'h6b', 3, 1, 'std', 'std', 2, -1, 411], ['H6B2', 'h6b', 4, 0, 'kry', 'std', 6, 1, 412], ['H6B3', 'h6b', 0, 1, 'std', 'kry', 40, 1, 413]];
const out = { h6a: [], h6b: [] }, secs = [];
for (const [id, lot, ci, ph, pa, ac, L, sg, seed] of TEM) {
  const R = rng(seed); const A = randA(R), b = [Math.floor(R() * 26), Math.floor(R() * 26)]; const P = clairs[ci]; const x = Array.from(P, ch => AL[pa].indexOf(ch)); let y;
  if (lot === 'h6a') { const h = hill(x, ph, A, b); y = h.map((v, i) => i >= L ? mod(v + sg * x[i - L], 26) : v); }
  else { const q = x.map((v, i) => i >= L ? mod(v + sg * x[i - L], 26) : v); y = hill(q, ph, A, b); }
  out[lot].push(id + '\t' + y.map(v => AL[ac][v]).join('')); secs.push({ id, lot, ph, pa, ac, L, sg, clair: P, A, b });
}
for (const l of Object.keys(out)) fs.writeFileSync(path.join(here, 'temoins6_' + l + '.txt'), out[l].join('\n') + '\n');
fs.writeFileSync(path.join(here, 'temoins6_secrets.json'), JSON.stringify(secs, null, 1)); console.log(secs.length + ' temoins ecrits');
