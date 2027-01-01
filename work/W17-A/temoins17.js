// W17-A temoins17.js : TEMOINS PLANTES. Chiffre avec chiffreur17.js (code separe), puis lance le solveur FINAL (lib17.scanLot / readSys) sur le seul texte temoin.
// Hypothese : voir plan.md. Un temoin est RETROUVE si le solveur le declare coherent au bon (couple, parametre, flux, signe) ET si la lecture directe
//   redonne le clair exact a toutes les positions fixees. Les temoins non testables (< 6 verifications) sont coherents d'office : verifies, mais declares comme tels.
// Les couples « au bord » sont choisis par regle sur le tableau sans texte (premier couple de l'ordre (p1,p2) a un nombre donne de verifications).
// Usage : node temoins17.js        Entrees : ../W4-G/clairs.txt, lib17.js, chiffreur17.js.   Sorties : temoins17.json, temoins17_out.txt
'use strict';
const fs = require('fs'), path = require('path');
const X = require('./lib17.js'), CH = require('./chiffreur17.js');
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const set0 = X.J.sets[0], cr = X.cribs(set0);
let seed = 20261218; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; const ri = n => Math.floor(rnd() * n);
function checksAt(lot, Lg, p1, p2) { const js = X.subsetFor(lot, cr, Lg); return X.getPrep(0, cr, js, p1, p2).checks; }
function premier(lot, Lg, pred) { for (const [p1, p2] of X.COUPLES) if (pred(checksAt(lot, Lg, p1, p2))) return [p1, p2]; throw new Error('aucun couple ' + lot + ' ' + Lg); }
const eq = v => c => c === v, ge6 = c => c >= 6;
const specs = [];
function add(id, lot, alph, sg, couple, flux, extra) { specs.push(Object.assign({ id, lot, alph, sg, p1: couple[0], p2: couple[1], flux }, extra || {})); }
// A1
add('A1-t1', 'A1', 'KRY', 1, [2, 13], { type: 'AC', L: 1, sig: 1 });
add('A1-t2', 'A1', 'std', -1, premier('A1', 29, eq(6)), { type: 'AC', L: 29, sig: -1 });
add('A1-t3', 'A1', 'KRY', -1, premier('A1', 22, eq(9)), { type: 'AC', L: 22, sig: -1 });
add('A1-t4', 'A1', 'std', 1, premier('A1', 33, c => c >= 2 && c < 6), { type: 'AC', L: 33, sig: 1 });          // non testable
// A2
add('A2-t1', 'A2', 'std', -1, premier('A2', 1, eq(12)), { type: 'AP', L: 1, sig: 1 });
add('A2-t2', 'A2', 'KRY', 1, premier('A2', 5, eq(6)), { type: 'AP', L: 5, sig: -1 });
add('A2-t3', 'A2', 'std', 1, premier('A2', 3, eq(8)), { type: 'AP', L: 3, sig: 1 });
add('A2-t4', 'A2', 'KRY', -1, premier('A2', 7, eq(4)), { type: 'AP', L: 7, sig: -1 }); // non testable
// A3
add('A3-t1', 'A3', 'KRY', -1, [2, 13], { type: 'G', q: 2, dd: 7 });
{ const c = premier('A3', 0, eq(6)); add('A3-t2', 'A3', 'std', 1, c, { type: 'G', q: c[1], dd: 25 }); }
{ const c = premier('A3', 0, eq(14)); add('A3-t3', 'A3', 'KRY', 1, c, { type: 'G', q: c[0], dd: 1 }); }
add('A3-t4', 'A3', 'std', -1, [2, 25], { type: 'G', q: 25, dd: 13 });            // non testable (3 verifications)
// A4
add('A4-t1', 'A4', 'std', -1, [2, 13], { type: 'GR', rule: 1, primer: [3, 1, 4, 1, 5], sig: 1 });
add('A4-t2', 'A4', 'KRY', 1, premier('A4', 0, eq(6)), { type: 'GR', rule: 2, primer: [9, 9], sig: -1 });
add('A4-t3', 'A4', 'std', 1, premier('A4', 0, eq(14)), { type: 'GR', rule: 1, primer: [0, 7], sig: -1 });
add('A4-t4', 'A4', 'KRY', -1, [2, 25], { type: 'GR', rule: 2, primer: [4, 2, 1], sig: 1 }); // non testable
const only = process.argv[2]; // option : un seul lot (A1..A4)
const GR = X.loadGR();
const lines = [], json = [];
let nTest = 0, nTestOk = 0;
specs.forEach((sp, ix) => {
  if (only && sp.lot !== only) return;
  seed = 20261218 + 977 * ix; // graine propre a chaque temoin (meme resultat avec ou sans filtre de lot)
  sp.plain = clairs[ix % clairs.length];
  sp.k1 = Array.from({ length: sp.p1 }, () => ri(26)); sp.k2 = Array.from({ length: sp.p2 }, () => ri(26));
  sp.amorce = Array.from({ length: 100 }, () => ri(26));
  const ct = CH.encrypt(sp);
  const fTrue = 2 * (sp.alph === 'KRY' ? 1 : 0) + (sp.sg === 1 ? 1 : 0);
  const Lg = sp.flux.L, nChecks = sp.lot === 'A3' || sp.lot === 'A4' ? checksAt('A3', 0, sp.p1, sp.p2) : checksAt(sp.lot, Lg, sp.p1, sp.p2);
  const testable = nChecks >= 6;
  const trueParam = sp.lot === 'A3' ? 'q' + sp.flux.q + 'd' + sp.flux.dd : (sp.lot === 'A4' ? null : 'L' + Lg);
  const gTrue = sp.lot === 'A4' ? CH.gromarkSeq(sp.flux.rule, sp.flux.primer, 97).join('') : null;
  const hits = [];
  const opts = { minRecord: testable ? 6 : 1, GR };
  if (!testable) opts.couples = [[sp.p1, sp.p2]];
  const t0 = Date.now();
  const res = X.scanLot(sp.lot, set0, [ct], opts, (t, rec) => hits.push(rec));
  let found = null, others = 0; const othersL = [];
  for (const h of hits) {
    const right = h.p1 === sp.p1 && h.p2 === sp.p2 && h.f === fTrue && h.sg === (sp.lot === 'A3' ? 1 : sp.flux.sig) &&
      (sp.lot === 'A4' ? GR.arr.subarray(h.gi * 97, h.gi * 97 + 97).join('') === gTrue.slice(0, 97).split('').join('') || Array.from(GR.arr.subarray(h.gi * 97, h.gi * 97 + 97)).join('') === CH.gromarkSeq(sp.flux.rule, sp.flux.primer, 97).join('') : h.param === trueParam);
    if (right) {
      const rd = X.readSys(h, set0, ct, GR); let ok = true, fx = 0;
      for (let x = 0; x < 97; x++) if (rd.plain[x] !== '?') { fx++; if (rd.plain[x] !== sp.plain[x]) ok = false; }
      found = { ok, fixes: fx, checks: h.checks };
    } else { others++; if (othersL.length < 6) othersL.push('(' + h.p1 + ',' + h.p2 + ')' + h.param + (h.f !== fTrue ? ' f' + h.f : '') + (h.sg === -1 ? ' s-' : '') + ' v' + h.checks); }
  }
  const retrouve = found && found.ok;
  if (testable) { nTest++; if (retrouve) nTestOk++; }
  lines.push([sp.id, 'couple (' + sp.p1 + ',' + sp.p2 + ')', 'verifs ' + nChecks, testable ? 'TESTABLE' : 'non testable', sp.alph, 'c' + (sp.sg === -1 ? '-' : '+') + 'p', JSON.stringify(sp.flux),
    'coherent au bon systeme : ' + (found ? 'oui' : 'NON'), 'lecture exacte : ' + (found ? (found.ok ? 'oui (' + found.fixes + ' lettres fixees)' : 'NON') : '-'),
    'autres systemes coherents (>= ' + opts.minRecord + ' verifs) : ' + others + (othersL.length ? ' [' + othersL.join(' ') + ']' : ''), ((Date.now() - t0) / 1000).toFixed(1) + ' s', retrouve ? 'RETROUVE' : 'MANQUE', 'k1=' + sp.k1.join(',')].join(' | '));
  json.push({ k1: sp.k1, k2: sp.k2, id: sp.id, lot: sp.lot, ct, plain: sp.plain, alph: sp.alph, sg: sp.sg, p1: sp.p1, p2: sp.p2, flux: sp.flux, verifs: nChecks });
});
lines.push('TESTABLES retrouves : ' + nTestOk + ' sur ' + nTest);
fs.writeFileSync(path.join(__dirname, only ? 'temoins17_' + only + '_out.txt' : 'temoins17_out.txt'), lines.join('\n') + '\n');
if (!only) fs.writeFileSync(path.join(__dirname, 'temoins17.json'), JSON.stringify(json, null, 1));
console.log(lines.join('\n'));
