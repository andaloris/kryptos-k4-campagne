// W13-S regression.js : controles de regression du solveur lib.js sur le jeu de base.
// m=1, periodes 1-52 : E2 (aucune periode testable, >=1 verification, coherente). m=2, paires p1<p2<=52 : E39 (aucune paire a >=3
// verifications coherente pour K4 ; melanges comme reference). Verifications = n - rang13 (n = 24).
// Ecrit regression_out.txt. Lancer : node regression.js
'use strict';
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const texts = L.readTexts(path.join(__dirname, '..', 'W6-F', 'melanges.txt'), 201);
const cr = L.cribs(L.J.sets[0]);
const B = texts.map(ct => [0, 1, 2, 3].map(f => L.rhs(ct, cr, f)));
const out = []; const log = s => { out.push(s); console.log(s); };
function scan(list, tag) {
  const k4 = { c1_2: 0, c3: 0, any: 0 }, sh = { c1_2: 0, c3: 0 }; let testables = 0, ntests = 0; const k4list = [];
  const maxsh = { c3: 0 };
  const perText = texts.map(() => ({ c1_2: 0, c3: 0 }));
  for (const ps of list) {
    const P = L.prepare(ps, cr), ch = P.n - P.e13.rank, ch2 = P.n - P.e2.rank, chk = Math.min(ch, ch2);
    if (ch < 1) continue; testables++;
    for (let f = 0; f < 4; f++) for (let t = 0; t < texts.length; t++) {
      ntests++;
      if (!L.consistent(P, B[t][f])) continue;
      const k = ch >= 3 ? 'c3' : 'c1_2'; perText[t][k]++;
      if (t === 0) k4list.push(ps.join(',') + ' ' + L.FLUX[f][2] + ' verif13=' + ch + ' verif2=' + ch2);
    }
  }
  const sm = perText.slice(1), mean = k => (sm.reduce((a, x) => a + x[k], 0) / sm.length).toFixed(2), mx = k => Math.max(...sm.map(x => x[k]));
  log(tag + ' : ' + testables + ' jeux avec >=1 verification, ' + ntests + ' essais ; K4 coherents : verif 1-2 = ' + perText[0].c1_2 + ', verif >=3 = ' + perText[0].c3 + ' ; melanges moy 1-2 = ' + mean('c1_2') + ' (max ' + mx('c1_2') + '), >=3 = ' + mean('c3') + ' (max ' + mx('c3') + ')');
  if (k4list.length) log('  K4 coherents : ' + k4list.join(' ; '));
  return perText[0];
}
const m1 = []; for (let p = 1; p <= 52; p++) m1.push([p]);
const m2 = []; for (let a = 1; a <= 52; a++) for (let b = a + 1; b <= 52; b++) m2.push([a, b]);
const r1 = scan(m1, 'm=1 (E2, p 1-52)');
const r2 = scan(m2, 'm=2 (E39, paires p1<p2<=52, p1=1 inclus)');
log('E2 reproduit (aucune periode testable coherente pour K4) : ' + (r1.c1_2 + r1.c3 === 0));
log('E39 reproduit (aucune paire a >=3 verifications coherente pour K4) : ' + (r2.c3 === 0));
fs.writeFileSync('regression_out.txt', out.join('\n') + '\n');
