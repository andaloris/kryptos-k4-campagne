'use strict';
// c1run.js (W17-C) : LOT C1 (masque libre + deux cles periodiques libres, meme tableau), K4 contre 20 melanges, 27 jeux.
// Cellules : 9 couples x 2 tableaux x 2 cotes = 36 par texte et par jeu. Analyse B : jeu de base ; analyse S : cellule coherente si au moins
//   un des 27 jeux (24 lettres retirees, 2 decalages du bloc 2) l'est (v = meilleur des jeux).
// Entrees : textes_nul.txt (K4 = texte 0), jeux.json via lib14.js.  Usage : node c1run.js
// Sorties : res/c1_cellules.tsv (36 lignes x B et S), res/c1_resume.txt, res/essais_c1.txt ; avancement_c1.txt.
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), C1 = require('./c1cells.js'), L = require('./c1lib.js');
const texts = X.loadTexts(); const NT = texts.length; const RES = path.join(__dirname, 'res');
const t0 = Date.now(); L.resetCalls();
const rB = [], rS = [], sBest = []; const tmp = new Int8Array(36);
for (let t = 0; t < NT; t++) { rB.push(new Int8Array(36)); rS.push(new Int8Array(36).fill(-1)); sBest.push(new Int8Array(36).fill(-1)); }
for (let s = 0; s < X.SETS.length; s++) for (let t = 0; t < NT; t++) {
  C1.c1Text(texts[t], X.SETS[s], tmp);
  if (s === 0) rB[t].set(tmp);
  for (let c = 0; c < 36; c++) if (tmp[c] > rS[t][c]) { rS[t][c] = tmp[c]; sBest[t][c] = s; }
  fs.writeFileSync(path.join(__dirname, 'avancement_c1.txt'), (s * NT + t + 1) + ' ' + (27 * NT) + ' c1 jeux x textes\n');
}
const CPL = C1.COUPLES; let out = 'c1 resume ' + new Date().toString() + '\n', tsv = 'analyse\tcouple\ttableau\tcote\tK4_v\tK4_jeu\tmelanges_coherents\ttestable\tmorte\tv_melanges(max)\n';
function analyse(name, R) {
  let tst = 0, dead = 0, k4c = 0, k4ct = 0, k4v6 = 0; const cnt = new Array(NT).fill(0), cntT = new Array(NT).fill(0); const k4List = [];
  for (let c = 0; c < 36; c++) {
    let ns = 0, vm = -1; for (let t = 1; t < NT; t++) if (R[t][c] >= 0) { ns++; vm = Math.max(vm, R[t][c]); }
    const test = ns <= 1; const k = R[0][c] >= 0;
    for (let t = 0; t < NT; t++) if (R[t][c] >= 0) { cnt[t]++; if (test) cntT[t]++; }
    if (test) { tst++; if (!k) dead++; } if (k) { k4c++; if (test) k4ct++; if (R[0][c] >= 6) k4v6++; if (test) k4List.push(c); }
    tsv += [name, CPL[c >> 2].join(','), (c >> 1) & 1 ? 'KRYPTOS' : 'std', c & 1 ? 'chiffre' : 'clair', R[0][c], name === 'S' && R[0][c] >= 0 ? 'jeu' + sBest[0][c] : '', ns, test ? 'testable' : '', test && !k ? 'morte' : '', vm].join('\t') + '\n';
  }
  const sh = cnt.slice(1), rank = 1 + sh.filter((v) => v > cnt[0]).length, rankT = 1 + cntT.slice(1).filter((v) => v > cntT[0]).length;
  out += name + ' : cellules 36, testables ' + tst + ', mortes ' + dead + ', K4 coherent dans ' + k4c + ' (testables ' + k4ct + ', v>=6 : ' + k4v6 + ') ; melanges coherents min-moy-max ' + Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...sh) + ' ; rang K4 ' + rank + '/21 (testables ' + rankT + '/21)\n';
  if (k4List.length) out += '  K4 coherent dans les cellules testables : ' + k4List.map((c) => CPL[c >> 2].join(',') + ((c >> 1) & 1 ? ' KRYPTOS ' : ' std ') + (c & 1 ? 'chiffre' : 'clair') + ' v=' + R[0][c]).join(' ; ') + '\n';
}
analyse('B', rB.map((a) => a)); analyse('S', rS);
// par couple (analyse B)
out += 'Par couple (analyse B : testables / K4 coherent / melanges coherents sur les 4 cellules) :\n';
for (let q = 0; q < 9; q++) { let tst = 0, kc = 0, mc = 0; for (let c = q * 4; c < q * 4 + 4; c++) { let ns = 0; for (let t = 1; t < NT; t++) if (rB[t][c] >= 0) ns++; if (ns <= 1) tst++; if (rB[0][c] >= 0) kc++; mc += ns; }
  out += ' (' + CPL[q].join(',') + ') testables ' + tst + '/4, K4 coherent ' + kc + '/4, melanges coherents (somme) ' + mc + '\n'; }
const essais = L.getCalls(); out += 'essais = appels du noyau exact : ' + essais + ' ; 36 cellules x 27 jeux x 21 textes = ' + (36 * 27 * NT) + ' cellules ; duree ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s\n';
fs.writeFileSync(path.join(RES, 'c1_cellules.tsv'), tsv); fs.writeFileSync(path.join(RES, 'c1_resume.txt'), out); fs.writeFileSync(path.join(RES, 'essais_c1.txt'), 'appels du noyau ' + essais + ' ; cellules ' + 36 * 27 * NT + '\n'); console.log(out);
