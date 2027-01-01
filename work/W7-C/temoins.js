// W7-C : fabrique les chiffres temoins (plantes avec enc.js, clair de controle CTRL) pour T1-T6.
// Sorties : temoins/<nom>.txt (97 lettres) et temoins/liste.tsv (nom, test, attendu).  Date : 14/12/2026.  Lancer : node temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js'), E = require('./enc.js');
const dir = path.join(__dirname, 'temoins'); if (!fs.existsSync(dir)) fs.mkdirSync(dir);
let s = 777; const rnd = (n) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; };
const key = (p) => Array.from({ length: p }, () => rnd(26));
const perm = () => { const a = [...Array(26).keys()]; for (let i = 25; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const T = {}; for (const t of C.loadTexts()) T[t.name] = t.t;
const lst = [];
function plant(name, test, stages, expect, delta = 0, wrongPos = -1) {
  const c = E.encrypt(stages, E.CTRLA, delta);
  const back = E.decrypt(stages, c, delta); if (C.toStr(back) !== E.CTRL) throw new Error('aller-retour ' + name);
  if (wrongPos >= 0) c[wrongPos] = (c[wrongPos] + 1 + rnd(25)) % 26;
  fs.writeFileSync(path.join(dir, name + '.txt'), C.toStr(c) + '\n');
  lst.push([name, test, expect, 'delta=' + delta, 'faute=' + wrongPos].join('\t'));
}
const rank = (pos) => C.PAIRS.findIndex(q => q.pos === pos);
// T1 {V,RK}
plant('T1a', 'T1', [{ type: 'RK', alpha: 'KA', form: 'Beau', text: T['pt:K2cor'], off: 50 }, { type: 'V', alpha: 'std', form: 'Vig', key: key(9) }], 'pt:K2cor@50 X>V KA Beau std Vig p=9 base');
plant('T1b', 'T1', [{ type: 'V', alpha: 'KA', form: 'Beau', key: key(11) }, { type: 'RK', alpha: 'std', form: 'Var', text: T['ct:K3|rev'], off: 20 }], 'ct:K3|rev@20 V>X std Var KA Beau p=11 retrait ' + rank(66), 0, 66);
plant('T1c', 'T1', [{ type: 'RK', alpha: 'std', form: 'Vig', text: T['tab:rows_full'], off: 400 }, { type: 'V', alpha: 'KA', form: 'Vig', key: key(7) }], 'tab:rows_full@400 X>V std Vig KA Vig p=7 delta:+1', 1);
// T3 {M,RK}
plant('T3a', 'T3', [{ type: 'M', perm: perm() }, { type: 'RK', alpha: 'KA', form: 'Var', text: T['tab:rows_full'], off: 300 }], 'tab:rows_full@300 M>X KA Var base');
plant('T3b', 'T3', [{ type: 'RK', alpha: 'std', form: 'Vig', text: T['pt:K3'], off: 100 }, { type: 'M', perm: perm() }], 'pt:K3@100 X>M std Vig retrait ' + rank(22), 0, 22);
// T5 {V,GR}
plant('T5a', 'T5', [{ type: 'GR', alpha: 'std', form: 'Vig', g: E.gromark([3, 1, 4, 1, 5], 100) }, { type: 'V', alpha: 'KA', form: 'Vig', key: key(7) }], 'GR31415 X>V std Vig KA Vig p=7 base');
plant('T5b', 'T5', [{ type: 'V', alpha: 'std', form: 'Beau', key: key(12) }, { type: 'GR', alpha: 'KA', form: 'Var', g: E.gromark([2, 7, 1], 100) }], 'GR271 V>X KA Var std Beau p=12 retrait ' + rank(30), 0, 30);
// T2 {V|G, AC}
plant('T2a', 'T2', [{ type: 'V', alpha: 'KA', form: 'Beau', key: key(8) }, { type: 'AC', alpha: 'std', form: 'Vig', L: 13, primer: key(13) }], 'V>AC beta=KA Beau alpha=std Vig L=13 p=8 base');
plant('T2b', 'T2', [{ type: 'AC', alpha: 'KA', form: 'Var', L: 5, primer: key(5) }, { type: 'V', alpha: 'KA', form: 'Vig', key: key(6), d: 3 }], 'AC>V KA Var Vig L=5 p=6 progressive d=3 retrait ' + rank(70), 0, 70);
// T4 {V,AP}
plant('T4a', 'T4', [{ type: 'AP', alpha: 'std', form: 'Vig', L: 4, primer: key(4) }, { type: 'V', alpha: 'std', form: 'Beau', key: key(5) }], 'AP>V std Vig Beau L=4 p=5 base');
plant('T4b', 'T4', [{ type: 'V', alpha: 'KA', form: 'Var', key: key(6) }, { type: 'AP', alpha: 'KA', form: 'Beau', L: 7, primer: key(7) }], 'V>AP KA Var Beau L=7 p=6 retrait ' + rank(30), 0, 30);
// T6 {M,GRID}
const grid = (al, w, o) => ({ type: 'GRID', alpha: al, form: 'Vig', w, o, a: key(w), b: key(Math.floor((98 + o) / w) + 2) });
plant('T6a', 'T6', [{ type: 'M', perm: perm() }, grid('std', 9, 4)], 'M>GRID std w=9 o=4 base');
plant('T6b', 'T6', [grid('KA', 17, 0), { type: 'M', perm: perm() }], 'GRID>M KA w=17 o=0 retrait ' + rank(64), 0, 64);
plant('T6c', 'T6', [{ type: 'M', perm: perm() }, grid('KA', 6, 2)], 'M>GRID KA w=6 o=2 delta:-1', -1);
// T7 {AC,AC}
plant('T7a', 'T7', [{ type: 'AC', alpha: 'std', form: 'Vig', L: 3, primer: key(3) }, { type: 'AC', alpha: 'KA', form: 'Beau', L: 11, primer: key(11) }], 'std Vig 3 KA Beau 11 base');
plant('T7b', 'T7', [{ type: 'AC', alpha: 'KA', form: 'Var', L: 20, primer: key(20) }, { type: 'AC', alpha: 'std', form: 'Vig', L: 7, primer: key(7) }], 'KA Var 20 std Vig 7 retrait ' + rank(72), 0, 72);
fs.writeFileSync(path.join(dir, 'liste.tsv'), lst.join('\n') + '\n');
console.log(lst.join('\n'));
