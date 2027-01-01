'use strict';
// c4_struct.js (W17-C) : lot C4, DECOMPTE STRUCTUREL des verifications v = n - rang Z13 pour les trois ordres non faits par E50.
// N'utilise que l'IDENTITE (indice dans le tableau) des lettres chiffrees aux positions connues i et i-L et l'indice p ; aucune lettre
//   claire n'est comparee (aucun test de coherence). Jeu de base (24 positions connues, equations pour i >= L seulement).
//   O1 (V,AC,M) = O2 (AC,V,M, test necessaire avec k' libre) : lignes  +e[C_i] - s e[C_{i-L}] - e_cle[i mod p], p 1-12, L 1-96, s=+-1
//     (independant du tableau : le rang ne depend que des identites de lettres).
//   O3 (AC,M,V) : a_j = A(C_j) - k[j mod p] (k[0]=0, 26^(p-1) cles, p 1-3, deux tableaux) ; lignes +e[a_i] - s e[a_{i-L}].
// Usage : node c4_struct.js     Sorties : res/c4_struct.txt (resume), res/c4_struct_max.tsv (meilleures cellules).
const fs = require('fs'), path = require('path'); const X = require('./lib14.js');
const texts = X.loadTexts(); const S = X.SETS[0];
const INV13 = [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12];
const NC = 40, A = []; for (let r = 0; r < 32; r++) A.push(new Int32Array(NC));
function rank(n, nc) {
  let rk = 0;
  for (let c = 0; c < nc && rk < n; c++) {
    let piv = -1; for (let r = rk; r < n; r++) if (A[r][c]) { piv = r; break; }
    if (piv < 0) continue; const t = A[piv]; A[piv] = A[rk]; A[rk] = t; const inv = INV13[A[rk][c]];
    for (let r = rk + 1; r < n; r++) { const f = (A[r][c] * inv) % 13; if (f) for (let cc = c; cc < nc; cc++) A[r][cc] = ((A[r][cc] - f * A[rk][cc]) % 13 + 13) % 13; }
    rk++;
  } return rk;
}
function mod13(x) { return ((x % 13) + 13) % 13; }
const res = { O1: [], O3: [] }; let log = 'c4_struct ' + new Date().toString() + '\n';
const best = []; // meilleures cellules K4
const stats = (name, vals) => { let mx = -1; for (const v of vals) if (v > mx) mx = v; return { max: mx, g1: vals.filter((v) => v >= 1).length, g3: vals.filter((v) => v >= 3).length, g6: vals.filter((v) => v >= 6).length, n: vals.length }; };
for (let t = 0; t < texts.length; t++) {
  const C = X.idxText(texts[t], 0); const Ck = X.idxText(texts[t], 1);
  // O1
  const v1 = []; let b1 = { v: -1 };
  for (let p = 1; p <= 12; p++) for (let L = 1; L <= 96; L++) for (const s of [1, -1]) {
    let n = 0; const used = new Set();
    for (let e = 0; e < S.n; e++) { const i = S.pos[e]; if (i < L) continue; const row = A[n]; row.fill(0, 0, 26 + p); const j = texts[t].charCodeAt(i - L) - 65; // lettre chiffree en i-L
      const ci = texts[t].charCodeAt(i) - 65; row[ci] = 1; row[j] = mod13(row[j] - s); row[26 + ((i + S.dl[e]) % p)] = mod13(row[26 + ((i + S.dl[e]) % p)] - 1); n++; }
    const v = n - rank(n, 26 + p); v1.push(v); if (v > b1.v) b1 = { v, p, L, s, n };
  }
  res.O1.push(stats('O1', v1)); if (t === 0) best.push('O1 K4 meilleure cellule ' + JSON.stringify(b1) + ' ; cellules v>=6 : ' + v1.filter((v) => v >= 6).length);
  // O3 : p 1-3 deux tableaux
  const v3 = []; let b3 = { v: -1 };
  for (let AA = 0; AA < 2; AA++) { const CI = AA ? Ck : C;
    for (let p = 1; p <= 3; p++) { const nk = Math.pow(26, p - 1);
      for (let kc = 0; kc < nk; kc++) { const k = [0]; let q = kc; for (let r = 1; r < p; r++) { k.push(q % 26); q = (q / 26) | 0; }
        for (let L = 1; L <= 96; L++) for (const s of [1, -1]) {
          let n = 0;
          for (let e = 0; e < S.n; e++) { const i = S.pos[e]; if (i < L) continue; const ai = ((CI[i] - k[(i + S.dl[e]) % p]) % 26 + 26) % 26, aj = ((CI[i - L] - k[(i - L + S.dl[e]) % p]) % 26 + 26) % 26;
            const row = A[n]; row.fill(0, 0, 26); row[ai] = 1; row[aj] = mod13(row[aj] - s); n++; }
          const v = n - rank(n, 26); v3.push(v); if (v > b3.v) b3 = { v, p, L, s, A: AA, k: k.join(','), n }; } } } }
  res.O3.push(stats('O3', v3)); if (t === 0) best.push('O3 K4 meilleure cellule ' + JSON.stringify(b3) + ' ; cellules v>=6 : ' + v3.filter((v) => v >= 6).length);
  fs.writeFileSync(path.join(__dirname, 'avancement_c4struct.txt'), (t + 1) + ' ' + texts.length + ' decompte C4 textes\n');
}
for (const o of ['O1', 'O3']) {
  const k = res[o][0], sh = res[o].slice(1);
  log += o + ' K4 : cellules ' + k.n + ', v max ' + k.max + ', v>=1 ' + k.g1 + ', v>=3 ' + k.g3 + ', v>=6 ' + k.g6 + '\n  melanges : v max ' + Math.min(...sh.map((x) => x.max)) + '-' + Math.max(...sh.map((x) => x.max)) + ', v>=3 ' + Math.min(...sh.map((x) => x.g3)) + '-' + Math.max(...sh.map((x) => x.g3)) + ', v>=6 ' + Math.min(...sh.map((x) => x.g6)) + '-' + Math.max(...sh.map((x) => x.g6)) + '\n';
}
log += best.join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'c4_struct.txt'), log); console.log(log);
