'use strict';
// temoins2.js (W14-M) : temoins plantes du lot 2 (cle courante = fenetre de la sculpture) ; chiffres par enc14.js (separe),
// verifies par cells2.js (voie en bloc windowCells, la meme que le calcul K4) ; testabilite avec les melanges 2-21 seulement.
// Lancer : node temoins2.js     Ecrit : res/temoins2.txt
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), C2 = require('./cells2.js'), E = require('./enc14.js');
const clairs = fs.readFileSync(path.join(X.ROOT, 'work/W4-G/clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x);
const wins = X.loadWindows(); const texts = X.loadTexts(); const shuf = texts.slice(1);
const rnd = E.prng(2014); const key = (n) => Array.from({ length: n }, () => Math.floor(rnd() * 26)); const pm = () => E.permAlea(rnd);
const specs = [
  ['W1 M,V,RK std p3 s=+1 (kind a)', 0, 300, 'std', (w) => [{ t: 'M', perm: pm() }, { t: 'V', form: 'vig', key: key(3) }, { t: 'RK', win: w, s: 1 }], { kind: 0, p: 3, A: 0, si: 0 }],
  ['W2 V,M,RK KRYPTOS p5 s=-1 (kind b)', 1, 5000, 'ka', (w) => [{ t: 'V', form: 'beau', key: key(5) }, { t: 'M', perm: pm() }, { t: 'RK', win: w, s: -1 }], { kind: 1, p: 5, A: 1, si: 1 }],
  ['W3 V,RK,M std p2 s=+1 (kind c)', 2, 9000, 'std', (w) => [{ t: 'V', form: 'var', key: key(2) }, { t: 'RK', win: w, s: 1 }, { t: 'M', perm: pm() }], { kind: 2, p: 2, A: 0, si: 0 }],
  ['W4 RK,M,V KRYPTOS p7 s=+1 (kind d)', 3, 12000, 'ka', (w) => [{ t: 'RK', win: w, s: 1 }, { t: 'M', perm: pm() }, { t: 'V', form: 'vig', key: key(7) }], { kind: 3, p: 7, A: 1, si: 0 }],
  ['W5 M,RK,V std p7, RK s=-1 puis V Beaufort : C = k - rho(P) + t, donc la cellule attendue est s=+1 (V Beaufort inverse le signe de t par rapport au masque ; premiere version du test attendait s=-1 par erreur de ma part, solveur inchange) (kind a)', 4, 17000, 'std', (w) => [{ t: 'M', perm: pm() }, { t: 'RK', win: w, s: -1 }, { t: 'V', form: 'beau', key: key(7) }], { kind: 0, p: 7, A: 0, si: 0 }],
  ['W6 M,V,RK KRYPTOS p1 s=-1 (kind a, petite periode)', 2, 40, 'ka', (w) => [{ t: 'M', perm: pm() }, { t: 'V', form: 'vig', key: key(1) }, { t: 'RK', win: w, s: -1 }], { kind: 0, p: 1, A: 1, si: 1 }],
];
let out = 'temoins lot 2 (W14-M) ' + new Date().toString() + '\nfenetres : ' + wins.length + '\n'; let found = 0, tst = 0, foundT = 0;
for (const [nom, ci, wi, tab, mk, c] of specs) {
  const win = wins[wi], ct = E.chiffrer(clairs[ci], tab, mk(win));
  const NT = 21, td = C2.prep([ct].concat(shuf)), res = new Int8Array(4 * 7 * 4 * NT); C2.windowCells(win, td, res);
  const base = ((c.kind * 7 + (c.p - 1)) * 4 + c.A * 2 + c.si) * NT; const r0 = res[base]; let ns = 0; for (let t = 1; t < NT; t++) if (res[base + t] >= 0) ns++;
  const r1 = C2.oneCell(win, ct, c.kind, c.p, c.A, c.si, null);
  let nco = 0; for (let k = 0; k < 4 * 7 * 4; k++) if (res[k * NT] >= 0) nco++;
  const ok = r0 >= 0 && r0 === r1, t = ns <= 1; if (ok) found++; if (t) { tst++; if (ok) foundT++; }
  out += nom + ' fenetre ' + wi + '\n  chiffre ' + ct + '\n  cellule ' + JSON.stringify(c) + ' checks(bloc) ' + r0 + ' checks(isolee) ' + r1 + ' ; melanges coherents ' + ns + '/20 -> ' + (t ? 'TESTABLE' : 'NON TESTABLE') + ' ; cellules coherentes du temoin sur cette fenetre ' + nco + '/112 ; ' + (ok ? 'TROUVE' : 'RATE') + '\n';
}
out += 'RESUME : trouves ' + found + '/' + specs.length + ' ; testables ' + tst + ' dont trouves ' + foundT + '\nLettre connue fausse : sans objet au lot 2 (jeu de base seul).\n';
fs.writeFileSync(path.join(__dirname, 'res', 'temoins2.txt'), out); console.log(out);
