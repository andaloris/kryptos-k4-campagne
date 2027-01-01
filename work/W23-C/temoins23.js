// W23-C temoins23.js : TEMOINS PLANTES. Chiffre avec chiffreur23.js (code separe), puis lance le solveur FINAL (lib23.scanLot23 / readSys23) sur le seul texte temoin.
// Hypothese : voir plan.md. Retrouve = le solveur declare coherent le VRAI systeme (couple, parametre, q, d, signe, flux f) avec le nombre de verifications attendu
//   (cycles du couple calcules par lib15.prep) ET la lecture directe redonne le clair exact aux positions fixees. Un temoin non testable (< 6 verifications) est declare comme tel.
//   Couples « au bord » choisis par regle sur le tableau sans texte (premier couple de l'ordre (p1,p2) satisfaisant la condition de verifications).
// Usage : node temoins23.js [lot]   Entrees : ../W4-G/clairs.txt, lib23.js, chiffreur23.js.   Sorties : temoins23_out.txt (ou temoins23_<lot>_out.txt), temoins23.json
'use strict';
const fs = require('fs'), path = require('path');
const Z = require('./lib23.js'), X = Z.X, CH = require('./chiffreur23.js');
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const set0 = X.J.sets[0], cr = X.cribs(set0), allJs = cr.map((_, j) => j);
for (const c of clairs) { if (c.length !== 97) throw new Error('clair != 97'); for (const e of cr) if (c[e.pos] !== e.p) throw new Error('clair sans cribs'); }
let seed = 20261219; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; const ri = n => Math.floor(rnd() * n);
const lotSub = { C1: 'A1', C2: 'A2' };
function checksAt(lot, Lg, p1, p2) { const js = lotSub[lot] ? X.subsetFor(lotSub[lot], cr, Lg) : allJs; return X.getPrep(0, cr, js, p1, p2).checks; }
function premier(lot, Lg, pred, lt) { for (const [p1, p2] of X.COUPLES) { if (lt && p1 >= p2) continue; if (pred(checksAt(lot, Lg, p1, p2))) return [p1, p2]; } throw new Error('aucun couple ' + lot + ' ' + Lg); }
const eq = v => c => c === v, ge6 = c => c >= 6, nt = c => c >= 2 && c < 6;
const specs = [];
// add(id, lot, alph, sg, couple, steps [[dd, which]] ('p1'/'p2'), flux, extra)
function add(id, lot, alph, sg, couple, steps, flux, extra) { specs.push(Object.assign({ id, lot, alph, sg, p1: couple[0], p2: couple[1], steps, flux }, extra || {})); }
// C1 : t1 L=1, q=p1, d=25, c+p, KRYPTOS, sigma +1 ; t2 L=29, q=p2, d=7, c-p, std, sigma -1 ; t3 L=22, q=p1, d=13 ; t4 non testable
add('C1-t1', 'C1', 'KRY', 1, premier('C1', 1, ge6), [[25, 'p1']], { type: 'AC', L: 1, sig: 1 });
add('C1-t2', 'C1', 'std', -1, premier('C1', 29, eq(6)), [[7, 'p2']], { type: 'AC', L: 29, sig: -1 });
add('C1-t3', 'C1', 'KRY', -1, premier('C1', 22, eq(9)), [[13, 'p1']], { type: 'AC', L: 22, sig: -1 });
add('C1-t4', 'C1', 'std', 1, premier('C1', 33, nt), [[1, 'p2']], { type: 'AC', L: 33, sig: 1 });
// C2
add('C2-t1', 'C2', 'std', -1, premier('C2', 1, eq(12)), [[25, 'p2']], { type: 'AP', L: 1, sig: 1 });
add('C2-t2', 'C2', 'KRY', 1, premier('C2', 5, eq(6)), [[3, 'p1']], { type: 'AP', L: 5, sig: -1 });
add('C2-t3', 'C2', 'std', 1, premier('C2', 3, eq(8)), [[20, 'p1']], { type: 'AP', L: 3, sig: 1 });
add('C2-t4', 'C2', 'KRY', -1, premier('C2', 7, eq(4)), [[2, 'p2']], { type: 'AP', L: 7, sig: -1 });
// C3 : deux pas (p1<p2)
add('C3-t1', 'C3', 'KRY', -1, premier('C3', 0, eq(6), true), [[25, 'p1'], [1, 'p2']], { type: 'NONE' });
add('C3-t2', 'C3', 'std', 1, premier('C3', 0, eq(14), true), [[1, 'p1'], [25, 'p2']], { type: 'NONE' });
add('C3-t3', 'C3', 'KRY', 1, premier('C3', 0, eq(9), true), [[13, 'p1'], [7, 'p2']], { type: 'NONE' });
add('C3-t4', 'C3', 'std', -1, [2, 25], [[4, 'p1'], [9, 'p2']], { type: 'NONE' });
// C4 : fenetres (indices dans la liste dedoublonnee de lib15.loadWindows)
add('C4-t1', 'C4', 'std', -1, premier('C4', 0, eq(6)), [[25, 'p1']], { type: 'WIN', w: 4321, sig: 1 });
add('C4-t2', 'C4', 'KRY', 1, premier('C4', 0, eq(14)), [[1, 'p2']], { type: 'WIN', w: 9999, sig: -1 });
add('C4-t3', 'C4', 'KRY', -1, premier('C4', 0, eq(9)), [[17, 'p2']], { type: 'WIN', w: 17429, sig: 1 });
add('C4-t4', 'C4', 'std', 1, [2, 25], [[5, 'p1']], { type: 'WIN', w: 100, sig: -1 });
// C5 : Gromark
add('C5-t1', 'C5', 'std', -1, [2, 13], [[25, 'p1']], { type: 'GR', rule: 1, primer: [3, 1, 4, 1, 5], sig: 1 });
add('C5-t2', 'C5', 'KRY', 1, premier('C5', 0, eq(6)), [[1, 'p2']], { type: 'GR', rule: 2, primer: [9, 9], sig: -1 });
add('C5-t3', 'C5', 'std', 1, premier('C5', 0, eq(14)), [[12, 'p1']], { type: 'GR', rule: 1, primer: [0, 7], sig: -1 });
add('C5-t4', 'C5', 'KRY', -1, [2, 25], [[7, 'p2']], { type: 'GR', rule: 2, primer: [4, 2, 1], sig: 1 });
const only = process.argv[2];
const GR = X.loadGR(), W = Z.getW();
const lines = [], json = []; let nTest = 0, nTestOk = 0, nAll = 0, nAllOk = 0;
specs.forEach((sp, ix) => {
  if (only && sp.lot !== only) return;
  seed = 20261219 + 977 * ix;
  sp.plain = clairs[ix % clairs.length];
  sp.k1 = Array.from({ length: sp.p1 }, () => ri(26)); sp.k2 = Array.from({ length: sp.p2 }, () => ri(26));
  sp.amorce = Array.from({ length: 100 }, () => ri(26));
  const stepsReal = sp.steps.map(([dd, w]) => [dd, w === 'p1' ? sp.p1 : sp.p2]);
  const spec = { plain: sp.plain, alph: sp.alph, sg: sp.sg, p1: sp.p1, p2: sp.p2, k1: sp.k1, k2: sp.k2, steps: stepsReal, amorce: sp.amorce, flux: Object.assign({}, sp.flux) };
  if (sp.flux.type === 'WIN') spec.flux.win = W.wins[sp.flux.w].s;
  const ct = CH.encrypt(spec);
  const fTrue = 2 * (sp.alph === 'KRY' ? 1 : 0) + (sp.sg === 1 ? 1 : 0);
  const Lg = sp.flux.L || 0, nChecks = checksAt(sp.lot, Lg, sp.p1, sp.p2), testable = nChecks >= 6;
  const gTrue = sp.flux.type === 'GR' ? CH.gromarkSeq(sp.flux.rule, sp.flux.primer, 97).join('') : null;
  const hits = []; const opts = { minRecord: testable ? 6 : 1, minChecks: testable ? 6 : 1, GR };
  if (!testable) opts.couples = [[sp.p1, sp.p2]];
  const t0 = Date.now();
  X.getPrep(-9, cr, allJs, 2, 3); // vide le cache de preps (jeu 0 reutilise ensuite : setId 0)
  const res = Z.scanLot23(sp.lot, set0, [ct], opts, (t, rec) => hits.push(rec));
  let found = null, others = 0; const othersL = [];
  for (const h of hits) {
    let right = h.p1 === sp.p1 && h.p2 === sp.p2 && h.f === fTrue;
    if (right) {
      if (sp.lot === 'C3') right = h.d1 === sp.steps[0][0] && h.d2 === sp.steps[1][0];
      else {
        const qT = sp.steps[0][1] === 'p1' ? sp.p1 : sp.p2;
        right = h.d === sp.steps[0][0] && (h.q === qT) && (sp.lot === 'C0' ? true : h.sg === (sp.flux.sig));
        if (sp.lot === 'C1' || sp.lot === 'C2') right = right && h.Lg === sp.flux.L;
        if (sp.lot === 'C4') right = right && h.w === sp.flux.w;
        if (sp.lot === 'C5') right = right && Array.from(GR.arr.subarray(h.gi * 97, h.gi * 97 + 97)).join('') === gTrue;
      }
    }
    if (right) {
      const rd = Z.readSys23(h, set0, ct, { GR }); let ok = true, fx = 0;
      for (let x = 0; x < 97; x++) if (rd.plain[x] !== '?') { fx++; if (rd.plain[x] !== sp.plain[x]) ok = false; }
      found = { ok, fixes: fx, checks: h.checks, exact: h.checks === nChecks };
    } else { others++; if (othersL.length < 5) othersL.push('(' + h.p1 + ',' + h.p2 + ')' + h.param + (h.f !== fTrue ? ' f' + h.f : '') + ' v' + h.checks); }
  }
  const retrouve = !!(found && found.ok && found.exact);
  nAll++; if (retrouve) nAllOk++; if (testable) { nTest++; if (retrouve) nTestOk++; }
  const desc = JSON.stringify(Object.assign({}, sp.flux, { win: undefined })) + ' pas ' + JSON.stringify(stepsReal);
  lines.push([sp.id, 'couple (' + sp.p1 + ',' + sp.p2 + ')', 'verifs ' + nChecks, testable ? 'TESTABLE' : 'non testable', sp.alph, 'c' + (sp.sg === -1 ? '-' : '+') + 'p', desc,
    'coherent au bon systeme : ' + (found ? 'oui (verifs ' + found.checks + ')' : 'NON'), 'lecture exacte : ' + (found ? (found.ok ? 'oui (' + found.fixes + ' lettres fixees)' : 'NON') : '-'),
    'autres coherents (>= ' + opts.minRecord + ' verifs) : ' + others + (othersL.length ? ' [' + othersL.join(' ') + ']' : ''), ((Date.now() - t0) / 1000).toFixed(1) + ' s', retrouve ? 'RETROUVE' : 'MANQUE'].join(' | '));
  json.push({ id: sp.id, lot: sp.lot, ct, plain: sp.plain, alph: sp.alph, sg: sp.sg, p1: sp.p1, p2: sp.p2, steps: stepsReal, flux: sp.flux, verifs: nChecks });
});
lines.push('TESTABLES retrouves : ' + nTestOk + ' sur ' + nTest + ' ; tous temoins retrouves : ' + nAllOk + ' sur ' + nAll);
fs.writeFileSync(path.join(__dirname, only ? 'temoins23_' + only + '_out.txt' : 'temoins23_out.txt'), lines.join('\n') + '\n');
if (!only) fs.writeFileSync(path.join(__dirname, 'temoins23.json'), JSON.stringify(json, null, 1));
console.log(lines.join('\n'));
