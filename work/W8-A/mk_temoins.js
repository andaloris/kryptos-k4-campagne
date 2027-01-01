// W8-A : fabrique les chiffres temoins (plantes avec enc.js, ecrit a part des solveurs) pour A1-A7.
// Clair de controle anglais de 97 lettres (enc.js CTRL) portant les 24 lettres connues. Pour chaque test : un temoin juste
// (doit sortir au jeu de base) et un temoin avec une lettre chiffree connue fausse (doit sortir au jeu qui la retire).
// Sorties : temoins/<nom>.txt (97 lettres) et temoins/liste.tsv.  Date : 14/12/2026.  Lancer : node mk_temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js'), E = require('./enc.js');
const dir = path.join(__dirname, 'temoins'); if (!fs.existsSync(dir)) fs.mkdirSync(dir);
let s = 20261214; const rnd = (n) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; };
const key = (p) => Array.from({ length: p }, () => rnd(26));
const digs = (n, add = 0) => Array.from({ length: n }, () => (rnd(10) + add) % 26);
const T = {}; for (const t of C.loadTexts()) T[t.name] = t.t;
const lst = [];
const rank = (pos) => C.PAIRS.findIndex(q => q.pos === pos);
function plant(name, test, stages, expect, delta = 0, wrongPos = -1) {
  const c = E.encrypt(stages, E.CTRLA, delta);
  const back = E.decrypt(stages, c, delta); if (C.toStr(back) !== E.CTRL) throw new Error('aller-retour ' + name);
  if (wrongPos >= 0) c[wrongPos] = (c[wrongPos] + 1 + rnd(25)) % 26;
  fs.writeFileSync(path.join(dir, name + '.txt'), C.toStr(c) + '\n');
  lst.push([name, test, expect, 'delta=' + delta, 'faute=' + wrongPos + (wrongPos >= 0 ? ' rang=' + rank(wrongPos) : '')].join('\t'));
}
const N = (alpha, form, g) => ({ type: 'GR', alpha, form, g });   // cle de chiffres libre = flux de chiffres quelconque
const AC = (alpha, form, L) => ({ type: 'AC', alpha, form, L, primer: key(L) });
const AP = (alpha, form, L) => ({ type: 'AP', alpha, form, L, primer: key(L) });
const RK = (alpha, form, name, off) => ({ type: 'RK', alpha, form, text: T[name], off });
const GR = (alpha, form, pr) => ({ type: 'GR', alpha, form, g: E.gromark(pr, 100) });
// A1
plant('A1a', 'A1', [N('std', 'Vig', digs(100)), AC('KA', 'Beau', 9)], 'A1 N>AC stricte | a_AC=KA Beau a_N=std Vig L=9 | base');
plant('A1b', 'A1', [N('KA', 'Beau', digs(100, 7)), AC('std', 'Var', 14)], 'A1 N>AC arc10 | a_AC=std Var a_N=KA Beau L=14 | retrait', 0, 27);
plant('A1c', 'A1', [AC('std', 'Vig', 6), N('KA', 'Var', digs(100))], 'A1 AC>N stricte | a_AC=std Vig a_N=KA Var L=6 | base');
plant('A1d', 'A1', [AC('KA', 'Var', 10), N('std', 'Vig', digs(100, 11))], 'A1 AC>N arc10 | a_AC=KA Var a_N=std Vig L=10 | retrait', 0, 25);
// A2
plant('A2a', 'A2', [RK('KA', 'Beau', 'pt:K2cor', 50), AC('std', 'Vig', 13)], 'A2 RK>AC | RK>AC aK=KA Beau aA=std Vig L=13 pt:K2cor@50 | base');
plant('A2b', 'A2', [AC('KA', 'Var', 5), RK('std', 'Vig', 'ct:K3|rev', 20)], 'A2 AC>RK | AC>RK aK=std Vig aA=KA Var L=5 ct:K3|rev@20 | retrait', 0, 30);
plant('A2c', 'A2', [RK('std', 'Vig', 'tab:rows_full', 400), AC('KA', 'Vig', 8)], 'A2 RK>AC | RK>AC aK=std Vig aA=KA Vig L=8 tab:rows_full@400 | delta', 1);
// A3
plant('A3a', 'A3', [GR('std', 'Vig', [3, 1, 4, 1, 5]), AC('KA', 'Beau', 11)], 'A3 GR>AC | GR>AC aK=std Vig aA=KA Beau L=11 GR31415 | base');
plant('A3b', 'A3', [AC('std', 'Var', 7), GR('KA', 'Vig', [2, 7, 1])], 'A3 AC>GR | AC>GR aK=KA Vig aA=std Var L=7 GR271 | retrait', 0, 65);
// A4
plant('A4a', 'A4', [AP('std', 'Vig', 4), AC('KA', 'Beau', 9)], 'A4 AP>AC | AP:std Vig L1=4 AC:KA Beau L2=9 | base');
plant('A4b', 'A4', [AP('KA', 'Var', 5), AC('std', 'Vig', 3)], 'A4 AP>AC | AP:KA Var L1=5 AC:std Vig L2=3 | retrait', 0, 69);
plant('A4c', 'A4', [AC('std', 'Vig', 2), AP('std', 'Beau', 6)], 'A4 AC>AP | AC:std Vig L2=2 AP:std Beau L1=6 | base');
plant('A4d', 'A4', [AC('KA', 'Beau', 3), AP('std', 'Var', 5)], 'A4 AC>AP | AC:KA Beau L2=3 AP:std Var L1=5 | retrait', 0, 25);
// A5
plant('A5a', 'A5', [RK('std', 'Vig', 'pt:K2eng', 10), RK('KA', 'Beau', 'tab:rows_full', 400)], 'A5 RK+RK | A5 RK+RK a1=std Vig a2=KA Beau pt:K2eng@10 | tab:rows_full@400 | base');
plant('A5b', 'A5', [RK('KA', 'Var', 'pt:K3', 100), RK('std', 'Vig', 'ct:K2', 30)], 'A5 RK+RK | A5 RK+RK a1=KA Var a2=std Vig pt:K3@100 | ct:K2@30 | retrait', 0, 71);
plant('A5c', 'A5', [RK('std', 'Beau', 'pt:K123eng', 5), RK('std', 'Vig', 'tab:cols_full', 200)], 'A5 RK+RK | A5 RK+RK a1=std Beau a2=std Vig pt:K123eng@5 | tab:cols_full@200 | delta', -1);
// A6
plant('A6a', 'A6', [GR('std', 'Vig', [1, 2, 3, 4]), RK('KA', 'Beau', 'pt:K2cor', 40)], 'A6 GR>RK | A6 GR>RK a1=std Vig a2=KA Beau GR1234 | pt:K2cor@40 | base');
plant('A6b', 'A6', [RK('std', 'Var', 'ct:K3', 60), GR('KA', 'Vig', [9, 8, 7, 6, 5])], 'A6 RK>GR | A6 RK>GR a1=std Var a2=KA Vig ct:K3@60 | GR98765 | retrait', 0, 33);
// A7
plant('A7a', 'A7', [RK('KA', 'Var', 'tab:rows_full', 300), N('std', 'Vig', digs(100))], 'A7 RK KN stricte | RK KN aK=KA Var aN=std Vig tab:rows_full@300 | base');
plant('A7b', 'A7', [N('KA', 'Beau', digs(100, 3)), RK('std', 'Vig', 'pt:K3', 60)], 'A7 RK NK arc10 | RK NK aK=std Vig aN=KA Beau pt:K3@60 | retrait', 0, 24);
plant('A7c', 'A7', [GR('std', 'Vig', [4, 4, 1, 7]), N('KA', 'Vig', digs(100))], 'A7 GR KN stricte | GR KN aK=std Vig aN=KA Vig GR4417 | base');
plant('A7d', 'A7', [N('std', 'Beau', digs(100, 12)), GR('KA', 'Var', [6, 0, 2])], 'A7 GR NK arc10 | GR NK aK=KA Var aN=std Beau GR602 | retrait', 0, 65);
fs.writeFileSync(path.join(dir, 'liste.tsv'), lst.join('\n') + '\n');
console.log(lst.join('\n'));
// variantes supplementaires AC>N (test faible : on cherche une faute detectee au jeu de base)
plant('A1e', 'A1', [AC('std', 'Beau', 4), N('KA', 'Vig', digs(100))], 'A1 AC>N stricte | a_AC=std Beau a_N=KA Vig L=4 | retrait', 0, 70);
plant('A1f', 'A1', [AC('KA', 'Vig', 8), N('std', 'Beau', digs(100, 5))], 'A1 AC>N arc10 | a_AC=KA Vig a_N=std Beau L=8 | retrait', 0, 64);
plant('A1g', 'A1', [AC('std', 'Vig', 5), N('std', 'Vig', digs(100))], 'A1 AC>N stricte | a_AC=std Vig a_N=std Vig L=5 | retrait', 0, 28);
fs.writeFileSync(path.join(dir, 'liste.tsv'), lst.join('\n') + '\n');
