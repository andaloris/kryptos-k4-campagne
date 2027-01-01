'use strict';
// regcmp25c.js (W25-B, derive de regcmp24c.js : scan25b.js, indices vrais) : VERIFICATION CROISEE de la partie 2b : le test direct de scan24b.scan2b (rangs de cle) est compare, systeme par systeme (comptes par texte et par niveau), au test par cycles
//   de lib15.prep(cr, p, 1) (deuxieme cle de periode 1 = constante absorbee) + lib23.cycleSums, sur des jeux (defaut 0 1 5 12 24) et les 21 textes. p 1..20, 325 couples (q1,q2), d1 d2 1..25, f 0..3.
// Usage : node regcmp24c.js [jeux...] > regcmp24c_out.txt
const S = require('./scan25b.js'), Z = S.Z, X = S.X, L = S.L, m26 = S.m26;
const JEUW = +(process.env.JEUW || 0);
const all = X.loadTextes().map((o) => o.t); if (process.env.WIT) { const W = require('./temoins25.json').filter((w) => w.lot === 'P2b' && w.jeu === JEUW); W.forEach((w, i) => { all[i + 1] = w.text; }); console.log('textes 1..' + W.length + ' remplaces par des temoins P2b (jeu 0)'); } const jeux = process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [0, 1, 5, 12, 24]; let bad = 0, tot = 0;
for (const sid of jeux) {
  const set = X.J.sets[sid], cr = X.cribs(set), n = cr.length, allJs = cr.map((e, j) => j), pos = cr.map((e) => e.idx);
  const t0 = Date.now(); const r1 = S.scan2b(set, all, {}), t1 = Date.now();
  const tally = all.map(() => new Float64Array(40)), DF = all.map((ct) => [0, 1, 2, 3].map((f) => L.Dvec(ct, cr, f)));
  for (let p = 1; p <= 20; p++) { const P = X.getPrep(sid, cr, allJs, p, 1), C = P.checks; if (C < 1) continue;
    for (let q1 = 1; q1 <= 26; q1++) for (let q2 = q1 + 1; q2 <= 26; q2++) { const Z1 = Z.cycleSums(P, pos.map((x) => Math.floor(x / q1))), Z2 = Z.cycleSums(P, pos.map((x) => Math.floor(x / q2)));
      for (let t = 0; t < 21; t++) for (let f = 0; f < 4; f++) { const Xc = Z.cycleSums(P, DF[t][f]);
        for (let d1 = 1; d1 <= 25; d1++) for (let d2 = 1; d2 <= 25; d2++) { let ok = true; for (let c = 0; c < C; c++) if ((Xc[c] - d1 * Z1[c] - d2 * Z2[c]) % 26 !== 0) { ok = false; break; } if (ok) tally[t][C]++; } } } }
  let b = 0, s = 0; for (let t = 0; t < 21; t++) for (let k = 0; k < 40; k++) { s += r1.tally[t][k]; if (r1.tally[t][k] !== tally[t][k]) { b++; if (b < 4) console.log('ECART jeu ' + sid + ' texte ' + t + ' k=' + k + ' : scan2b ' + r1.tally[t][k] + ' vs prep(p,1) ' + tally[t][k]); } }
  bad += b; tot += s; console.log('jeu ' + sid + ' : ' + s + ' systemes coherents (21 textes, tous niveaux), ecarts ' + b + ' (scan2b : ' + ((t1 - t0) / 1000).toFixed(1) + ' s)');
}
console.log('R0 partie 2b (verification croisee scan2b vs prep(p,1)) : jeux ' + jeux.join(',') + ' ; ' + tot + ' systemes coherents compares ; ecarts ' + bad + ' -> ' + (bad === 0 ? 'IDENTIQUE' : 'ECART'));
