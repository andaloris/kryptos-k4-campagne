'use strict';
// lot1.js (W14-M) : LOT 1 (autocle par le chiffre, D_L) + controle de regression (X = C), K4 contre 20 melanges.
// Lit : melanges.txt lignes 1-21 (ligne 1 = K4), jeux.json (27 jeux).  Plan : plan.md (ecrit avant).
// Ecrit dans res/ : lot1_B.tsv lot1_S.tsv (par periode), lot1_hist.tsv, lot1_k4_coherentes_B.tsv, lot1_alertes.txt,
//   reg_B.tsv reg_S.tsv, essais_lot1.txt, et dans le dossier : avancement_lot1.txt.
// Lancer : node lot1.js          (quelques secondes ; un seul fil)
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), C = require('./cells14.js');
const RES = path.join(__dirname, 'res');
const texts = X.loadTexts(); const NT = texts.length;
const prog = (a, b, lab) => fs.writeFileSync(path.join(__dirname, 'avancement_lot1.txt'), a + ' ' + b + ' ' + lab.slice(0, 30) + '\n');
const CN = ['K4'].concat(Array.from({ length: 20 }, (_, i) => 'M' + (i + 1)));
const TAB = [X.STD, X.KA];

function agg(res, ncell, pOf, pmax, tag, alertsOut, nameCell, detailFn) {
  const rows = []; const hist = {};
  let tableau = 'p\tcellules\ttestables\tmortes\tK4_coherentes\tK4_coh_testables\tK4_checks>=6\talertes\trang_K4_toutes\trang_K4_testables\tmelanges_min\tmelanges_moy\tmelanges_max\tmelanges_testables_min\tmelanges_testables_max\n';
  for (let p = 1; p <= pmax; p++) {
    let n = 0, test = 0, dead = 0, k4c = 0, k4ct = 0, k4c6 = 0, al = 0; const cnt = new Array(NT).fill(0), cntT = new Array(NT).fill(0);
    for (let c = 0; c < ncell; c++) {
      if (pOf(c) !== p) continue; n++;
      let ns = 0; for (let t = 1; t < NT; t++) if (res[t][c] >= 0) ns++;
      const tst = ns <= 1;
      for (let t = 0; t < NT; t++) if (res[t][c] >= 0) { cnt[t]++; if (tst) cntT[t]++; }
      const k = res[0][c] >= 0;
      if (tst) { test++; if (!k) dead++; }
      if (k) { k4c++; if (tst) k4ct++; if (res[0][c] >= 6) k4c6++; }
      if (k && ns === 0 && res[0][c] >= 6) { al++; alertsOut.push({ p, c, checks: res[0][c] }); }
      if (k) { const b = Math.min(res[0][c], 8); const key = p + '|' + b; (hist[key] = hist[key] || [0, 0])[0]++; }
      for (let t = 1; t < NT; t++) if (res[t][c] >= 0) { const b = Math.min(res[t][c], 8); const key = p + '|' + b; (hist[key] = hist[key] || [0, 0])[1]++; }
    }
    const sh = cnt.slice(1), sht = cntT.slice(1);
    const rank = 1 + cnt.slice(1).filter((v) => v > cnt[0]).length, rankT = 1 + cntT.slice(1).filter((v) => v > cntT[0]).length;
    tableau += [p, n, test, dead, k4c, k4ct, k4c6, al, rank + '/21', rankT + '/21', Math.min(...sh), (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1), Math.max(...sh), Math.min(...sht), Math.max(...sht)].join('\t') + '\n';
  }
  fs.writeFileSync(path.join(RES, tag + '.tsv'), tableau);
  return { tableau, hist };
}
function histFile(name, hist, pmax) { let s = 'p\tchecks(8=8+)\tK4_coherentes\tmelanges_coherentes_total_sur_20\n'; for (let p = 1; p <= pmax; p++) for (let b = 0; b <= 8; b++) { const h = hist[p + '|' + b] || [0, 0]; s += p + '\t' + b + '\t' + h[0] + '\t' + h[1] + '\n'; } fs.writeFileSync(path.join(RES, name), s); }

// ---------- lot 1
const t0 = Date.now(); const tmp = new Int8Array(C.NC1);
const resB = [], resS = []; let essais = 0; const sbest = new Int8Array(C.NC1).fill(-1);
for (let t = 0; t < NT; t++) {
  const rb = new Int8Array(C.NC1), rs = new Int8Array(C.NC1).fill(-1);
  for (const st of X.SETS) {
    C.lot1Text(texts[t], st, tmp); essais += C.NC1;
    if (st.id === 0) rb.set(tmp);
    for (let c = 0; c < C.NC1; c++) if (tmp[c] > rs[c]) { rs[c] = tmp[c]; if (t === 0) sbest[c] = st.id; }
  }
  resB.push(rb); resS.push(rs); prog(t + 1, NT, 'lot1 textes ' + CN[t]);
}
const pOf1 = (c) => ((c >> 3) / 96 | 0) + 1;
const alB = [], alS = [];
const aB = agg(resB, C.NC1, pOf1, 12, 'lot1_B', alB), aS = agg(resS, C.NC1, pOf1, 12, 'lot1_S', alS);
histFile('lot1_hist_B.tsv', aB.hist, 12); histFile('lot1_hist_S.tsv', aS.hist, 12);
// cellules K4 coherentes (jeu de base) avec nb de melanges coherents
let lines = 'p\tL\ttableau\tsigne\tcote\tchecks\tmelanges_coherents\n';
for (let c = 0; c < C.NC1; c++) if (resB[0][c] >= 0) { const q = C.cellName1(c); let ns = 0; for (let t = 1; t < NT; t++) if (resB[t][c] >= 0) ns++; lines += [q.p, q.L, q.A ? 'KRYPTOS' : 'std', q.sg ? '+' : '-', q.side ? 'chiffre' : 'clair', resB[0][c], ns].join('\t') + '\n'; }
fs.writeFileSync(path.join(RES, 'lot1_k4_coherentes_B.tsv'), lines);
let lS = 'p\tL\ttableau\tsigne\tcote\tchecks\tjeu\tmelanges_coherents\n';
for (let c = 0; c < C.NC1; c++) if (resS[0][c] >= 0) { const q = C.cellName1(c); let ns = 0; for (let t = 1; t < NT; t++) if (resS[t][c] >= 0) ns++; if (ns <= 1) lS += [q.p, q.L, q.A ? 'KRYPTOS' : 'std', q.sg ? '+' : '-', q.side ? 'chiffre' : 'clair', resS[0][c], sbest[c], ns].join('\t') + '\n'; }
fs.writeFileSync(path.join(RES, 'lot1_k4_testables_S.tsv'), lS);
// alertes (detail)
let al = 'ALERTES lot 1 (K4 coherent, 0 melange coherent, checks >= 6)\nanalyse B : ' + alB.length + ' ; analyse S : ' + alS.length + '\n';
function detailAlert(list, sets) {
  let s = '';
  for (const a of list) {
    const q = C.cellName1(a.c);
    for (const st of sets) { const d = {}; const r = C.lot1Cell(texts[0], st, q.p, q.L, q.A, q.sg, q.side, d, null); if (r >= a.checks) {
      s += 'cellule p=' + q.p + ' L=' + q.L + ' ' + (q.A ? 'KRYPTOS' : 'std') + ' D' + (q.sg ? '+' : '-') + ' cote ' + (q.side ? 'chiffre' : 'clair') + ' jeu ' + st.id + ' (' + st.desc + ') checks ' + r + '\n  masque (noeud -> valeur) : ' + d.mask.map((v, i) => v >= 0 ? (q.side ? i : String.fromCharCode(65 + i)) + '->' + v : null).filter((x) => x).join(' ') + '\n  cle (rang -> kappa, k = ' + (q.side ? 'kappa' : '-kappa') + ') : ' + d.key.slice(0, q.p).map((v, i) => i + '->' + v).join(' ') + '\n'; break; } }
  }
  return s;
}
al += detailAlert(alB, [X.SETS[0]]) + '--- S ---\n' + detailAlert(alS, X.SETS);
fs.writeFileSync(path.join(RES, 'lot1_alertes.txt'), al);
// ---------- regression X = C
const rB = [], rS = [];
for (let t = 0; t < NT; t++) {
  const rb = new Int8Array(48), rs = new Int8Array(48).fill(-1), tm = new Int8Array(48);
  for (const st of X.SETS) { C.regText(texts[t], st, tm); if (st.id === 0) rb.set(tm); for (let c = 0; c < 48; c++) if (tm[c] > rs[c]) rs[c] = tm[c]; }
  rB.push(rb); rS.push(rs);
}
const pOfR = (c) => (c >> 2) + 1, dum = [];
const gB = agg(rB, 48, pOfR, 12, 'reg_B', dum), gS = agg(rS, 48, pOfR, 12, 'reg_S', dum);
let regK4B = 0, regK4S = 0; for (let c = 0; c < 48; c++) { if (rB[0][c] >= 0) regK4B++; if (rS[0][c] >= 0) regK4S++; }
const essaisReg = 48 * 27 * NT;
fs.writeFileSync(path.join(RES, 'essais_lot1.txt'), 'lot 1 : ' + essais + ' tests (9216 cellules x 27 jeux x 21 textes) ; regression : ' + essaisReg + ' tests (48 x 27 x 21)\nregression : cellules ou K4 est coherent : jeu de base ' + regK4B + '/48, 27 jeux ' + regK4S + '/48\nduree ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s\n');
console.log('B\n' + aB.tableau + '\nS\n' + aS.tableau + '\nREG B\n' + gB.tableau + '\nREG S\n' + gS.tableau + '\nregression K4 coherent B ' + regK4B + ' S ' + regK4S + '\nalertes B ' + alB.length + ' S ' + alS.length);
