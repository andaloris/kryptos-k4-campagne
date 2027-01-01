// W27-B temoins27c.js : TEMOINS PLANTES E71 sous lettre perdue/ajoutee : ecrit temoins27c_T1.txt, temoins27c_T3a.txt (id<TAB>texte grave de 97 lettres) et temoins27c.json (secret + attendu) avec chiffreur27c.js.
// Usage : node temoins27c.js   Entrees : ../W4-G/clairs.txt, fenetres.txt. Sorties : temoins27c_T1.txt, temoins27c_T3a.txt, temoins27c.json
'use strict';
const fs = require('fs'), path = require('path'); const CH = require('./chiffreur27c.js');
const clairs = fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === 97);
const wins = fs.readFileSync(path.join(__dirname, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === 97);
let seed = 27011; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const out = { T1: [], T3a: [] }, sec = [];
const FL = { '1,1': 'V', '1,-1': 'W', '-1,1': 'B' };
function t1(id, ci, delta, g, tabs, pos, form, ea, eb, pa, pb, w) {
  const es = [0, 0, 0], ss = [0, 0, 0], kinds = ['F', 'F', 'F']; kinds[pos] = 'X'; const [ew, sw] = CH.FORMS[form]; const fe = [ea, eb]; let k = 0;
  for (let s = 0; s < 3; s++) { if (s === pos) { es[s] = ew; ss[s] = sw; } else es[s] = fe[k++]; }
  const keys = [pa, pb].map(p => Array.from({ length: p }, () => Math.floor(rnd() * 26)));
  const r = CH.encryptStages({ plain: clairs[ci % clairs.length], delta, tabs, kinds, es, ss, periods: [pa, pb], keys, wins: [wins[w]], g, filler: 'Z' });
  out.T1.push(id + '\t' + r.engraved); const eff = CH.expectedEff(delta, pa, pb);
  sec.push({ lot: 'T1', id, delta, g, plain: r.trueP, nom: tabs.split('').join('') + ' flux@' + (pos + 1) + ' ' + form + ' ea' + (ea < 0 ? '-' : '+') + ' eb' + (eb < 0 ? '-' : '+'), pa, pb, eff, w });
}
function t3a(id, ci, delta, g, tabs, fA, fB, ek, p, wA, wB) {
  const es = [0, ek, 0], ss = [0, 0, 0], kinds = ['X', 'F', 'X']; [es[0], ss[0]] = CH.FORMS[fA]; [es[2], ss[2]] = CH.FORMS[fB];
  const keys = [Array.from({ length: p }, () => Math.floor(rnd() * 26))];
  const r = CH.encryptStages({ plain: clairs[ci % clairs.length], delta, tabs, kinds, es, ss, periods: [p], keys, wins: [wins[wA], wins[wB]], g, filler: 'Q' });
  out.T3a.push(id + '\t' + r.engraved);
  sec.push({ lot: 'T3a', id, delta, g, plain: r.trueP, nom: tabs + ' cle@2 A=' + fA + ' B=' + fB + ' ek' + (ek < 0 ? '-' : '+'), p, v: CH.expectedV(delta, p), wA, wB });
}
// delta -1 (lettre en trop inseree a g) et delta +1 (lettre omise a g), g aux bords
const D = { m: -1, p: 1 };
t1('XA01', 0, -1, 34, 'SKS', 0, 'V', 1, 1, 5, 6, 1234);
t1('XA02', 1, -1, 62, 'KKS', 1, 'B', -1, 1, 7, 10, 8765);
t1('XA03', 2, -1, 48, 'SKS', 2, 'W', 1, -1, 13, 5, 15000);
t1('XA04', 3, -1, 40, 'KSK', 0, 'B', 1, -1, 11, 4, 432);
t1('XB01', 4, 1, 34, 'SKS', 0, 'V', 1, 1, 5, 6, 777);
t1('XB02', 5, 1, 63, 'KKS', 1, 'B', -1, 1, 7, 10, 3210);
t1('XB03', 6, 1, 50, 'SKS', 2, 'W', 1, -1, 13, 5, 12000);
t1('XB04', 7, 1, 41, 'SSK', 0, 'W', -1, -1, 6, 11, 17429);
t3a('YA01', 8, -1, 34, 'SKS', 'V', 'B', 1, 17, 2000, 9000);
t3a('YA02', 9, -1, 62, 'KKS', 'W', 'V', -1, 5, 100, 16000);
t3a('YA03', 10, -1, 45, 'SKK', 'B', 'W', 1, 18, 5555, 5555);
t3a('YB01', 11, 1, 34, 'SKS', 'V', 'B', 1, 17, 2000, 9000);
t3a('YB02', 0, 1, 63, 'KKS', 'W', 'V', -1, 5, 100, 16000);
t3a('YB03', 1, 1, 52, 'KSK', 'V', 'V', -1, 18, 321, 12321);
t3a('YB04', 2, 1, 40, 'SKK', 'B', 'W', 1, 20, 4444, 4444);
for (const l of Object.keys(out)) fs.writeFileSync(path.join(__dirname, 'temoins27c_' + l + '.txt'), out[l].join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'temoins27c.json'), JSON.stringify(sec, null, 1));
console.log('T1 ' + out.T1.length + ' T3a ' + out.T3a.length + ' ; eff/v attendus : ' + sec.map(s => s.id + '=' + (s.eff !== undefined ? s.eff : s.v)).join(' '));
