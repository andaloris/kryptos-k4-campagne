// W9-D : fabrique les temoins plantes (AVANT tout calcul sur K4). Ecrit tem/textes_d1.txt, tem/textes_d1d.txt (delta),
// tem/textes_d2a.txt, d2b, d2c et tem/verites.txt. Clairs : ../W4-G/clairs.txt (97 lettres, 24 lettres connues en place).
// Lancer : node mk_temoins.js
'use strict';
const fs = require('fs'); const { STD, KA, encD1, encD2 } = require('./chiffre.js');
const clairs = fs.readFileSync('../W4-G/clairs.txt', 'latin1').split(/\r?\n/).filter(x => x.length === 97);
for (const c of clairs) if (c.substr(21, 13) !== 'EASTNORTHEAST' || c.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair');
let seed = 20261216; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const words = fs.readFileSync('../W9-L/mots.txt', 'latin1').split(/\r?\n/).map(l => l.split('\t')[0]).filter(w => w);
const alph = fs.readFileSync('../W9-L/alphabets.txt', 'latin1').split(/\r?\n/).filter(l => l).map(l => l.split(' '));
const pickWord = (len) => { for (;;) { const i = 300000 + rnd(2000); if (/^[A-Z]+$/.test(words[i]) && words[i].length === len) return words[i]; } };
const rl = (n) => { let s = ''; for (let i = 0; i < n; i++) s += STD[rnd(26)]; return s; };
const wrong = (P, pos) => P.substr(0, pos) + (P[pos] === 'Q' ? 'R' : 'Q') + P.substr(pos + 1);
const ver = []; const T1 = [], T1d = [];
function d1(name, ci, cfg, wlen, p2, err, delta) {
  const word = pickWord(wlen), f = rnd(wlen), b = rl(p2); let P = clairs[ci]; if (err !== undefined) P = wrong(P, err);
  const o = Object.assign({ word, f, b, delta: delta || 0 }, cfg); const C = encD1(P, o);
  (delta ? T1d : T1).push(name + '\t' + C); ver.push(`${name}\tD1\tword=${word}\tf=${f}\tb=${b}\tcfg=${JSON.stringify(cfg)}\tclair=${ci}\terr_pos=${err === undefined ? '-' : err}\tdelta=${delta || 0}`);
}
d1('T1', 0, { A1: STD, A2: KA, order: 1, s1: 1, e1: 1, s2: 1 }, 12, 12);
d1('T2', 1, { A1: KA, A2: KA, order: 0, s1: -1, e1: 1, s2: -1 }, 11, 13);
d1('T3', 2, { A1: KA, A2: STD, order: 0, s1: 1, e1: -1, s2: 1 }, 13, 11);
d1('T4', 3, { A1: STD, A2: STD, order: 0, s1: 1, e1: 1, s2: 1 }, 10, 24);
d1('T5', 4, { A1: KA, A2: STD, order: 1, s1: -1, e1: 1, s2: 1 }, 12, 20);
d1('T6', 0, { A1: STD, A2: KA, order: 0, s1: 1, e1: 1, s2: -1 }, 9, 12, 30);
d1('T7', 1, { A1: STD, A2: STD, order: 0, s1: 1, e1: 1, s2: 1 }, 10, 13, undefined, -1);
fs.writeFileSync('tem/textes_d1.txt', T1.join('\n') + '\n'); fs.writeFileSync('tem/textes_d1d.txt', T1d.join('\n') + '\n');
// D2
const tab = { A: (a) => a[1], std: () => STD, KA: () => KA };
const AL = (i) => alph[i][1];
function d2(name, fam, ai, comb, par, L, ci, err) {
  const A = AL(ai); const pa = [A, A, A, STD, KA][comb], ca = [A, STD, KA, A, A][comb];
  let P = clairs[ci]; if (err !== undefined) P = wrong(P, err);
  const o = { fam, PA: pa, CA: ca, primer: Array.from({ length: 100 }, () => rnd(26)), key: Array.from({ length: 30 }, () => rnd(26)) };
  if (fam === 'c') Object.assign(o, { s: par.s, p: L, d: par.d }); else Object.assign(o, { e: par.e, L, c: par.c });
  const C = encD2(P, o);
  ver.push(`${name}\tD2${fam}\talphabet#${ai}:${alph[ai][0]}\tcomb=${comb}\tpar=${JSON.stringify(par)}\tLP=${L}\tclair=${ci}\terr_pos=${err === undefined ? '-' : err}`);
  return name + '\t' + C;
}
const a = [d2('Ta1', 'a', 100010, 0, { e: -1, c: 7 }, 3, 0), d2('Ta2', 'a', 100020, 4, { e: 1, c: 11 }, 40, 1), d2('Ta3', 'a', 100030, 1, { e: 1, c: 3 }, 5, 2, 25)];
const b = [d2('Tb1', 'b', 100040, 3, { e: -1, c: 9 }, 7, 3), d2('Tb2', 'b', 100050, 0, { e: 1, c: 2 }, 50, 4), d2('Tb3', 'b', 100060, 2, { e: -1, c: 5 }, 20, 0, 70)];
const c = [d2('Tc1', 'c', 100070, 0, { s: 1, d: 3 }, 11, 1), d2('Tc2', 'c', 100080, 3, { s: -1, d: 7 }, 24, 2), d2('Tc3', 'c', 100090, 2, { s: 1, d: 5 }, 16, 3, 22)];
fs.writeFileSync('tem/textes_d2a.txt', a.join('\n') + '\n'); fs.writeFileSync('tem/textes_d2b.txt', b.join('\n') + '\n'); fs.writeFileSync('tem/textes_d2c.txt', c.join('\n') + '\n');
fs.writeFileSync('tem/verites.txt', ver.join('\n') + '\n'); console.log(ver.join('\n'));
