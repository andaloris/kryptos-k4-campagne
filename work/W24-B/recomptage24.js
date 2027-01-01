'use strict';
// recomptage24.js (W24-B) : CONTROLE de lot24.js (tranches, flux dependant de p, fusion) : recompte DIRECTEMENT, par cells24.js sans tranches ni fusion, le nombre de cellules coherentes par texte
//   pour les lots P1a (flux d*floor(i/p), 25 d par p) et P1b (650 flux d*floor(i/q)), jeux 0 et 7 (une lettre retiree), p 1..12, et compare a res/P1a_j<jeu>_textes.tsv, res/P1b_j<jeu>_textes.tsv (colonne cellules_coherentes).
// Usage : node recomptage24.js > recomptage24_out.txt
const fs = require('fs'), path = require('path');
const X = require('./lib21.js'), C = require('./cells24.js');
const T = X.loadTextsFile('../W13-K/textes_nul.txt'); const PM = 12, NT = 21; let bad = 0;
const pgFlux = (q, d) => { const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = (d * Math.floor(i / q)) % 26; return [v, v]; };
for (const jeu of [0, 7]) {
  const ctx = C.mkCtx(jeu, PM), td = C.prep(ctx, T.txt), res = new Int8Array(4 * PM * 4 * NT), cntA = new Array(NT).fill(0), cntB = new Array(NT).fill(0);
  const count = (arr) => { for (let i = 0; i < res.length; i++) if (res[i] >= 0) arr[i % NT]++; };
  for (let d = 1; d <= 25; d++) for (let p = 1; p <= PM; p++) { res.fill(-1); C.streamCells(ctx, td, pgFlux(p, d), res, p, p); for (let kd = 0; kd < 4; kd++) for (let q = 0; q < 4; q++) for (let t = 0; t < NT; t++) if (res[(((kd * PM + (p - 1)) * 4) + q) * NT + t] >= 0) cntA[t]++; }
  for (let q = 1; q <= 26; q++) for (let d = 1; d <= 25; d++) { res.fill(-1); C.streamCells(ctx, td, pgFlux(q, d), res, 1, PM); count(cntB); }
  for (const [nm, cnt] of [['P1a', cntA], ['P1b', cntB]]) { const f = fs.readFileSync('res/' + nm + '_j' + jeu + '_textes.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => +l.split('\t')[1]);
    const ok = f.every((v, i) => v === cnt[i]); if (!ok) bad++; console.log('jeu ' + jeu + ' ' + nm + ' : cellules coherentes par texte (recomptage direct) K4 ' + cnt[0] + ', melanges ' + cnt.slice(1).join(',') + ' -> ' + (ok ? 'IDENTIQUE aux fichiers de la passe' : 'ECART')); }
}
console.log('recomptage24 : ' + (bad === 0 ? 'tout identique' : bad + ' ecarts'));
