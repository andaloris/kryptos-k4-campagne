'use strict';
// lot2_merge.js (W14-M) : fusionne res/lot2_slice_*.json -> res/lot2_resume.tsv (par type et periode), lot2_hist.tsv,
//   lot2_k4_checks3.tsv (cellules K4 coherentes avec >= 3 verifications), lot2_alertes.txt (avec masque et cle imposes).
// Lancer : node lot2_merge.js
const fs = require('fs'), path = require('path'); const X = require('./lib14.js'), C2 = require('./cells2.js');
const RES = path.join(__dirname, 'res'), NT = 21, NG = 28, NSL = 20;
const wins = X.loadWindows(), texts = X.loadTexts();
const T = Array.from({ length: NG }, () => ({ cells: 0, test: 0, dead: 0, k4c: 0, k4ct: 0, k4c6: 0, al: 0, cnt: new Array(NT).fill(0), cntT: new Array(NT).fill(0), hist: Array.from({ length: 9 }, () => [0, 0]) }));
let al = [], k4l = [];
for (let k = 0; k < NSL; k++) {
  const j = JSON.parse(fs.readFileSync(path.join(RES, 'lot2_slice_' + k + '.json'), 'utf8'));
  for (let g = 0; g < NG; g++) { const s = j.G[g], t = T[g]; for (const f of ['cells', 'test', 'dead', 'k4c', 'k4ct', 'k4c6', 'al']) t[f] += s[f]; for (let i = 0; i < NT; i++) { t.cnt[i] += s.cnt[i]; t.cntT[i] += s.cntT[i]; } for (let b = 0; b < 9; b++) { t.hist[b][0] += s.hist[b][0]; t.hist[b][1] += s.hist[b][1]; } }
  al = al.concat(j.al); k4l = k4l.concat(j.k4l);
}
const KN = ['a clair (M,V,RK)', 'b milieu (V,M,RK)', 'c dernier (V,RK,M)', 'd RK,M,V'];
let s = 'type\tp\tcellules\ttestables\tmortes\tK4_coherentes\tK4_coh_testables\tK4_checks>=6\talertes\trang_K4_toutes\trang_K4_testables\tmelanges_min\tmelanges_moy\tmelanges_max\n', h = 'type\tp\tchecks(8=8+)\tK4\tmelanges_total_sur_20\n';
const tot = { cells: 0, test: 0, dead: 0, k4c: 0, k4ct: 0, al: 0 };
for (let g = 0; g < NG; g++) { const t = T[g], kind = (g / 7) | 0, p = g % 7 + 1; const sh = t.cnt.slice(1), sht = t.cntT.slice(1);
  const rank = 1 + sh.filter((v) => v > t.cnt[0]).length, rankT = 1 + sht.filter((v) => v > t.cntT[0]).length;
  s += [KN[kind], p, t.cells, t.test, t.dead, t.k4c, t.k4ct, t.k4c6, t.al, rank + '/21', rankT + '/21', Math.min(...sh), (sh.reduce((a, b) => a + b, 0) / 20).toFixed(0), Math.max(...sh)].join('\t') + '\n';
  for (let b = 0; b < 9; b++) h += [KN[kind], p, b, t.hist[b][0], t.hist[b][1]].join('\t') + '\n';
  if (kind < 2) { tot.cells += t.cells; tot.test += t.test; tot.dead += t.dead; tot.k4c += t.k4c; tot.k4ct += t.k4ct; tot.al += t.al; } }
fs.writeFileSync(path.join(RES, 'lot2_resume.tsv'), s); fs.writeFileSync(path.join(RES, 'lot2_hist.tsv'), h);
fs.writeFileSync(path.join(RES, 'lot2_k4_checks3.tsv'), 'fenetre\ttype\tp\ttableau\tsigne\tchecks\tmelanges_coherents\n' + k4l.map((x) => { const f = x.split('\t'); return [f[0], KN[f[1]], f[2], f[3] === '1' ? 'KRYPTOS' : 'std', f[4] === '0' ? '+' : '-', f[5], f[6]].join('\t'); }).join('\n') + '\n');
let a = 'ALERTES lot 2 (K4 coherent, 0 melange coherent, checks >= 6) : ' + al.length + '\n';
for (const x of al) { const d = {}; const r = C2.oneCell(wins[x.w], texts[0], x.kind, x.p, x.A, x.si, d); a += 'fenetre ' + x.w + ' ' + wins[x.w] + ' type ' + KN[x.kind] + ' p=' + x.p + ' ' + (x.A ? 'KRYPTOS' : 'std') + ' s=' + (x.si ? '-1' : '+1') + ' checks ' + r + '\n  masque (noeud->valeur) ' + d.mask.map((v, i) => v >= 0 ? i + '->' + v : null).filter((q) => q).join(' ') + '\n  cle (rang->kappa) ' + d.key.slice(0, x.p).map((v, i) => i + '->' + v).join(' ') + '\n'; }
fs.writeFileSync(path.join(RES, 'lot2_alertes.txt'), a);
fs.writeFileSync(path.join(RES, 'essais_lot2.txt'), 'lot 2 : ' + (17430 * 7 * 4 * 4) + ' cellules par texte (' + (17430 * 7 * 4 * 2) + ' pour les types a,b demandes) ; x21 textes = ' + (17430 * 7 * 4 * 4 * 21) + ' tests ; types a+b : cellules ' + tot.cells + ', testables ' + tot.test + ', mortes ' + tot.dead + ', K4 coherentes ' + tot.k4c + ' (testables ' + tot.k4ct + '), alertes ' + tot.al + '\n');
console.log(s + '\n' + a.split('\n')[0] + '\n' + fs.readFileSync(path.join(RES, 'essais_lot2.txt'), 'utf8'));
