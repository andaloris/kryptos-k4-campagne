// compare_w20a.js -- session principale, 19/12.
// But : comparer les comptes de W20-A (work/W20-A/k4_p1_*, k4_p2_*) a mon recomptage
//       (work/W20-V/k4_P1_*, k4_P2_*), texte par texte et m par m, puis cellule par cellule pour K4.
// Regle : le solveur de l'agent a un budget de noeuds (cellules "non resolues" comptees a part) ; le mien
//       resout tout. Accord attendu : memes cellules testees ; coherentes_agent <= coherentes_miennes
//       <= coherentes_agent + non_resolues_agent ; pour K4, toute cellule coherente d'un cote l'est de
//       l'autre, sauf les non resolues de l'agent, que mon programme tranche.
// Usage : node work/W20-V/compare_w20a.js > work/W20-V/compare_w20a.txt
'use strict';
const fs = require('fs');
const A = 'work/W20-A/', V = 'work/W20-V/';
function lignes(f) { return fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x.length); }
function cntAgent(fichiers) {            // -> Map "texte|m" -> [tests, coh, nr]
  const m = new Map();
  for (const f of fichiers) for (const l of lignes(A + f).slice(1)) {
    const c = l.split('\t'); const k = c[0] + '|' + c[1];
    const v = m.get(k) || [0, 0, 0]; v[0] += +c[2]; v[1] += +c[3]; v[2] += +c[4]; m.set(k, v);
  }
  return m;
}
function cntMoi(f) {
  const m = new Map();
  for (const l of lignes(V + f).slice(1)) {
    const c = l.split('\t'); const k = c[0] + '|' + c[1].replace(/^m/, '');
    m.set(k, [+c[2], +c[3], +c[4]]);
  }
  return m;
}
function listeAgent(fichiers) {          // K4 seulement : Set "nom|phase"
  const s = new Set();
  for (const f of fichiers) for (const l of lignes(A + f)) {
    const c = l.split('\t'); if (c[4] !== 'K4') continue; s.add(c[1] + '|' + c[2]);
  }
  return s;
}
function listeMoi(f) {
  const s = new Set();
  for (const l of lignes(V + f)) {
    const c = l.split('\t'); if (c[0] !== 'K4' || c[6] !== 'coherent') continue;
    const o = /o=(\d)/.exec(c[5])[1]; s.add(c[4] + '|' + o);
  }
  return s;
}
const lots = [
  ['P1', 'MC', ['k4_p1_MC']], ['P1', 'RALL', ['k4_p1_RALL']], ['P1', 'W5C', ['k4_p1_W5C']],
  ['P2', 'MC', ['k4_p2_MC']], ['P2', 'RALL', ['k4_p2_RALL']], ['P2', 'W5C', ['k4_p2_W5C', 'k4_p2_W5C_b']],
];
let bilan = [];
for (const [lot, fam, fa] of lots) {
  const a = cntAgent(fa.map(x => x + '_cnt.tsv')), m = cntMoi('k4_' + lot + '_' + fam + '_cnt.tsv');
  const cles = new Set([...a.keys(), ...m.keys()]);
  let nCles = 0, testsDiff = 0, cohEgal = 0, cohDansMarge = 0, cohHors = 0, totA = 0, totM = 0, nrA = 0, nrM = 0, tA = 0, tM = 0;
  const hors = [];
  for (const k of cles) {
    const x = a.get(k) || [0, 0, 0], y = m.get(k) || [0, 0, 0];
    nCles++; tA += x[0]; tM += y[0]; totA += x[1]; totM += y[1]; nrA += x[2]; nrM += y[2];
    if (x[0] !== y[0]) { testsDiff++; hors.push('TESTS ' + k + ' agent=' + x[0] + ' moi=' + y[0]); }
    if (x[1] === y[1]) cohEgal++;
    else if (y[1] >= x[1] && y[1] <= x[1] + x[2]) cohDansMarge++;
    else { cohHors++; hors.push('COH ' + k + ' agent=' + x[1] + '(+' + x[2] + ' nr) moi=' + y[1]); }
  }
  const la = listeAgent(fa.map(x => x + '_liste.txt')), lm = listeMoi('k4_' + lot + '_' + fam + '_liste.tsv');
  const seulA = [...la].filter(x => !lm.has(x)), seulM = [...lm].filter(x => !la.has(x));
  console.log('== ' + lot + ' ' + fam);
  console.log('  lignes (texte,m) : ' + nCles + ' ; cellules testees agent=' + tA + ' moi=' + tM + ' ; lignes ou le nombre teste differe : ' + testsDiff);
  console.log('  coherentes : agent=' + totA + ' (+' + nrA + ' non resolues) moi=' + totM + ' (non resolues ' + nrM + ')');
  console.log('  lignes egales=' + cohEgal + ' dans la marge des non resolues=' + cohDansMarge + ' HORS MARGE=' + cohHors);
  console.log('  K4, cellules coherentes : agent=' + la.size + ' moi=' + lm.size + ' ; seulement agent=' + seulA.length + ' seulement moi=' + seulM.length);
  for (const x of seulA.slice(0, 10)) console.log('    seulement agent : ' + x);
  for (const x of seulM.slice(0, 10)) console.log('    seulement moi   : ' + x);
  for (const x of hors.slice(0, 20)) console.log('    ' + x);
  bilan.push([lot, fam, testsDiff, cohHors, seulA.length, seulM.length, nrA]);
}
console.log('== BILAN');
for (const b of bilan) console.log(b.join('\t'));
const ok = bilan.every(b => b[2] === 0 && b[3] === 0 && b[4] === 0 && b[5] <= b[6]);
console.log(ok ? 'ACCORD (aux non resolues de l\'agent pres)' : 'ECART A EXPLIQUER');
