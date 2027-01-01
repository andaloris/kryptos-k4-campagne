// W15-V noyau_test.js : verifie le noyau de lib15.js (coherence par cycles) contre une enumeration naive.
// Hypothese : voir lib15.js. Cas : petites periodes, positions aleatoires, seconds membres aleatoires ou plantes (avec ou sans erreur),
//   avec R aleatoire (s = +1 et -1) et sans R.
// Naif A : enumeration complete de (k1, k2) pour (2,3) [26^5 combinaisons]. Naif B : enumeration de k1 (26^p1), k2 deduit noeud par noeud
//   pour (3,3) (2,4) (3,4) (4,5) (2,7).
// Usage : node noyau_test.js   Sortie : noyau_test_out.txt
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib15.js');
let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ri = n => Math.floor(rnd() * n);
function naifA(p1, p2, eqs) { // eqs : [{a,b,v}] a = idx%p1, b = idx%p2 ; existe k1,k2 ?
  const k1 = new Int32Array(p1), k2 = new Int32Array(p2), tot = Math.pow(26, p1 + p2);
  for (let m = 0; m < tot; m++) {
    let x = m; for (let i = 0; i < p1; i++) { k1[i] = x % 26; x = (x - k1[i]) / 26; } for (let i = 0; i < p2; i++) { k2[i] = x % 26; x = (x - k2[i]) / 26; }
    let ok = true; for (const e of eqs) if ((k1[e.a] + k2[e.b]) % 26 !== e.v) { ok = false; break; }
    if (ok) return true;
  }
  return false;
}
function naifB(p1, p2, eqs) {
  const k1 = new Int32Array(p1), tot = Math.pow(26, p1);
  for (let m = 0; m < tot; m++) {
    let x = m; for (let i = 0; i < p1; i++) { k1[i] = x % 26; x = (x - k1[i]) / 26; }
    const need = new Array(p2).fill(-1); let ok = true;
    for (const e of eqs) { const v = ((e.v - k1[e.a]) % 26 + 26) % 26; if (need[e.b] < 0) need[e.b] = v; else if (need[e.b] !== v) { ok = false; break; } }
    if (ok) return true;
  }
  return false;
}
const A = L.STD;
const lignes = []; let nTests = 0, nBad = 0, nCons = 0;
const cas = [[2, 3, 'A', 40], [3, 3, 'B', 150], [2, 4, 'B', 150], [3, 4, 'B', 150], [4, 5, 'B', 60], [2, 7, 'B', 60]];
for (const [p1, p2, mode, reps] of cas) {
  let bad = 0, cons = 0;
  for (let r = 0; r < reps; r++) {
    const n = 5 + ri(6), set = new Set(); while (set.size < n) set.add(ri(97));
    const idxs = [...set];
    // plante : cles aleatoires, bruit sur 0 ou 1 equation (une fois sur deux)
    const k1 = Array.from({ length: p1 }, () => ri(26)), k2 = Array.from({ length: p2 }, () => ri(26));
    const planted = rnd() < 0.5, noisy = planted && rnd() < 0.5;
    const R0 = Int8Array.from({ length: 97 }, () => ri(26)), s = rnd() < 0.5 ? 1 : -1, useR = rnd() < 0.7;
    const bj = idxs.map((ix, j) => {
      let v = (k1[ix % p1] + k2[ix % p2]) % 26 + (useR ? s * R0[ix] : 0);
      if (!planted) v = ri(26);
      if (noisy && j === 0) v += 1 + ri(25);
      return ((v % 26) + 26) % 26;
    });
    // texte tel que D = bj (flux 0 : d = c - p, p = 'A')
    const ct = new Array(97).fill('A'); idxs.forEach((ix, j) => ct[ix] = A[bj[j]]);
    const cr = idxs.map(ix => ({ idx: ix, p: 'A', pos: ix }));
    const P = L.prep(cr, p1, p2);
    const R1 = Int8Array.from(R0); // alphabet KRY pour a=1 : meme valeurs numeriques, sans importance ici
    const W = useR ? { nW: 1, RW: [R0, R1] } : null;
    const res = L.runCell(P, [ct.join('')], W, 5);
    // le solveur : variantes (f=0 : alphabet std C-P) -> on regarde le hit f=0 avec le bon s
    let sol = false; if (res.trivial) sol = true; // 0 verification : toujours coherent (cellule non testable, jamais lancee)
    if (useR) { for (const h of res.hits[0]) if (h[1] === 0 && h[2] === s) sol = true; }
    else sol = sol || res.hits[0].some(h => h[1] === 0);
    const bn = idxs.map((ix, j) => (((bj[j] - (useR ? s * R0[ix] : 0)) % 26) + 26) % 26);
    const eqs = idxs.map((ix, j) => ({ a: ix % p1, b: ix % p2, v: bn[j] }));
    const nv = mode === 'A' ? naifA(p1, p2, eqs) : naifB(p1, p2, eqs);
    nTests++; if (nv) { cons++; nCons++; }
    if (nv !== sol) { bad++; nBad++; }
  }
  lignes.push('couple (' + p1 + ',' + p2 + ') naif ' + mode + ' : ' + reps + ' cas, ' + cons + ' coherents, desaccords ' + bad);
}
lignes.push('TOTAL ' + nTests + ' cas, ' + nCons + ' coherents, desaccords ' + nBad + (nBad === 0 ? ' : NOYAU VALIDE' : ' : ECHEC'));
fs.writeFileSync(path.join(__dirname, 'noyau_test_out.txt'), lignes.join('\n') + '\n');
console.log(lignes.join('\n'));
