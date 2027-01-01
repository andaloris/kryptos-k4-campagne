'use strict';
// c2run.js (W17-C) : LOT C2 : masque libre + DEUX autocles par le chiffre en derniers etages. K4 contre 20 melanges, 27 jeux.
// Mode 0 (modele demande) : D_i = A(C_i) + s1 A(C_{i-L1}) + s2 A(C_{i-L2}), i >= L2 ; mode 1 (composition exacte de deux etages autocle) :
//   D_i = A(C_i) - s2 A(C_{i-L2}) - s1 A(C_{i-L1}) + s1 s2 A(C_{i-L1-L2}), i >= L1+L2. 1 <= L1 < L2 <= 96, 4 signes, 2 tableaux.
// Test : lettre claire connue -> D fonction injective (c23lib.checkInj). v = positions couvertes - lettres claires distinctes.
// Analyse B : jeu de base ; analyse S : cellule coherente si l'un des 27 jeux l'est. Lecture directe sur les cellules K4 coherentes testables.
// Usage : node c2run.js        Sorties : res/c2_resume.txt, res/c2_k4_testables.tsv (plafond 400 lignes), res/essais_c2.txt, avancement_c2.txt
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), K = require('./c23lib.js');
const texts = X.loadTexts(); const NT = texts.length; const RES = path.join(__dirname, 'res');
const PAIRS = []; for (let a = 1; a <= 96; a++) for (let b = a + 1; b <= 96; b++) PAIRS.push([a, b]);
const NP = PAIRS.length, NCELL = NP * 4 * 2 * 2; // index = (((pair*4 + sg)*2 + A)*2 + mode)
const SGN = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const IDX = [0, 1].map((A) => texts.map((s) => X.idxText(s, A)));
const t0 = Date.now(); let essais = 0;
const rB = texts.map(() => new Int8Array(NCELL)), rS = texts.map(() => new Int8Array(NCELL).fill(-1));
for (let s = 0; s < X.SETS.length; s++) for (let t = 0; t < NT; t++) {
  const set = X.SETS[s], rb = rB[t], rs = rS[t];
  for (let pi = 0; pi < NP; pi++) { const [L1, L2] = PAIRS[pi];
    for (let sg = 0; sg < 4; sg++) for (let A = 0; A < 2; A++) for (let mode = 0; mode < 2; mode++) {
      const c = (((pi * 4 + sg) * 2 + A) * 2 + mode); const v = K.c2cell(IDX[A][t], set, L1, L2, SGN[sg][0], SGN[sg][1], mode); essais++;
      if (s === 0) rb[c] = v; if (v > rs[c]) rs[c] = v; } }
  fs.writeFileSync(path.join(__dirname, 'avancement_c2.txt'), (s * NT + t + 1) + ' ' + (27 * NT) + ' c2 jeux x textes\n');
}
let out = 'c2 resume ' + new Date().toString() + '\n', tsv = 'mode\tL1\tL2\ts1\ts2\ttableau\tv\tmelanges_coherents\tlecture_fenetres\tlecture_score\n';
const desc = (c) => { const mode = c & 1, A = (c >> 1) & 1, sg = (c >> 2) & 3, pi = c >> 4; return { mode, A, sg, L1: PAIRS[pi][0], L2: PAIRS[pi][1] }; };
function lecture(c, text, set) { // clair partiel pour une cellule coherente
  const d = desc(c), Ci = X.idxText(text, d.A), Dfull = new Array(97).fill(-1); const Lm = d.mode === 0 ? d.L2 : d.L1 + d.L2; const [s1, s2] = SGN[d.sg];
  for (let i = Lm; i < 97; i++) Dfull[i] = X.md(d.mode === 0 ? Ci[i] + s1 * Ci[i - d.L1] + s2 * Ci[i - d.L2] : Ci[i] - s2 * Ci[i - d.L2] - s1 * Ci[i - d.L1] + s1 * s2 * Ci[i - d.L1 - d.L2]);
  const D2 = Dfull.map((v, i) => (set.pos.includes(i) ? v : v)); const pl = K.partialFromD(Dfull, set); const isCrib = new Array(97).fill(false); for (const p of set.pos) isCrib[p] = true;
  return K.readScore(pl, isCrib);
}
function analyse(name, R, set0) {
  const groups = { 'tout': () => true, 'mode0': (c) => (c & 1) === 0, 'mode1': (c) => (c & 1) === 1, 'std': (c) => ((c >> 1) & 1) === 0, 'KRYPTOS': (c) => ((c >> 1) & 1) === 1 };
  const alerts = []; const hist = new Array(26).fill(0), histS = new Array(26).fill(0); let lines = 0, readAlert = [];
  for (const [g, fn] of Object.entries(groups)) {
    let n = 0, tst = 0, dead = 0, kc = 0, kct = 0, k6 = 0, k6t = 0; const cnt = new Array(NT).fill(0), cntT = new Array(NT).fill(0), cntL = new Array(NT).fill(0);
    for (let c = 0; c < NCELL; c++) { if (!fn(c)) continue; n++; let ns = 0; for (let t = 1; t < NT; t++) if (R[t][c] >= 0) { ns++; cnt[t]++; }
      for (let t = 1; t < NT; t++) if (R[t][c] >= 0 && ns - 1 <= 1) cntL[t]++; if (R[0][c] >= 0 && ns <= 1) cntL[0]++;
      const k = R[0][c] >= 0; if (k) cnt[0]++; const test = ns <= 1; if (test) { tst++; for (let t = 0; t < NT; t++) if (R[t][c] >= 0) cntT[t]++; if (!k) dead++; }
      if (k) { kc++; const v = R[0][c]; if (v >= 6) k6++; if (test) { kct++; if (v >= 6) k6t++; if (g === 'tout') { hist[Math.min(v, 25)]++; if (name === 'B') { const d = desc(c); const rd = lecture(c, texts[0], set0);
              if (lines++ < 400) tsv += [d.mode, d.L1, d.L2, SGN[d.sg][0], SGN[d.sg][1], d.A ? 'KRYPTOS' : 'std', v, ns, rd.n, isNaN(rd.score) ? '' : rd.score.toFixed(2)].join('\t') + '\n';
              if (rd.n >= 30 && rd.score > -5.2) readAlert.push(c + ':' + rd.score.toFixed(2)); }
            if (v >= 8 && ns === 0) alerts.push(c); } } } }
    const sh = cnt.slice(1), rank = 1 + sh.filter((v) => v > cnt[0]).length, rankT = 1 + cntT.slice(1).filter((v) => v > cntT[0]).length, rankL = 1 + cntL.slice(1).filter((v) => v > cntL[0]).length;
    out += name + ' ' + g + ' : cellules ' + n + ', testables ' + tst + ', mortes ' + dead + ', K4 coherent ' + kc + ' (testables ' + kct + ', v>=6 : ' + k6 + ' dont testables ' + k6t + ') ; melanges coherents min-moy-max ' + Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(0) + '-' + Math.max(...sh) + ' ; rang K4 ' + rank + '/21 (testables ' + rankT + '/21 ; rang equitable leave-one-out ' + rankL + '/21 : K4 ' + cntL[0] + ', melanges ' + Math.min(...cntL.slice(1)) + '-' + (cntL.slice(1).reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...cntL.slice(1)) + ')\n';
  }
  out += name + ' : histogramme v des cellules K4 coherentes TESTABLES (v:nombre) ' + hist.map((h, v) => (h ? v + ':' + h : '')).filter((x) => x).join(' ') + '\n';
  out += name + ' : alertes (K4 coherent testable, v>=8, aucun melange) : ' + alerts.length + ' ; alertes de lecture (>=30 fenetres, score > -5.2, K4 coherent testable) : ' + (readAlert.length ? readAlert.slice(0, 10).join(' ') : 'aucune') + '\n';
}
analyse('B', rB, X.SETS[0]); analyse('S', rS, X.SETS[0]);
out += 'essais ' + essais + ' (= ' + NCELL + ' cellules x 27 jeux x 21 textes) ; duree ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s\n';
fs.writeFileSync(path.join(RES, 'c2_resume.txt'), out); fs.writeFileSync(path.join(RES, 'c2_k4_testables.tsv'), tsv); fs.writeFileSync(path.join(RES, 'essais_c2.txt'), 'essais ' + essais + '\n'); console.log(out);
