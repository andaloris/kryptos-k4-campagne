// W27-B temoins27.js : TEMOINS PLANTES E75 sous lettre perdue/ajoutee. Chiffre avec chiffreur27.js (code separe), lance le solveur FINAL (lib27.scanLot27 / readSys27) sur le seul texte temoin, jeu 25 (delta -1) ou 26 (delta +1).
// Hypothese : voir plan.md. Retrouve = le solveur declare coherent le VRAI systeme (couple, L, configuration de g [C1], q, d, signe, flux f) avec le nombre de verifications ATTENDU (calcule par chiffreur27.expectedChecks, union-find a part)
//   ET la lecture directe redonne le clair vrai aux indices fixes. Couples : choisis par la regle (premier couple de l'ordre (p1,p2) avec la condition de verifications), calculee par le code a part.
// Usage : node temoins27.js [lot] [sortie]   Entrees : ../W4-G/clairs.txt, lib27.js, chiffreur27.js. Sorties : temoins27_out.txt (ou argument), temoins27.json
'use strict';
const fs = require('fs'), path = require('path');
const CH = require('./chiffreur27.js'), Z = require('./lib27.js'), X = Z.X;
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
for (const c of clairs) if (c.length !== 97) throw new Error('clair != 97');
const COUPLES = []; const gcd = (a, b) => b ? gcd(b, a % b) : a; for (let a = 2; a <= 26; a++) for (let b = a; b <= 26; b++) if (a / gcd(a, b) * b > 24) COUPLES.push([a, b]);
let seed = 20261220; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; const ri = n => Math.floor(rnd() * n);
function chk(lot, delta, L, g, p1, p2) { return CH.expectedChecks(CH.equations(lot, delta, L, g), p1, p2); }
function premier(lot, delta, L, g, pred, lt) { for (const [p1, p2] of COUPLES) { if (lt && p1 >= p2) continue; if (pred(chk(lot, delta, L, g, p1, p2))) return [p1, p2]; } throw new Error('aucun couple ' + lot + ' ' + L); }
const eq = v => c => c === v, ge6 = c => c >= 6, nt = c => c >= 2 && c < 6;
const specs = [];
function add(id, lot, delta, g, alph, sg, couple, steps, flux, ci) { specs.push({ id, lot, delta, g, alph, sg, p1: couple[0], p2: couple[1], steps, flux, ci }); }
for (const delta of [-1, 1]) {
  const tag = delta === 1 ? 'P' : 'M', gHi = delta === 1 ? 63 : 62, gMid = delta === 1 ? 47 : 46;
  // C1 : bord g bas / bord g haut / g entre les sources lues par le second mot (L = 22 : sources 40..52) / L = 1 et L = 96-ish
  add('C1-' + tag + '1', 'C1', delta, 34, 'KRY', 1, premier('C1', delta, 1, 34, ge6), [[25, 'p1']], { type: 'AC', L: 1, sig: 1 }, 0);
  add('C1-' + tag + '2', 'C1', delta, gHi, 'std', -1, premier('C1', delta, 29, gHi, eq(6)), [[7, 'p2']], { type: 'AC', L: 29, sig: -1 }, 1);
  add('C1-' + tag + '3', 'C1', delta, gMid, 'KRY', -1, premier('C1', delta, 22, gMid, ge6), [[13, 'p1']], { type: 'AC', L: 22, sig: -1 }, 2);
  add('C1-' + tag + '4', 'C1', delta, 50, 'std', 1, premier('C1', delta, 14, 50, ge6), [[1, 'p2']], { type: 'AC', L: 14, sig: 1 }, 3);
  // C2 (indep. de g) : L = 1, L = 5 et un decalage entre les deux mots (x - L dans le premier mot)
  add('C2-' + tag + '1', 'C2', delta, 0, 'std', -1, premier('C2', delta, 1, 0, ge6), [[25, 'p2']], { type: 'AP', L: 1, sig: 1 }, 4);
  add('C2-' + tag + '2', 'C2', delta, 0, 'KRY', 1, premier('C2', delta, 5, 0, ge6), [[3, 'p1']], { type: 'AP', L: 5, sig: -1 }, 5);
  add('C2-' + tag + '3', 'C2', delta, 0, 'KRY', -1, premier('C2', delta, 3, 0, ge6), [[2, 'p2']], { type: 'AP', L: 3, sig: -1 }, 6);
  // C3
  add('C3-' + tag + '1', 'C3', delta, 0, 'KRY', -1, premier('C3', delta, 0, 0, eq(6), true), [[25, 'p1'], [1, 'p2']], { type: 'NONE' }, 7);
  add('C3-' + tag + '2', 'C3', delta, 0, 'std', 1, premier('C3', delta, 0, 0, eq(14), true), [[1, 'p1'], [25, 'p2']], { type: 'NONE' }, 8);
  add('C3-' + tag + '3', 'C3', delta, 0, 'KRY', 1, premier('C3', delta, 0, 0, eq(9), true), [[13, 'p1'], [7, 'p2']], { type: 'NONE' }, 9);
  // C4
  add('C4-' + tag + '1', 'C4', delta, 0, 'std', -1, premier('C4', delta, 0, 0, eq(6)), [[25, 'p1']], { type: 'WIN', w: 4321, sig: 1 }, 10);
  add('C4-' + tag + '2', 'C4', delta, 0, 'KRY', 1, premier('C4', delta, 0, 0, eq(14)), [[1, 'p2']], { type: 'WIN', w: 17429, sig: -1 }, 11);
  add('C4-' + tag + '3', 'C4', delta, 0, 'KRY', -1, premier('C4', delta, 0, 0, eq(9)), [[17, 'p2']], { type: 'WIN', w: 0, sig: 1 }, 12);
  // C5
  add('C5-' + tag + '1', 'C5', delta, 0, 'std', -1, [2, 13], [[25, 'p1']], { type: 'GR', rule: 1, primer: [3, 1, 4, 1, 5], sig: 1 }, 13);
  add('C5-' + tag + '2', 'C5', delta, 0, 'KRY', 1, premier('C5', delta, 0, 0, eq(6)), [[1, 'p2']], { type: 'GR', rule: 2, primer: [9, 9], sig: -1 }, 14);
  add('C5-' + tag + '3', 'C5', delta, 0, 'std', 1, premier('C5', delta, 0, 0, eq(14)), [[12, 'p1']], { type: 'GR', rule: 1, primer: [0, 7], sig: -1 }, 15);
}
const only = process.argv[2] && process.argv[2] !== '-' ? process.argv[2] : null, outName = process.argv[3] || (only ? 'temoins27_' + only + '_out.txt' : 'temoins27_out.txt');
const GR = X.loadGR(), W = Z.getW();
const lines = [], json = []; let nTest = 0, nTestOk = 0, nAll = 0, nAllOk = 0;
specs.forEach((sp, ix) => {
  if (only && sp.lot !== only) return;
  seed = 20261220 + 977 * ix;
  const set = X.J.sets[sp.delta === -1 ? 25 : 26];
  sp.plain = clairs[sp.ci % clairs.length];
  sp.k1 = Array.from({ length: sp.p1 }, () => ri(26)); sp.k2 = Array.from({ length: sp.p2 }, () => ri(26)); sp.amorce = Array.from({ length: 100 }, () => ri(26));
  const stepsReal = sp.steps.map(([dd, w]) => [dd, w === 'p1' ? sp.p1 : sp.p2]);
  const spec = { plain: sp.plain, delta: sp.delta, alph: sp.alph, sg: sp.sg, p1: sp.p1, p2: sp.p2, k1: sp.k1, k2: sp.k2, steps: stepsReal, amorce: sp.amorce, flux: Object.assign({}, sp.flux) };
  if (sp.flux.type === 'WIN') spec.flux.win = W.wins[sp.flux.w].s;
  const enc = CH.encryptTrue(spec), filler = 'ZXQJKV'[ri(6)], gg = sp.lot === 'C1' ? sp.g : 40;
  const ct = CH.engrave(enc.trueC, sp.delta, gg, filler);
  if (ct.length !== 97) throw new Error('longueur ' + ct.length);
  const fTrue = 2 * (sp.alph === 'KRY' ? 1 : 0) + (sp.sg === 1 ? 1 : 0);
  const Lg = sp.flux.L || 0, nChecks = chk(sp.lot, sp.delta, Lg, sp.g, sp.p1, sp.p2), testable = nChecks >= 6;
  const gTrue = sp.flux.type === 'GR' ? CH.gromarkSeq(sp.flux.rule, sp.flux.primer, 98).slice(0, 97).join('') : null;
  const expSrc = sp.lot === 'C1' ? X.cribs(set).map(e => CH.srcIdx(e.idx - Lg, sp.delta, sp.g)).join(',') : null;
  const hits = []; const opts = { minRecord: testable ? 6 : 1, minChecks: testable ? 6 : 1, GR };
  if (!testable) opts.couples = [[sp.p1, sp.p2]];
  const t0 = Date.now();
  const res = Z.scanLot27(sp.lot, set, [ct], opts, (t, rec) => hits.push(rec));
  let found = null, others = 0; const othersL = [];
  for (const h of hits) {
    let right = h.p1 === sp.p1 && h.p2 === sp.p2 && h.f === fTrue;
    if (right) {
      if (sp.lot === 'C3') right = h.d1 === sp.steps[0][0] && h.d2 === sp.steps[1][0];
      else {
        const qT = sp.steps[0][1] === 'p1' ? sp.p1 : sp.p2;
        right = h.d === sp.steps[0][0] && h.q === qT && h.sg === sp.flux.sig;
        if (sp.lot === 'C1' || sp.lot === 'C2') right = right && h.Lg === sp.flux.L;
        if (sp.lot === 'C1') right = right && Array.from(h.src).join(',') === expSrc;
        if (sp.lot === 'C4') right = right && h.w === sp.flux.w;
        if (sp.lot === 'C5') right = right && Array.from(GR.arr.subarray(h.gi * 97, h.gi * 97 + 97)).join('') === gTrue;
      }
    }
    if (right) {
      const rd = Z.readSys27(h, set, ct, { GR }); let ok = true, fx = 0;
      for (let x = 0; x < rd.plain.length; x++) if (rd.plain[x] !== '?') { fx++; if (rd.plain[x] !== enc.trueP[x]) ok = false; }
      found = { ok, fixes: fx, checks: h.checks, exact: h.checks === nChecks };
    } else { others++; if (othersL.length < 5) othersL.push('(' + h.p1 + ',' + h.p2 + ')' + h.param + (h.f !== fTrue ? ' f' + h.f : '') + ' v' + h.checks); }
  }
  const retrouve = !!(found && found.ok && found.exact);
  nAll++; if (retrouve) nAllOk++; if (testable) { nTest++; if (retrouve) nTestOk++; }
  const desc = JSON.stringify(Object.assign({}, sp.flux, { win: undefined })) + ' pas ' + JSON.stringify(stepsReal) + (sp.lot === 'C1' ? ' g=' + sp.g : '');
  lines.push([sp.id, 'delta ' + (sp.delta > 0 ? '+1' : '-1'), 'couple (' + sp.p1 + ',' + sp.p2 + ')', 'verifs attendues ' + nChecks, testable ? 'TESTABLE' : 'non testable', sp.alph, 'c' + (sp.sg === -1 ? '-' : '+') + 'p', desc,
    'coherent au bon systeme : ' + (found ? 'oui (verifs ' + found.checks + ')' : 'NON'), 'lecture exacte : ' + (found ? (found.ok ? 'oui (' + found.fixes + ' lettres fixees)' : 'NON') : '-'),
    'autres coherents (>= ' + opts.minRecord + ') : ' + others + (othersL.length ? ' [' + othersL.join(' ') + ']' : ''), ((Date.now() - t0) / 1000).toFixed(1) + ' s', retrouve ? 'RETROUVE' : 'MANQUE'].join(' | '));
  json.push({ id: sp.id, lot: sp.lot, delta: sp.delta, g: sp.g, ct, plainTrue: enc.trueP, alph: sp.alph, sg: sp.sg, p1: sp.p1, p2: sp.p2, steps: stepsReal, flux: sp.flux, verifs: nChecks });
});
lines.push('TESTABLES retrouves : ' + nTestOk + ' sur ' + nTest + ' ; tous temoins retrouves : ' + nAllOk + ' sur ' + nAll);
fs.writeFileSync(path.join(__dirname, outName), lines.join('\n') + '\n');
if (!only) fs.writeFileSync(path.join(__dirname, 'temoins27.json'), JSON.stringify(json, null, 1));
console.log(lines.join('\n'));
