'use strict';
// regression17.js (W17-C) : regression du solveur C1 reduit a p1 = 1 (masque + UNE cle periodique p2 = 1..12).
//   (1) X = C : doit redonner cells14.regText (E20 M1 p 1-5, W14-M) cellule par cellule (coherence ET nombre de verifications),
//       K4 + 20 melanges, 27 jeux. (2) X = D_L (autocle par le chiffre en dernier) : doit redonner cells14.lot1Text (E50 lot 1),
//       9 216 cellules x 21 textes x 27 jeux, coherence et verifications. Ecrit res/regression17.txt.
// Usage : node regression17.js [jeux]  (jeux = nombre de jeux, defaut 27)
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), C14 = require('./cells14.js'), C1 = require('./c1cells.js');
const texts = X.loadTexts(); const NS = +(process.argv[2] || 27);
let out = 'regression17 ' + new Date().toString() + '\n';
const t0 = Date.now();
// (1)
let n1 = 0, d1 = 0, k4c = 0, k4cBase = 0, k4Dets = []; const a = new Int8Array(48), b = new Int8Array(48);
for (let s = 0; s < NS; s++) for (let t = 0; t < texts.length; t++) {
  C14.regText(texts[t], X.SETS[s], a); C1.regC(texts[t], X.SETS[s], b);
  for (let c = 0; c < 48; c++) { n1++; if (a[c] !== b[c]) d1++; if (t === 0 && b[c] >= 0) { k4c++; if (s === 0) k4cBase++; k4Dets.push('jeu' + s + ' p=' + (((c >> 2) + 1)) + ' ' + (((c >> 1) & 1) ? 'KRYPTOS' : 'std') + ' ' + ((c & 1) ? 'chiffre' : 'clair') + ' v=' + b[c]); } }
}
out += '(1) X = C : ' + n1 + ' cellules comparees (' + NS + ' jeux x 21 textes x 48), ecarts ' + d1 + ' ; K4 coherent dans ' + k4cBase + '/48 cellules (jeu de base), ' + k4c + ' sur les ' + NS + ' jeux : ' + k4Dets.join(' | ') + '\n';
// (2)
let n2 = 0, d2 = 0, k4c2 = 0, k4c2B = 0; const A2 = new Int8Array(C14.NC1), B2 = new Int8Array(C14.NC1); const k4list = [];
for (let s = 0; s < NS; s++) for (let t = 0; t < texts.length; t++) {
  C14.lot1Text(texts[t], X.SETS[s], A2); C1.regD(texts[t], X.SETS[s], B2);
  for (let c = 0; c < C14.NC1; c++) { n2++; if (A2[c] !== B2[c]) d2++; if (t === 0 && B2[c] >= 0) { k4c2++; if (s === 0) { k4c2B++; k4list.push(c); } } }
  fs.writeFileSync(path.join(__dirname, 'avancement_regression.txt'), (s * 21 + t + 1) + ' ' + (NS * 21) + ' regression D_L\n');
}
out += '(2) X = D_L : ' + n2 + ' cellules comparees, ecarts (coherence ou verifications) ' + d2 + ' ; K4 coherent dans ' + k4c2B + '/9216 cellules (jeu de base ; E50 en donnait 27), ' + k4c2 + ' sur les ' + NS + ' jeux\n';
// comparaison explicite avec lot1_k4_coherentes_B.tsv de W14-M
const ref = fs.readFileSync(path.join(X.ROOT, 'work/W14-M/res/lot1_k4_coherentes_B.tsv'), 'utf8').split(/\r?\n/).slice(1).filter((x) => x);
const mine = new Set(k4list.map((c) => { const q = C14.cellName1(c); return [q.p, q.L, q.A ? 'KRYPTOS' : 'std', q.sg ? '+' : '-', q.side ? 'chiffre' : 'clair'].join('|'); }));
const refSet = new Set(ref.map((l) => { const f = l.split('\t'); return f.slice(0, 5).join('|'); }));
let both = 0; for (const x of mine) if (refSet.has(x)) both++;
out += '    cellules K4-coherentes de W14-M (lot1_k4_coherentes_B.tsv) : ' + refSet.size + ' ; les miennes : ' + mine.size + ' ; communes : ' + both + '\n';
out += 'duree ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s\n';
fs.writeFileSync(path.join(__dirname, 'res', 'regression17.txt'), out); console.log(out);
