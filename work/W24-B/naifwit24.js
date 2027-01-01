'use strict';
// naifwit24.js (W24-B) : controle POSITIF de la regression R0 (ii) : sur les temoins de enc24.js de periode <= 4 (dont les 3 temoins a flux nul d = 0), compare l'enumeration naive de toutes les cles
//   (meme fonction que naif24.js, recopiee) au solveur (cells24.js), pour les 16 cellules (type, tableau, signe) de la periode vraie et de TOUTES les periodes <= 4, avec le flux vrai (q, d).
// Usage : node naifwit24.js > naifwit24_out.txt
const fs = require('fs'), path = require('path');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8')); const pairs = J.pairs; const m26 = (x) => ((x % 26) + 26) % 26;
function naive(text, kind, A, s, p, q, d) {
  const T = TAB[A], n = pairs.length; const key = new Array(p).fill(0);
  const pre = pairs.map((e) => { const i = e.pos, t = s * d * Math.floor(i / q), AP = T.indexOf(e.p), AC = T.indexOf(text[i]); return { r: i % p, P: e.p.charCodeAt(0) - 65, Cc: text.charCodeAt(i) - 65, AP, AC, t }; });
  const total = Math.pow(26, p);
  for (let kk = 0; kk < total; kk++) { let x = kk; for (let r = 0; r < p; r++) { key[r] = x % 26; x = Math.floor(x / 26); }
    const f = new Array(26).fill(-1), g = new Array(26).fill(-1); let ok = true;
    for (let e = 0; e < n && ok; e++) { const o = pre[e], k = key[o.r]; let nd, val;
      if (kind === 0) { nd = o.P; val = m26(o.AC - o.t - k); } else if (kind === 1) { nd = m26(o.AC - o.t); val = m26(o.AP + k); }
      else if (kind === 2) { nd = o.Cc; val = m26(o.AP + o.t + k); } else { nd = m26(o.AP + o.t); val = m26(o.AC - k); }
      if (f[nd] === -1 && g[val] === -1) { f[nd] = val; g[val] = nd; } else if (f[nd] !== val || g[val] !== nd) ok = false; }
    if (ok) return true; }
  return false;
}
const C = require('./cells24.js'); const PM = 4; const ctx = C.mkCtx(0, PM); const W = JSON.parse(fs.readFileSync('temoins24.json', 'utf8')).filter((w) => w.p <= 4);
let n = 0, bad = 0, coh = 0;
for (const w of W) { const td = C.prep(ctx, [w.text]), res = new Int8Array(4 * PM * 4 * 1); const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = (w.d * Math.floor(i / w.q)) % 26;
  let trueOk = false;
  for (let p = 1; p <= 4; p++) { res.fill(0); C.streamCells(ctx, td, [v, v], res, p, p);
    for (let kind = 0; kind < 4; kind++) for (let A = 0; A < 2; A++) for (let si = 0; si < 2; si++) { if (w.d === 0 && si === 1) continue; const sol = res[(((kind * PM + (p - 1)) * 4) + A * 2 + si)] >= 0; if (sol) coh++;
      if (p === 4 && !(kind === 'abcd'.indexOf(w.kind) && A === w.A && si === w.si) && w.p !== 4) continue; // p = 4 : cellule vraie seulement (456 976 cles) sauf temoins de periode 4
      const nv = naive(w.text, kind, A, si === 0 ? 1 : -1, p, w.q, w.d); n++; if (nv !== sol) { bad++; console.log('ECART ' + w.id + ' p' + p + ' type ' + kind + ' A' + A + ' si' + si + ' naif ' + nv + ' solveur ' + sol); }
      if (p === w.p && kind === 'abcd'.indexOf(w.kind) && A === w.A && si === w.si) trueOk = nv && sol; } }
  console.log(w.id + ' : cellule vraie coherente (naif ET solveur) ' + trueOk); }
console.log('R0 (ii) controle positif : ' + W.length + ' temoins, ' + n + ' cellules comparees, ' + coh + ' coherentes cote solveur, ecarts ' + bad + ' -> ' + (bad === 0 ? 'IDENTIQUE' : 'ECART'));
