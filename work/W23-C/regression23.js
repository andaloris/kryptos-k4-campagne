// W23-C regression23.js : REGRESSION R0. Avec d = 0 (ou sans flux t), le solveur de W23-C (lib23.js) doit redonner E57 et E53 :
//  (a) C1 d=0 == W17-A/res/k4_A1_comptes.tsv (25 jeux, 21 textes, tous niveaux) ; (b) C2 d=0 == k4_A2_comptes.tsv ; (c) C0 (pas seul, q = p1 ou p2, d 1..25) == k4_A3_comptes.tsv ;
//  (d) C5 d=0 == k4_A4_comptes.tsv (jeu de base) ; (e) C3 un pas nul == lib17.scanLot('A3') restreint aux couples p1 < p2 (jeu de base et jeux 1-3) ;
//  (f) C4 d=0 == lib15.runCell (balayage naif de E53/W15-V) cellule par cellule, jeu de base, cellules a >= 2 verifications.
// Usage : node regression23.js [a b c d e f]   Sortie : regression23_out.txt
'use strict';
const fs = require('fs'), path = require('path');
const Z = require('./lib23.js'), X = Z.X, L = X.L;
const all = X.loadTextes(), texts = all.map(o => o.t); if (texts[0] !== X.J.K4 || texts.length !== 21) throw new Error('textes');
const which = process.argv.slice(2).length ? process.argv.slice(2) : ['a', 'b', 'c', 'd', 'e', 'f'];
const out = ['W23-C regression R0 (' + new Date().toISOString() + ')'];
function ref(file) { const m = new Map(); fs.readFileSync(path.join(__dirname, '..', 'W17-A', 'res', file), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).forEach(l => { const [, j, t, k, n] = l.split('\t'); m.set(j + '|' + t + '|' + k, +n); }); return m; }
function cmp(lot, label, refm, sets, scan) {
  let diff = 0, nCmp = 0, tot = 0; const t0 = Date.now();
  for (const sid of sets) {
    const res = scan(X.J.sets[sid]);
    for (let t = 0; t < 21; t++) for (let k = 1; k <= 29; k++) { const a = res.tally[t][k], b = refm.get(sid + '|' + t + '|' + k) || 0; nCmp++; tot += a; if (a !== b) { diff++; if (diff <= 5) out.push('   ECART ' + label + ' jeu ' + sid + ' texte ' + t + ' k=' + k + ' : W23-C ' + a + ' vs E57 ' + b); } }
  }
  out.push(label + ' : ' + sets.length + ' jeu(x), ' + nCmp + ' comptes compares, ' + tot + ' systemes coherents au total, ecarts ' + diff + ' -> ' + (diff === 0 ? 'IDENTIQUE' : 'ECART') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)');
  return diff === 0;
}
const sets25 = []; for (let s = 0; s <= 24; s++) sets25.push(s);
let ok = true;
if (which.includes('a')) ok = cmp('C1', '(a) C1 d=0 vs E57 A1', ref('k4_A1_comptes.tsv'), sets25, set => Z.scanLot23('C1', set, texts, { dList: [0] })) && ok;
if (which.includes('b')) ok = cmp('C2', '(b) C2 d=0 vs E57 A2', ref('k4_A2_comptes.tsv'), sets25, set => Z.scanLot23('C2', set, texts, { dList: [0] })) && ok;
if (which.includes('c')) ok = cmp('C0', '(c) C0 (sans flux t, d 1..25) vs E57 A3', ref('k4_A3_comptes.tsv'), sets25, set => Z.scanLot23('C0', set, texts, {})) && ok;
if (which.includes('d')) ok = cmp('C5', '(d) C5 d=0 vs E57 A4 (jeu de base)', ref('k4_A4_comptes.tsv'), [0], set => Z.scanLot23('C5', set, texts, { dList: [0] })) && ok;
if (which.includes('e')) {
  const cp = Z.COUPLES.filter(([a, b]) => a < b); let diff = 0, tot = 0;
  for (const sid of [0, 1, 2, 3]) { const set = X.J.sets[sid];
    const a = Z.scanLot23('C3', set, texts, { pairs: 'reg' }), b = X.scanLot('A3', set, texts, { couples: cp });
    for (let t = 0; t < 21; t++) for (let k = 1; k <= 29; k++) { tot += a.tally[t][k]; if (a.tally[t][k] !== (b.tally[t][k] || 0)) { diff++; if (diff <= 5) out.push('   ECART (e) jeu ' + sid + ' t' + t + ' k' + k + ' : ' + a.tally[t][k] + ' vs ' + b.tally[t][k]); } } }
  out.push('(e) C3 un pas nul vs lib17 A3 (couples p1<p2, jeux 0-3) : ' + tot + ' coherents, ecarts ' + diff + ' -> ' + (diff === 0 ? 'IDENTIQUE' : 'ECART')); ok = ok && diff === 0;
}
if (which.includes('f')) {
  const set0 = X.J.sets[0], cr = X.cribs(set0), t0 = Date.now(); let diff = 0, nCells = 0, tot = 0;
  const res = Z.scanLot23('C4', set0, texts, { dList: [0], minChecks: 2 });
  const W = L.loadWindows();
  for (const [p1, p2] of Z.COUPLES) {
    const P = L.prep(cr, p1, p2); if (P.checks < 2) continue; nCells++;
    const nv = L.runCell(P, texts, W, 0), mine = res.cells.get(p1 + ',' + p2);
    for (let t = 0; t < 21; t++) { tot += nv.counts[t]; if (nv.counts[t] !== mine.cnt[t]) { diff++; if (diff <= 5) out.push('   ECART (f) (' + p1 + ',' + p2 + ') t' + t + ' : W23-C ' + mine.cnt[t] + ' vs balayage naif ' + nv.counts[t]); } }
  }
  out.push('(f) C4 d=0 vs lib15.runCell (balayage naif E53), jeu de base : ' + nCells + ' cellules >= 2 verifications, ' + tot + ' coherents, ecarts ' + diff + ' -> ' + (diff === 0 ? 'IDENTIQUE' : 'ECART') + ' (' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)'); ok = ok && diff === 0;
}
out.push(ok ? 'REGRESSION R0 : IDENTIQUE a E57 / E53 pour tous les controles lances.' : 'REGRESSION R0 : ECART, voir plus haut.');
fs.writeFileSync(path.join(__dirname, 'regression23_out' + (process.argv.length > 2 ? '_' + which.join('') : '') + '.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
