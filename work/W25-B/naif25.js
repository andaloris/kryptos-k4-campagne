'use strict';
// naif25.js (W25-B) : verification du noyau PARTIE 1 aux jeux decales (25 : delta -1 ; 26 : delta +1) : enumeration NAIVE de toutes les cles periodiques (26^p, p 1..3 ; p = 4 pour les temoins de periode <= 4),
//   4 types, 2 tableaux, signes +-1, flux t = d*floor(x/q) (d = 0 flux nul), x = indice VRAI = pos (pos <= 33), pos + delta (pos >= 63), rang de cle x mod p ; masque = fonction injective partielle.
//   Compare, cellule par cellule, a la coherence du solveur (cells24.js / lib21.js). Le test naif est AUTONOME (ne lit que jeux.json et textes_nul.txt) ; le solveur n'est importe que pour la comparaison.
// Usage : node naif25.js <jeu 25|26> [temoins25.json] > naif25_j<jeu>_out.txt
const fs = require('fs'), path = require('path');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8')); const pairs = J.pairs;
const JEU = +process.argv[2], DELTA = JEU === 25 ? -1 : JEU === 26 ? 1 : 0; if (J.sets[JEU].delta !== DELTA) throw new Error('jeu');
const texts = fs.readFileSync(path.join(__dirname, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split('\t')[1]);
const m26 = (x) => ((x % 26) + 26) % 26;
const xOf = (pos) => (pos <= 33 ? pos : pos + DELTA);
function naive(text, kind, A, s, p, q, d) {
  const T = TAB[A], n = pairs.length; const key = new Array(p).fill(0);
  const pre = pairs.map((e) => { const x = xOf(e.pos), t = s * d * Math.floor(x / q), AP = T.indexOf(e.p), AC = T.indexOf(text[e.pos]); return { r: x % p, P: e.p.charCodeAt(0) - 65, Cc: text.charCodeAt(e.pos) - 65, AP, AC, t }; });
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
const C = require('./cells24.js'); const PM = 4, NT = 21;
const ctx = C.mkCtx(JEU, PM), td = C.prep(ctx, texts), res = new Int8Array(4 * PM * 4 * NT);
const flux = (q, d) => { const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = d === 0 ? 0 : (d * Math.floor(i / q)) % 26; return [v, v]; };
let n = 0, bad = 0, cohN = 0; const t0 = Date.now();
const cases = [[1, 0], [1, 1], [2, 7], [3, 3], [4, 25], [2, 13], [1, 25], [4, 12], [2, 5]];
for (const [q, d] of cases.concat([[-1, 7], [-1, 25]])) {
  for (let p = 1; p <= 3; p++) { const qq = q === -1 ? p : q; C.streamCells(ctx, td, flux(qq, d), res, p, p);
    for (let kind = 0; kind < 4; kind++) for (let A = 0; A < 2; A++) for (let si = 0; si < 2; si++) { if (d === 0 && si === 1) continue;
      for (let t = 0; t < NT; t++) { const sol = res[(((kind * PM + (p - 1)) * 4) + A * 2 + si) * NT + t] >= 0; if (sol) cohN++;
        const nv = naive(texts[t], kind, A, si === 0 ? 1 : -1, p, qq, d); n++; if (nv !== sol) { bad++; if (bad < 8) console.log('ECART q' + qq + ' d' + d + ' p' + p + ' type ' + kind + ' A' + A + ' si' + si + ' texte ' + t + ' naif ' + nv + ' solveur ' + sol); } } } }
}
console.log('jeu ' + JEU + ' : ' + n + ' cellules comparees (naif vs solveur, K4 + 20 melanges, p 1..3), dont ' + cohN + ' coherentes cote solveur, ecarts ' + bad + ' -> ' + (bad === 0 ? 'IDENTIQUE' : 'ECART') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)');
// controle positif : temoins de periode <= 4 du jeu
if (process.argv[3]) {
  const W = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).filter((w) => (w.lot === 'P1a' || w.lot === 'P1b') && w.jeu === JEU && w.p <= 4); let n2 = 0, bad2 = 0, coh2 = 0;
  for (const w of W) { const tdw = C.prep(ctx, [w.text]), rs = new Int8Array(4 * PM * 4 * 1); const v = flux(w.q, w.d); let trueOk = false;
    for (let p = 1; p <= 4; p++) { rs.fill(0); C.streamCells(ctx, tdw, v, rs, p, p);
      for (let kind = 0; kind < 4; kind++) for (let A = 0; A < 2; A++) for (let si = 0; si < 2; si++) { const sol = rs[(((kind * PM + (p - 1)) * 4) + A * 2 + si)] >= 0; if (sol) coh2++;
        if (p === 4 && !(kind === 'abcd'.indexOf(w.kind) && A === w.A && si === w.si) && w.p !== 4) continue;
        const nv = naive(w.text, kind, A, si === 0 ? 1 : -1, p, w.q, w.d); n2++; if (nv !== sol) { bad2++; console.log('ECART ' + w.id + ' p' + p + ' type ' + kind + ' A' + A + ' si' + si + ' naif ' + nv + ' solveur ' + sol); }
        if (p === w.p && kind === 'abcd'.indexOf(w.kind) && A === w.A && si === w.si) trueOk = nv && sol; } }
    console.log(w.id + ' : cellule vraie coherente (naif ET solveur) ' + trueOk); }
  console.log('controle positif jeu ' + JEU + ' : ' + W.length + ' temoins, ' + n2 + ' cellules comparees, ' + coh2 + ' coherentes cote solveur, ecarts ' + bad2 + ' -> ' + (bad2 === 0 ? 'IDENTIQUE' : 'ECART'));
}
