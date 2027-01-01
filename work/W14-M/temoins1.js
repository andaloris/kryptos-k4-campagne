'use strict';
// temoins1.js (W14-M) : temoins plantes du lot 1 (+ regression) ; chiffres par enc14.js (separe), verifies par cells14.js.
// Lit : work/W4-G/clairs.txt (5 clairs), work/W6-F/melanges.txt lignes 2-21 (testabilite : AUCUN calcul sur la ligne K4).
// Ecrit : res/temoins1.txt, res/temoins1.json.   Lancer : node temoins1.js
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), C = require('./cells14.js'), E = require('./enc14.js');
const clairs = fs.readFileSync(path.join(X.ROOT, 'work/W4-G/clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x);
const texts = X.loadTexts(); const shuf = texts.slice(1);
const rnd = E.prng(14014);
const key = (n) => Array.from({ length: n }, () => Math.floor(rnd() * 26));
const cellIdx = (p, L, A, sg, side) => ((((p - 1) * 96 + (L - 1)) * 2 + A) * 2 + sg) * 2 + side;

// bord de la portee : plus grand L testable (<=1 melange coherent) pour p = 12, KRYPTOS, cote clair, signe '-'
function nshuf(p, L, A, sg, side) { let c = 0; for (const s of shuf) if (C.lot1Cell(s, X.SETS[0], p, L, A, sg, side, null, null) >= 0) c++; return c; }
let edgeL = 1; const edgeLog = [];
for (let L = 1; L <= 96; L++) { const c = nshuf(12, L, 1, 0, 0); edgeLog.push(L + ':' + c); if (c <= 1) edgeL = L; }

// specifications : [nom, clair, tableau, etages, cellule attendue {p,L,A,sg,side}, lettreFausse?]
const specs = [];
function spec(nom, ci, tab, etages, cell, wrong) { specs.push({ nom, ci, tab, etages, cell, wrong }); }
const pm = () => E.permAlea(rnd);
spec('T1 M,V,AC std p5 L7 cote clair', 0, 'std', [{ t: 'M', perm: pm() }, { t: 'V', form: 'vig', key: key(5) }, { t: 'AC', L: 7, s: 1, primer: key(7) }], { p: 5, L: 7, A: 0, sg: 0, side: 0 });
spec('T2 V,M,AC KRYPTOS p11 L33 cote chiffre', 1, 'ka', [{ t: 'V', form: 'beau', key: key(11) }, { t: 'M', perm: pm() }, { t: 'AC', L: 33, s: -1, primer: key(33) }], { p: 11, L: 33, A: 1, sg: 1, side: 1 });
spec('T3 M,AC,V (autocle au milieu) std p8 L20', 2, 'std', [{ t: 'M', perm: pm() }, { t: 'AC', L: 20, s: 1, primer: key(20) }, { t: 'V', form: 'var', key: key(8) }], { p: 8, L: 20, A: 0, sg: 0, side: 0 });
spec('T4 bord : M,V,AC KRYPTOS p12 L=' + edgeL + ' (autocle forme Beaufort)', 3, 'ka', [{ t: 'M', perm: pm() }, { t: 'V', form: 'beau', key: key(12) }, { t: 'AC', L: edgeL, s: 'b', primer: key(edgeL) }], { p: 12, L: edgeL, A: 1, sg: 0, side: 0 });
spec('T5 lettre connue fausse (pos 28) M,V,AC std p3 L2', 4, 'std', [{ t: 'M', perm: pm() }, { t: 'V', form: 'vig', key: key(3) }, { t: 'AC', L: 2, s: 1, primer: key(2) }], { p: 3, L: 2, A: 0, sg: 0, side: 0 }, 28);
spec('T6 V,M,AC std p2 L60 cote chiffre', 0, 'std', [{ t: 'V', form: 'vig', key: key(2) }, { t: 'M', perm: pm() }, { t: 'AC', L: 60, s: 1, primer: key(60) }], { p: 2, L: 60, A: 0, sg: 0, side: 1 });
spec('T7 M,AC,V KRYPTOS p12 L1', 1, 'ka', [{ t: 'M', perm: pm() }, { t: 'AC', L: 1, s: 1, primer: key(1) }, { t: 'V', form: 'vig', key: key(12) }], { p: 12, L: 1, A: 1, sg: 0, side: 0 });
spec('T8 M,V,AC KRYPTOS p9 L96 (hors portee : aucune arete)', 2, 'ka', [{ t: 'M', perm: pm() }, { t: 'V', form: 'vig', key: key(9) }, { t: 'AC', L: 96, s: 1, primer: key(96) }], { p: 9, L: 96, A: 1, sg: 0, side: 0 });

let out = 'temoins lot 1 (W14-M) ' + new Date().toString() + '\nbord p12 KRYPTOS clair - : nombre de melanges coherents par L : ' + edgeLog.join(' ') + '\n';
const J = []; let found = 0, testable = 0, foundT = 0;
for (const sp of specs) {
  let pl = clairs[sp.ci];
  if (sp.wrong != null) { pl = pl.slice(0, sp.wrong) + (pl[sp.wrong] === 'G' ? 'H' : 'G') + pl.slice(sp.wrong + 1); }
  const ct = E.chiffrer(pl, sp.tab, sp.etages);
  const c = sp.cell, info = {};
  const cb = C.lot1Cell(ct, X.SETS[0], c.p, c.L, c.A, c.sg, c.side, null, info);
  let anyS = -1, which = -1;
  for (const st of X.SETS) { const r = C.lot1Cell(ct, st, c.p, c.L, c.A, c.sg, c.side, null, null); if (r > anyS) { anyS = r; which = st.id; } }
  const ns = nshuf(c.p, c.L, c.A, c.sg, c.side); const tst = ns <= 1;
  // nb total de cellules coherentes (jeu de base) pour ce texte, contre un melange
  const buf = new Int8Array(C.NC1); C.lot1Text(ct, X.SETS[0], buf); let nco = 0; for (let i = 0; i < buf.length; i++) if (buf[i] >= 0) nco++;
  const bs = new Int8Array(C.NC1); C.lot1Text(shuf[0], X.SETS[0], bs); let ncs = 0; for (let i = 0; i < bs.length; i++) if (bs[i] >= 0) ncs++;
  const ok = sp.wrong != null ? (cb < 0 && anyS >= 0) : cb >= 0;
  if (ok) found++; if (tst) { testable++; if (ok) foundT++; }
  out += sp.nom + '\n  chiffre ' + ct + '\n  cellule ' + JSON.stringify(c) + ' aretes ' + info.n + ' checks(base) ' + cb + ' ; 27 jeux : meilleur checks ' + anyS + ' (jeu ' + which + ') ; melanges coherents dans la cellule ' + ns + '/20 -> ' + (tst ? 'TESTABLE' : 'NON TESTABLE') + '\n  cellules coherentes (base) : temoin ' + nco + ', melange 1 : ' + ncs + ' ; verdict : ' + (ok ? 'TROUVE' : 'RATE') + '\n';
  J.push({ nom: sp.nom, ct, cell: c, ok, testable: tst, checks: cb, checksS: anyS });
}
out += 'RESUME : trouves ' + found + '/' + specs.length + ' ; testables ' + testable + ' dont trouves ' + foundT + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'temoins1.txt'), out); fs.writeFileSync(path.join(__dirname, 'res', 'temoins1.json'), JSON.stringify(J, null, 1));
console.log(out);
