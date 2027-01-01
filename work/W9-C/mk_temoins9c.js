// W9-C : fabrique les chiffres temoins plantes pour les 9 modeles du lot A2 (B1 {G,GR} ... B9 {RK,GRID}).
// Le chiffreur est enc9c.js ; le flux Gromark (implementation propre, ici) et la lecture des textes de cle courante (ici) sont ecrits a part de ext.js.
// Pour chaque modele : un temoin juste (retrouve au jeu de base), un temoin dont la lettre CLAIRE connue a une position est fausse (retrouve
//   au jeu qui retire cette position), un temoin decale (indice de cle du bloc 2 + ou - 1).
// Sorties : temoins/<nom>.txt (97 lettres), temoins/liste.tsv : nom, modele, ids attendus (|), alphabets, classe attendue, flux attendu(s).
// Lancer : node mk_temoins9c.js     Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./enc9c.js'); const C = require('./common.js');
const dir = path.join(__dirname, 'temoins'); fs.mkdirSync(dir, { recursive: true });
let sd = 16122027; const rnd = (n) => { sd ^= sd << 13; sd >>>= 0; sd ^= sd >>> 17; sd ^= sd << 5; sd >>>= 0; return sd % n; };
const key = (n) => Array.from({ length: n }, () => rnd(26));
const lst = [];
const rankOf = (pos) => C.PAIRS.findIndex(q => q.pos === pos);
const FN = { '1,1': 'Vig', '-1,1': 'Beau', '1,-1': 'Var' };
const fnm = (f) => FN[f.join(',')];
// flux Gromark (ecrit ici, independamment de ext.js)
function grom(rule, primer) { const g = primer.slice(); const L = primer.length; for (let i = L; i < 100; i++) g[i] = rule === 1 ? (g[i - L] + g[i - L + 1]) % 10 : (g[i - 1] + g[i - L]) % 10; return g; }
// textes de cle courante (lecture independante)
const TX = fs.readFileSync(path.join(__dirname, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/).map(l => l.split('\t')).filter(f => f.length >= 2).map(f => ({ name: f[0], t: f[1].replace(/[^A-Z]/g, '') })).filter(x => x.t.length >= 97);
function wIdx(one, s0) {
  const a = new Array(97).fill(-1), i0 = 21 - s0;
  const words = one ? [[21, 13, i0], [63, 6, 0], [69, 5, 0]] : [[21, 4, i0], [25, 9, 0], [63, 6, 0], [69, 5, 0]];
  for (const [p, n, st] of words) for (let t = 0; t < n; t++) a[p + t] = st + t;
  for (let j = 0; j < 97; j++) if (a[j] < 0) a[j] = (j >= 21 - i0 && j < 21) ? j - (21 - i0) : rnd(7);
  return a;
}
const G = (p, d, form) => ({ type: 'G', key: key(p), d, form });
const W = (L, one, s0, form) => ({ type: 'W', key: key(L), idx: wIdx(one, s0), form });
const GR = (w, o, form) => ({ type: 'GRID', w, o, a: key(w), b: key(Math.floor((100 + o) / w) + 3), form });
const AP = (L, form) => ({ type: 'AP', L, primer: key(L), form });
const GS = (rule, primer, form) => ({ type: 'GR', g: grom(rule, primer), form, id: 'GR' + rule + '_' + primer.join('') });
const RKs = (ti, off, aK, form) => ({ type: 'RK', aK, text: TX[ti].t, off, form, id: TX[ti].name + '@' + off });
const wid = (L, one, s0) => `W(L${L},${one ? 'mot1' : 'mots2'},s${s0})`;
const sgn = (v) => v > 0 ? '+' : '-';
// pour 'XF' (externe d'abord, libre ensuite) : C = sF*(sX*x + eX*g) + eF*k  =>  S = sF*sX, E = sF*eX
const seXF = (fX, fF) => 'S' + sgn(fF[0] * fX[0]) + 'E' + sgn(fF[0] * fX[1]);
const seFX = (fF, fX) => 'S' + sgn(fF[0] * fX[0]) + 'E' + sgn(fX[1]);
function plant(name, model, ids, aP, aC, stages, cls, streamIds, delta = 0, wrongPos = -1, wshift = 0, aK = '') {
  let P = E.CTRL;
  if (wrongPos >= 0) { const l = P[wrongPos], nl = wshift ? E.ALPH[aP][(E.ALPH[aP].indexOf(l) + wshift) % 26] : String.fromCharCode(65 + (l.charCodeAt(0) - 65 + 1 + rnd(24)) % 26); P = P.slice(0, wrongPos) + nl + P.slice(wrongPos + 1); }
  const c = E.encrypt(P, aP, aC, stages, delta);
  fs.writeFileSync(path.join(dir, name + '.txt'), c + '\n');
  lst.push([name, model, ids, aP + '/' + aC + (aK ? '/' + aK : ''), wrongPos >= 0 ? 'retrait:' + rankOf(wrongPos) : cls, streamIds, 'delta=' + delta, 'faute@' + wrongPos].join('\t'));
}
// ---- modeles a flux GR ou RK avec un etage libre (ordre FX) ou (XF)
function lib(model, name, kindFree, free, fForm, ext, xForm, order, aP, aC, cls, delta, wrongPos, wshift) {
  free.form = fnm(fForm); ext.form = fnm(xForm);
  const se = order === 'FX' ? seFX(fForm, xForm) : seXF(xForm, fForm);
  const tag = (ext.type === 'GR' ? 'GR' : 'RK');
  const idFree = free.type === 'G' ? `G${free.key.length}` : free.type === 'W' ? free.__id : `GRID(w${free.w},o${free.o})`;
  const ids = idFree + '+' + tag + ' ' + se;
  const stages = order === 'FX' ? [free, ext] : [ext, free];
  plant(name, model, ids, aP, aC, stages, cls, ext.id, delta, wrongPos, wshift, ext.type === 'RK' ? ext.aK : '');
}
const V1 = [1, 1], V2 = [-1, 1], V3 = [1, -1];
// B1 {G,GR}
lib('B1', 'B1a', 'G', G(5, 4, 'Vig'), V1, GS(1, [4, 7, 1, 3], 'Vig'), V2, 'FX', 'std', 'KA', 'base', 0, -1, 0);
lib('B1', 'B1b', 'G', G(6, 3, 'Vig'), V1, GS(2, [5, 0, 8, 2, 6], 'Vig'), V3, 'XF', 'KA', 'std', 'base', 0, 31, 0);
lib('B1', 'B1c', 'G', G(4, 2, 'Vig'), V2, GS(1, [9, 3, 6], 'Vig'), V1, 'FX', 'std', 'std', 'delta:1', 1, -1, 0);
// B2 {G,RK}
lib('B2', 'B2a', 'G', G(5, 3, 'Vig'), V1, RKs(2, 40, 'KA', 'Vig'), V1, 'FX', 'std', 'KA', 'base', 0, -1, 0);
lib('B2', 'B2b', 'G', G(7, 5, 'Vig'), V2, RKs(5, 12, 'std', 'Vig'), V3, 'XF', 'KA', 'KA', 'base', 0, 66, 0);
lib('B2', 'B2c', 'G', G(4, 6, 'Vig'), V1, RKs(9, 100, 'std', 'Vig'), V2, 'FX', 'std', 'std', 'delta:-1', -1, -1, 0);
// B6 {GR,W}
{ const mk = (L, one, s) => { const w = W(L, one, s, 'Vig'); w.__id = wid(L, one, s); return w; };
  lib('B6', 'B6a', 'W', mk(3, 0, 9), V1, GS(1, [2, 6], 'Vig'), V1, 'FX', 'std', 'KA', 'base', 0, -1, 0);
  lib('B6', 'B6b', 'W', mk(2, 1, 4), V1, GS(2, [7, 1, 3, 3], 'Vig'), V3, 'XF', 'KA', 'KA', 'base', 0, 25, 0);
  lib('B6', 'B6c', 'W', mk(4, 0, 6), V2, GS(1, [8, 1, 2, 5, 9], 'Vig'), V2, 'FX', 'std', 'std', 'delta:1', 1, -1, 0);
  // B8 {RK,W}
  lib('B8', 'B8a', 'W', mk(3, 1, 8), V1, RKs(3, 7, 'std', 'Vig'), V1, 'FX', 'KA', 'std', 'base', 0, -1, 0);
  lib('B8', 'B8b', 'W', mk(2, 0, 11), V2, RKs(11, 50, 'KA', 'Vig'), V3, 'XF', 'std', 'KA', 'base', 0, 68, 0);
  lib('B8', 'B8c', 'W', mk(5, 0, 3), V1, RKs(14, 3, 'KA', 'Vig'), V2, 'FX', 'KA', 'KA', 'delta:-1', -1, -1, 0); }
// B7 {GR,GRID}
lib('B7', 'B7a', 'GRID', GR(6, 2, 'Vig'), V1, GS(1, [3, 9, 4, 0], 'Vig'), V2, 'FX', 'std', 'std', 'base', 0, -1, 0);
lib('B7', 'B7b', 'GRID', GR(5, 1, 'Vig'), V2, GS(2, [6, 2, 7], 'Vig'), V1, 'XF', 'KA', 'std', 'base', 0, 29, 0);
lib('B7', 'B7c', 'GRID', GR(4, 3, 'Vig'), V1, GS(1, [1, 8, 5, 5, 7], 'Vig'), V3, 'FX', 'std', 'KA', 'delta:1', 1, -1, 0);
// B9 {RK,GRID}
lib('B9', 'B9a', 'GRID', GR(5, 0, 'Vig'), V1, RKs(6, 21, 'KA', 'Vig'), V1, 'FX', 'std', 'KA', 'base', 0, -1, 0);
lib('B9', 'B9b', 'GRID', GR(6, 4, 'Vig'), V2, RKs(1, 33, 'std', 'Vig'), V3, 'XF', 'KA', 'KA', 'base', 0, 22, 0);
lib('B9', 'B9c', 'GRID', GR(3, 1, 'Vig'), V1, RKs(20, 60, 'std', 'Vig'), V2, 'FX', 'std', 'std', 'delta:-1', -1, -1, 0);
// B3 {AP,GR} et B4 {AP,RK} : etage AP (forme fA) et flux (forme fX), deux ordres
function apm(model, name, L, fA, ext, fX, order, aP, aC, cls, delta, wrongPos) {
  const ap = AP(L, fnm(fA)); ext.form = fnm(fX); const tag = ext.type;
  const ids = order === 'AX' ? `AP${L}>${tag} ${fnm(fA)},${fnm(fX)}` : `${tag}>AP${L} ${fnm(fX)},${fnm(fA)}`;
  plant(name, model, ids, aP, aC, order === 'AX' ? [ap, ext] : [ext, ap], cls, ext.id, delta, wrongPos, 0, ext.type === 'RK' ? ext.aK : '');
}
apm('B3', 'B3a', 4, V1, GS(1, [4, 7, 1, 3], 'Vig'), V1, 'AX', 'std', 'KA', 'base', 0, -1);
apm('B3', 'B3b', 5, V2, GS(2, [3, 8, 2, 6, 1], 'Vig'), V3, 'XA', 'KA', 'std', 'base', 0, 31);
apm('B3', 'B3c', 3, V3, GS(1, [2, 9, 6], 'Vig'), V2, 'AX', 'std', 'std', 'delta:1', 1, -1);
apm('B4', 'B4a', 4, V1, RKs(4, 25, 'std', 'Vig'), V1, 'XA', 'KA', 'std', 'base', 0, -1);
apm('B4', 'B4b', 6, V3, RKs(7, 70, 'KA', 'Vig'), V2, 'AX', 'std', 'KA', 'base', 0, 67);
apm('B4', 'B4c', 5, V1, RKs(12, 9, 'KA', 'Vig'), V3, 'AX', 'KA', 'KA', 'delta:-1', -1, -1);
// B5 {GR,GR} : C = s1(s0 x + e0 g1) + e1 g2.  S = s0*s1, a = s1*e0, b = e1.
function two(name, f0, f1, g1, g2, aP, aC, cls, delta, wrongPos) {
  g1.form = fnm(f0); g2.form = fnm(f1);
  plant(name, 'B5', g1.id + '|' + g2.id, aP, aC, [g1, g2], cls, g1.id + '|' + g2.id, delta, wrongPos, 0, '');
}
two('B5a', V1, V1, GS(1, [4, 7, 1, 3], 'Vig'), GS(2, [9, 0, 5], 'Vig'), 'std', 'KA', 'base', 0, -1);
two('B5b', V2, V3, GS(2, [3, 3, 8, 1], 'Vig'), GS(1, [6, 2, 7, 9, 0], 'Vig'), 'KA', 'std', 'base', 0, 27);
two('B5c', V1, V2, GS(1, [8, 4], 'Vig'), GS(1, [2, 7, 7, 3], 'Vig'), 'std', 'std', 'delta:1', 1, -1);
fs.writeFileSync(path.join(dir, 'liste.tsv'), lst.join('\n') + '\n');
console.log(lst.length + ' temoins');
