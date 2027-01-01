'use strict';
// temoins27.js (W27-A) : TEMOINS PLANTES des lots A et B, deltas +1 et -1 (et 0). Chiffres par enc27.js (separe), equations et v attendu par verif27.js (separe),
//   resolus par le solveur (lib27.js / c4_27.js). Testabilite = nombre de melanges M01-M20 coherents dans la meme cellule (AUCUN calcul sur la ligne K4).
// Retrouve = (1) solution plantee verifiee sur les equations recalculees depuis le chiffre vrai ; (2) la classe du solveur contenant g reproduit exactement les lettres lues sur le chiffre vrai
//   (dedoublonnage de g juste) ; (3) cellule coherente pour le solveur ; (4) v du solveur = v attendu.
// Usage  : node temoins27.js [sortie=res/temoins27.txt]
const fs = require('fs'), path = require('path');
const L7 = require('./lib27.js'), C4 = require('./c4_27.js'), E = require('./enc27.js'), V = require('./verif27.js');
const X = L7.X; const OUT = process.argv[2] || path.join(__dirname, 'res', 'temoins27.txt');
const TX = fs.readFileSync(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('\t')[1].trim());
const shuf = TX.slice(1);
const specs = [];
let seed = 27100;
// lot A : [ordre, tab, p, L, s, delta, g, h, note]
const SA = [
  ['M,V,AC', 0, 5, 7, 1, 1, 34, 40, 'delta+1 g=34 (bord bas)'], ['V,M,AC', 1, 11, 33, -1, 1, 63, 50, 'delta+1 g=63 (bord haut), KRYPTOS, signe -'],
  ['M,AC,V', 0, 8, 30, 1, 1, 40, 36, 'delta+1 g tombe sur une lettre lue (z=g, equation retiree)'], ['M,V,AC', 1, 3, 30, -1, 1, 38, 45, 'delta+1 g ENTRE les sources du 2e mot (34..44)'],
  ['V,M,AC', 0, 2, 1, 1, 1, 48, 41, 'delta+1 L=1 p=2 g avant toutes les sources'], ['M,V,AC', 0, 12, 60, 1, 1, 55, 44, 'delta+1 p=12 L=60'], ['M,AC,V', 1, 1, 2, -1, 1, 62, 52, 'delta+1 p=1 L=2 KRYPTOS signe -'],
  ['M,V,AC', 0, 6, 96, 1, 1, 50, 40, 'delta+1 L=96 (hors portee : aucune equation)'], ['V,M,AC', 0, 4, 20, 1, 1, 47, 35, 'delta+1 g=47 apres les sources z=44..54 (milieu)'],
  ['M,V,AC', 0, 5, 7, 1, -1, 34, 40, 'delta-1 g=34 (bord bas)'], ['V,M,AC', 1, 11, 33, -1, -1, 62, 50, 'delta-1 g=62 (bord haut), KRYPTOS, signe -'],
  ['M,AC,V', 0, 8, 30, 1, -1, 38, 36, 'delta-1 g ENTRE les sources du 2e mot (32..42)'], ['M,V,AC', 1, 3, 28, -1, -1, 35, 45, 'delta-1 g=35 KRYPTOS signe -'],
  ['V,M,AC', 0, 2, 1, 1, -1, 50, 41, 'delta-1 L=1 p=2'], ['M,AC,V', 1, 1, 4, -1, -1, 62, 52, 'delta-1 p=1 L=4 g=62'], ['M,V,AC', 0, 12, 60, 1, -1, 55, 44, 'delta-1 p=12 L=60'],
  ['M,V,AC', 0, 5, 7, 1, 0, -1, 40, 'delta 0 (regression de forme)'], ['V,M,AC', 1, 9, 33, -1, 0, -1, 50, 'delta 0 KRYPTOS signe -'], ['M,AC,V', 0, 4, 12, 1, 0, -1, 40, 'delta 0'],
];
for (const r of SA) specs.push({ lot: 'A', ordre: r[0], tab: r[1], p: r[2], L: r[3], s: r[4], delta: r[5], g: r[6], h: r[7], note: r[8] });
// lot B : O1 'V,AC,M', O2 'AC,V,M', O3 'AC,M,V'
const OR = { O1: 'V,AC,M', O2: 'AC,V,M', O3: 'AC,M,V' };
const SB = [
  ['O1', 0, 5, 6, 1, 1, 34, 40, 'delta+1 g=34'], ['O1', 1, 12, 33, -1, 1, 63, 50, 'delta+1 g=63 KRYPTOS signe - p=12'], ['O1', 0, 3, 30, 1, 1, 38, 36, 'delta+1 g ENTRE les sources (34..44)'], ['O1', 0, 2, 30, -1, 1, 40, 44, 'delta+1 g tombe sur une source (z=g)'],
  ['O2', 0, 4, 9, 1, 1, 45, 40, 'delta+1 g=45'], ['O2', 1, 7, 30, -1, 1, 36, 50, 'delta+1 g=36 KRYPTOS signe -'], ['O2', 0, 1, 2, 1, 1, 62, 41, 'delta+1 p=1 L=2 g=62'],
  ['O3', 0, 3, 9, 1, 1, 34, 40, 'delta+1 g=34 p=3'], ['O3', 1, 2, 30, -1, 1, 38, 50, 'delta+1 g ENTRE les sources, KRYPTOS signe -'], ['O3', 0, 1, 30, 1, 1, 40, 44, 'delta+1 g tombe sur une source p=1'], ['O3', 0, 3, 2, -1, 1, 63, 48, 'delta+1 g=63 L=2'],
  ['O1', 0, 5, 6, 1, -1, 34, 40, 'delta-1 g=34'], ['O1', 1, 12, 33, -1, -1, 62, 50, 'delta-1 g=62 KRYPTOS signe -'], ['O1', 0, 3, 30, 1, -1, 38, 36, 'delta-1 g ENTRE les sources (32..42)'],
  ['O2', 0, 4, 9, 1, -1, 45, 40, 'delta-1 g=45'], ['O2', 1, 7, 30, -1, -1, 36, 50, 'delta-1 g=36 KRYPTOS signe -'], ['O2', 0, 1, 2, 1, -1, 62, 41, 'delta-1 p=1 L=2'],
  ['O3', 0, 3, 9, 1, -1, 34, 40, 'delta-1 g=34 p=3'], ['O3', 1, 2, 30, -1, -1, 38, 50, 'delta-1 g ENTRE les sources, KRYPTOS signe -'], ['O3', 0, 1, 30, 1, -1, 62, 44, 'delta-1 p=1 g=62'],
  ['O1', 0, 5, 6, 1, 0, -1, 40, 'delta 0'], ['O2', 1, 4, 9, -1, 0, -1, 40, 'delta 0 KRYPTOS'], ['O3', 0, 3, 9, 1, 0, -1, 40, 'delta 0'],
];
for (const r of SB) specs.push({ lot: 'B', ord: r[0], ordre: OR[r[0]], tab: r[1], p: r[2], L: r[3], s: r[4], delta: r[5], g: r[6], h: r[7], note: r[8] });
let out = 'TEMOINS W27-A ' + new Date().toLocaleString('fr-FR') + '\n', nOK = 0, nT = 0, nTOK = 0; const J = [];
let ci = 0;
for (const sp of specs) {
  sp.seed = ++seed; sp.ci = ci++;
  const pl = E.plant(sp); const eng = pl.engrave;
  const cl = L7.classes(sp.delta, sp.L).find((c) => sp.delta === 0 || c.gs.includes(sp.g));
  let ok = true, msg = '';
  // (2) classe : lettres lues = lettres du chiffre vrai
  let nRet = 0; for (let e = 0; e < 24; e++) { if (cl.src[e] < 0) continue; nRet++; if (eng[cl.src[e]] !== pl.vrai[cl.zz[e]]) { ok = false; msg += ' LECTURE_FAUSSE(e=' + e + ')'; } }
  let nsh = 0, got, vexp, plantedOK, n;
  if (sp.lot === 'A') {
    const side = sp.ordre === 'V,M,AC' ? 1 : 0, sg = sp.s === 1 ? 0 : 1; const vf = V.lotA(pl, { p: sp.p, A: sp.tab, sg, side }); vexp = vf.vexp; plantedOK = vf.plantedOK; n = vf.n;
    got = L7.lot1Class(eng, sp.delta, cl, sp.p, sp.tab, sg, side, null, null);
    for (const s of shuf) if (L7.lot1Class(s, sp.delta, cl, sp.p, sp.tab, sg, side, null, null) >= 0) nsh++;
    if (nRet !== n) { ok = false; msg += ' N_EQ(' + nRet + '/' + n + ')'; }
  } else {
    const vf = V.lotB(pl, { order: sp.ord, p: sp.p }); vexp = vf.vexp; plantedOK = vf.plantedOK; n = vf.n;
    if (nRet !== n) { ok = false; msg += ' N_EQ(' + nRet + '/' + n + ')'; }
    if (sp.ord === 'O3') {
      const k = vf.kN.slice(0, sp.p); const r = C4.o3Key(eng, sp.delta, cl, k, sp.s, sp.tab); const rc = C4.o3Class(eng, sp.delta, cl, sp.p, sp.s, sp.tab);
      got = r.cons && rc.any ? r.v : -1; if (!r.resolved) msg += ' non_resolu';
      for (const s of shuf) if (C4.o3Class(s, sp.delta, cl, sp.p, sp.s, sp.tab).any) nsh++;
    } else {
      const r = C4.o1Class(eng, sp.delta, cl, sp.p, sp.s, sp.tab); got = r.cons ? r.v : -1; if (!r.resolved) msg += ' non_resolu';
      for (const s of shuf) if (C4.o1Class(s, sp.delta, cl, sp.p, sp.s, sp.tab).cons) nsh++;
    }
  }
  if (!plantedOK) { ok = false; msg += ' SOLUTION_PLANTEE_FAUSSE'; }
  if (got < 0) { ok = false; msg += ' INCOHERENT'; } else if (got !== vexp) { ok = false; msg += ' V(' + got + '!=' + vexp + ')'; }
  const tst = nsh <= 1; nT++; if (ok) nOK++; if (tst && ok) nTOK++;
  out += (sp.lot === 'A' ? 'A ' : 'B ') + (sp.ord || '') + ' ' + sp.ordre + ' tab' + sp.tab + ' p' + sp.p + ' L' + sp.L + ' s' + sp.s + ' delta' + sp.delta + ' g' + sp.g + ' [' + sp.note + ']\n'
    + '   classe g0=' + cl.g0 + ' (' + cl.gs.length + ' g) ; equations ' + n + ' ; v attendu ' + vexp + ' ; v solveur ' + got + ' ; melanges coherents ' + nsh + '/20 -> ' + (tst ? 'TESTABLE' : 'NON TESTABLE') + ' ; ' + (ok ? 'TROUVE' : 'RATE' + msg) + '\n';
  J.push({ lot: sp.lot, spec: sp, ok, vexp, got, nsh, n });
}
out += 'RESUME : ' + nOK + '/' + nT + ' trouves ; testables (<= 1 melange) trouves : ' + nTOK + ' ; ' + J.filter((j) => j.nsh <= 1).length + ' testables\n';
fs.writeFileSync(OUT, out); console.log(out);
