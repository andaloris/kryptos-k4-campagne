// W9-B : fabrique les chiffres temoins plantes du lot B (un temoin juste et un temoin a une lettre connue fausse par sous-test, plus des
// temoins de delta) avec enc9.js, ecrit tem/<id>.txt et tem/liste.tsv (id, solveur, sous-test, fragment de parametres attendu, classe, rang faux).
// Entrees : enc9.js, ../W4-G/clairs.txt, ../W3-P7/alphabets.txt, ../W6-R/textes.txt (via common.js).  Lancer : node mk_temoins.js
// Sorties : tem/<id>.txt, tem/liste.tsv, tem/plans.json.  Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const E9 = require('./enc9.js');
const C = require('./common.js'), L8 = require('./lib8.js');
const D = __dirname;
fs.mkdirSync(path.join(D, 'tem'), { recursive: true });
let seed = 20261216; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (n) => Math.floor(rnd() * n);
const perm = () => { const a = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rk = (n) => Array.from({ length: n }, () => ri(26));
const clairs = fs.readFileSync(path.join(D, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(s => Array.from(s, c => c.charCodeAt(0) - 65));
const CTRL = Array.from(require('./enc.js').CTRL, c => c.charCodeAt(0) - 65); clairs.push(CTRL);
for (const P of clairs) for (const q of C.PAIRS) if (P[q.pos] !== q.p.charCodeAt(0) - 65) throw new Error('clair incompatible avec les lettres connues');
// alphabets mot-cle
const alines = fs.readFileSync(path.join(D, '..', 'W3-P7', 'alphabets.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.trim().split(/\s+/));
function pickAlph(rev) { const [w, a] = alines[ri(alines.length)]; return rev ? { name: w + '~', A: a.split('').reverse().join('') } : { name: w, A: a }; }
const gromark = (primer, n) => { const g = primer.slice(), L = primer.length; while (g.length < n) g.push((g[g.length - L] + g[g.length - L + 1]) % 10); return g; };
const KAs = E9.KAS;
const W = L8.loadWindows();
const winFlux = (w, alpha) => { const s = W.src[w], t = W.texts[s.ti].t; return Array.from({ length: 97 }, (_, i) => E9.ix(alpha, t[s.off + i])); };
const T = ['I', 'II', 'III'];
const out = []; // {id, test, sub, frag, cls, wrong, delta}
function add(id, test, model, z, pi, wrong, frag, sub, cls) {
  let P = clairs[pi].slice(); const rank = wrong === undefined ? -1 : wrong;
  if (rank >= 0) { const pos = C.PAIRS[rank].pos; P[pos] = (P[pos] + 5) % 26; }
  const Cc = E9.enc(model, z, P);
  fs.writeFileSync(path.join(D, 'tem', id + '.txt'), Cc.map(x => String.fromCharCode(65 + x)).join('') + '\n');
  const cl = cls || (rank >= 0 ? 'retrait' : 'base');
  out.push({ id, test, sub, frag, cls: cl, wrong: rank, plain: P.map(x => String.fromCharCode(65 + x)).join(''), clair: clairs[pi].map(x => String.fromCharCode(65 + x)).join('') });
}
const starts = (extra) => [...new Set([0, 7, 14, 21, 34, 41, 48, 55, 63, 69, 76, 83, 90, ...extra])].sort((a, b) => a - b);
// B1
{ const z = { al: 'std', L: 5, kw: rk(5), sigma: perm(), starts: starts([25]) }; add('B1a_ok', 'B1', 'B1a', z, 0, undefined, 'M>W sega0 a=std L=5');
  const z2 = { al: 'KA', L: 4, kw: rk(4), sigma: perm(), starts: starts([]) }; add('B1a_err', 'B1', 'B1a', z2, 1, 15, 'M>W segb0 a=KA L=4');
  const z3 = { al: 'KA', L: 6, kw: rk(6), tau: perm(), form: 'Beau', starts: starts([18, 25]).filter(x => x !== 14 && x !== 21) }; add('B1b_ok', 'B1', 'B1b', z3, 2, undefined, 'W>M sega3 a=KA Beau L=6');
  const z4 = { al: 'std', L: 3, kw: rk(3), tau: perm(), form: 'Vig', starts: starts([]) }; add('B1b_err', 'B1', 'B1b', z4, 3, 6, 'W>M segb0 a=std Vig L=3'); }
// B2
{ let a = pickAlph(false); let z = { A: a.A, p: 11, K: rk(11), sigma: perm() }; add('B2a_ok', 'B2', 'B2a', z, 0, undefined, 'M>QG ' + a.name + ' p=11');
  a = pickAlph(true); z = { A: a.A, p: 8, K: rk(8), sigma: perm() }; add('B2a_err', 'B2', 'B2a', z, 1, 4, 'M>QG ' + a.name + ' p=8');
  a = pickAlph(false); z = { A: a.A, p: 3, K: rk(3), tau: perm(), form: 'Vig' }; add('B2b_ok', 'B2', 'B2b', z, 2, undefined, 'QG>M ' + a.name + ' Vig p=3');
  a = pickAlph(true); z = { A: a.A, p: 4, K: rk(4), tau: perm(), form: 'Beau' }; add('B2b_err', 'B2', 'B2b', z, 3, 18, 'QG>M ' + a.name + ' Beau p=4'); }
// B3
{ const mk = (p) => Array.from({ length: p }, () => perm());
  add('B3a_ok', 'B3', 'B3a', { al: 'std', p: 5, d: 7, alph: mk(5) }, 0, undefined, 'Q>G a=std p=5 d=7');
  add('B3a_err', 'B3', 'B3a', { al: 'KA', p: 4, d: 5, alph: mk(4) }, 1, 3, 'Q>G a=KA p=4 d=5');
  add('B3b_ok', 'B3', 'B3b', { al: 'KA', p: 6, d: 11, alph: mk(6) }, 2, undefined, 'G>Q a=KA p=6 d=11');
  add('B3b_err', 'B3', 'B3b', { al: 'std', p: 3, d: 3, alph: mk(3) }, 3, 20, 'G>Q a=std p=3 d=3');
  // delta : bloc 2 decale de +1
  add('B3a_dl', 'B3', 'B3a', { al: 'std', p: 3, d: 9, alph: mk(3), delta: 1 }, 4, undefined, 'Q>G a=std p=3 d=9', 'Q>G', 'delta');
  // B4
  add('B4_ok', 'B4', 'B4', { al: 'KA', p: 4, L: 7, form: 'diff', alph: mk(4), primer: rk(7) }, 0, undefined, 'a=KA diff L=7 p=4');
  add('B4_err', 'B4', 'B4', { al: 'std', p: 3, L: 3, form: 'sum', alph: mk(3), primer: rk(3) }, 1, 12, 'a=std sum L=3 p=3');
  // B5
  const pr = (s) => Array.from(String(s), Number);
  add('B5a_ok', 'B5', 'B5a', { al: 'std', p: 4, s: 1, alph: mk(4), flux: gromark(pr(31415), 100) }, 0, undefined, 'Q>F a=std s=1 GR31415 p=4');
  add('B5a_err', 'B5', 'B5a', { al: 'KA', p: 3, s: -1, alph: mk(3), flux: gromark(pr(271), 100) }, 1, 5, 'Q>F a=KA s=-1 GR271 p=3');
  add('B5b_ok', 'B5', 'B5b', { al: 'KA', p: 5, s: -1, alph: mk(5), flux: gromark(pr(2718), 100) }, 2, undefined, 'F>Q a=KA s=-1 GR2718 p=5');
  add('B5b_err', 'B5', 'B5b', { al: 'std', p: 3, s: 1, alph: mk(3), flux: gromark(pr(4417), 100) }, 3, 17, 'F>Q a=std s=1 GR4417 p=3');
  // B6 : fenetres de cle courante
  const wsel = [1234, 7777, 15000, 3000];
  add('B6a_ok', 'B6', 'B6a', { al: 'std', p: 4, s: 1, alph: mk(4), flux: winFlux(wsel[0], E9.STD) }, 0, undefined, 'Q>F a=std s=1 ' + W.id(wsel[0]) + ' p=4');
  add('B6a_err', 'B6', 'B6a', { al: 'KA', p: 3, s: -1, alph: mk(3), flux: winFlux(wsel[1], KAs) }, 1, 2, 'Q>F a=KA s=-1 ' + W.id(wsel[1]) + ' p=3');
  add('B6b_ok', 'B6', 'B6b', { al: 'KA', p: 5, s: 1, alph: mk(5), flux: winFlux(wsel[2], KAs) }, 2, undefined, 'F>Q a=KA s=1 ' + W.id(wsel[2]) + ' p=5');
  add('B6b_err', 'B6', 'B6b', { al: 'std', p: 3, s: -1, alph: mk(3), flux: winFlux(wsel[3], E9.STD) }, 3, 22, 'F>Q a=std s=-1 ' + W.id(wsel[3]) + ' p=3'); }
// B7, B8, B9
add('B7_ok', 'B7', 'B7', { al: 'std', form: 'Vig', p: 4, d: 9, K: rk(4), tau: perm() }, 0, undefined, 'G>M a=std Vig p=4 d=9');
add('B7_err', 'B7', 'B7', { al: 'KA', form: 'Beau', p: 3, d: 17, K: rk(3), tau: perm() }, 1, 8, 'G>M a=KA Beau p=3 d=17');
add('B8_ok', 'B8', 'B8', { al: 'std', form: 'sum', L: 3, primer: rk(3), tau: perm() }, 0, undefined, 'AP>M a=std sum L=3');
add('B8_err', 'B8', 'B8', { al: 'KA', form: 'diff', L: 2, primer: rk(2), tau: perm() }, 1, 10, 'AP>M a=KA diff L=2');
add('B9_ok', 'B9', 'B9', { al: 'KA', form: 'Vig', L: 2, primer: rk(2), tau: perm() }, 0, undefined, 'AC>M a=KA Vig L=2');
add('B9_err', 'B9', 'B9', { al: 'std', form: 'Var', L: 5, primer: rk(5), tau: perm() }, 1, 7, 'AC>M a=std Var L=5');
// B10 .. B15 (QG)
{ let a;
  a = pickAlph(false); add('B10_ok', 'B10', 'B10', { type: 1, A: a.A, form: 'Vig', p: 9, d: 4, K: rk(9) }, 0, undefined, 'G+QG II ' + a.name + ' Vig p=9 d=4');
  a = pickAlph(true); add('B10_err', 'B10', 'B10', { type: 2, A: a.A, form: 'Beau', p: 7, d: 12, K: rk(7) }, 1, 14, 'G+QG III ' + a.name + ' Beau p=7 d=12');
  a = pickAlph(false); add('B10_dl', 'B10', 'B10', { type: 0, A: a.A, form: 'Vig', p: 8, d: 6, K: rk(8), delta: 1 }, 2, undefined, 'G+QG I ' + a.name + ' Vig p=8 d=6', 'G+QG', 'delta');
  a = pickAlph(false); add('B11_ok', 'B11', 'B11', { type: 2, A: a.A, form: 'Vig', al: 'std', acform: 'Vig', L: 5, p: 6, K: rk(6), primer: rk(5) }, 0, undefined, 'AP>QG III ' + a.name + ' Vig a=std Vig L=5 p=6');
  a = pickAlph(false); add('B11_err', 'B11', 'B11', { type: 0, A: a.A, form: 'Beau', al: 'KA', acform: 'Var', L: 2, p: 5, K: rk(5), primer: rk(2) }, 1, 4, 'AP>QG I ' + a.name + ' Beau a=KA Var L=2 p=5');
  a = pickAlph(false); add('B12a_ok', 'B12a', 'B12a', { type: 1, A: a.A, form: 'Vig', al: 'KA', acform: 'Beau', L: 6, p: 8, K: rk(8), primer: rk(6) }, 2, undefined, 'QG>AC II ' + a.name + ' Vig a=KA Beau L=6 p=8');
  a = pickAlph(true); add('B12a_err', 'B12a', 'B12a', { type: 2, A: a.A, form: 'Beau', al: 'std', acform: 'Var', L: 3, p: 7, K: rk(7), primer: rk(3) }, 3, 16, 'QG>AC III ' + a.name + ' Beau a=std Var L=3 p=7');
  a = pickAlph(false); add('B12b_ok', 'B12b', 'B12b', { type: 2, A: a.A, form: 'Vig', acform: 'Vig', L: 4, p: 7, K: rk(7), primer: rk(4) }, 4, undefined, 'AC>QG III ' + a.name + ' sign=-1 L=4 p=7');
  a = pickAlph(false); add('B12b_err', 'B12b', 'B12b', { type: 0, A: a.A, form: 'Beau', acform: 'Vig', L: 9, p: 5, K: rk(5), primer: rk(9) }, 0, 18, 'AC>QG I ' + a.name + ' sign=1 L=9 p=5');
  const pr = (s) => Array.from(String(s), Number);
  a = pickAlph(false); add('B13_ok', 'B13', 'B13', { type: 2, A: a.A, form: 'Vig', p: 10, s: 1, K: rk(10), flux: gromark(pr(2718), 100) }, 1, undefined, 'GR+QG III ' + a.name + ' Vig p=10 s=1 GR2718');
  a = pickAlph(true); add('B13_err', 'B13', 'B13', { type: 0, A: a.A, form: 'Beau', p: 8, s: -1, K: rk(8), flux: gromark(pr(4417), 100) }, 2, 11, 'GR+QG I ' + a.name + ' Beau p=8 s=-1 GR4417');
  a = pickAlph(false); add('B13_dl', 'B13', 'B13', { type: 1, A: a.A, form: 'Vig', p: 9, s: 1, K: rk(9), flux: gromark(pr(31415), 100), delta: -1 }, 3, undefined, 'GR+QG II ' + a.name + ' Vig p=9 s=1 GR31415', 'GR+QG', 'delta');
  a = pickAlph(false); add('B14_ok', 'B14', 'B14', { type: 2, A: a.A, form: 'Vig', p: 8, s: 1, K: rk(8), flux: winFlux(4321, E9.STD), w: 4321, al: 'std' }, 4, undefined, 'RK+QG III ' + a.name + ' Vig a=std s=1 ' + W.id(4321) + ' p=8');
  a = pickAlph(false); add('B14_err', 'B14', 'B14', { type: 1, A: a.A, form: 'Beau', p: 11, s: -1, K: rk(11), flux: winFlux(9876, KAs), w: 9876, al: 'KA' }, 0, 9, 'RK+QG II ' + a.name + ' Beau a=KA s=-1 ' + W.id(9876) + ' p=11');
  a = pickAlph(false); add('B15_ok', 'B15', 'B15', { type: 2, A: a.A, form: 'Vig', p: 9, s: 1, K: rk(9), digits: Array.from({ length: 97 }, () => ri(10)) }, 1, undefined, 'QG+N III ' + a.name + ' Vig p=9');
  a = pickAlph(false); add('B15_err', 'B15', 'B15', { type: 1, A: a.A, form: 'Beau', p: 7, s: 1, K: rk(7), digits: Array.from({ length: 97 }, () => ri(10)) }, 2, 13, 'QG+N II ' + a.name + ' Beau p=7'); }
fs.writeFileSync(path.join(D, 'tem', 'liste.tsv'), out.map(o => [o.id, o.test, o.sub, o.frag, o.cls, o.wrong, o.plain].join('\t')).join('\n') + '\n');
console.log(out.length + ' temoins ecrits');
