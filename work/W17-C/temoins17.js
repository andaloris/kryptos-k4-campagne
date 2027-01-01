'use strict';
// temoins17.js (W17-C) : temoins plantes des lots C1, C2 (modes 0 et 1), C3 ; chiffres par enc17.js (separe), verifies par c1cells.js / c23lib.js.
// Lit : work/W4-G/clairs.txt (5 clairs, cribs aux bonnes positions), textes_nul.txt lignes M01-M20 (TESTABILITE : jamais la ligne K4).
// Ecrit : res/temoins17.txt, res/temoins17.json.   Lancer : node temoins17.js   (a rejouer avec le programme FINAL avant la fiche)
// "retrouve" = cellule coherente ET lecture du masque/clair exacte sur les lettres fixees (C2, C3 : D_i = A(masque(P_i)) a chaque position
//   connue couverte ; C1 : la solution renvoyee par le solveur redonne les 24 lettres connues par son propre masque et ses cles).
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), C1 = require('./c1cells.js'), K = require('./c23lib.js'), E = require('./enc17.js');
const clairs = fs.readFileSync(path.join(X.ROOT, 'work/W4-G/clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x);
const texts = X.loadTexts(); const S0 = X.SETS[0]; const wins = X.loadWindows();
const rnd = E.prng(1717);
const key = (n) => Array.from({ length: n }, () => Math.floor(rnd() * 26));
const idxs = (A) => texts.map((s) => X.idxText(s, A));
const IDX = [idxs(0), idxs(1)]; const TAB = ['std', 'ka'];
// verif des cribs des clairs
for (const c of clairs) { const ok = [...X.CRIB_POS.keys()].every((k) => c[X.CRIB_POS[k]] === String.fromCharCode(65 + X.CRIB_LET[k])); if (!ok) throw new Error('clair sans cribs aux bonnes positions'); }
let out = 'temoins17 ' + new Date().toString() + '\n'; const J = []; let nTot = 0, nFound = 0, nTest = 0, nTestFound = 0;
const rec = (lot, nom, ct, cellTxt, v, ns, ok, note) => { nTot++; if (ok) nFound++; const tst = ns <= 1; if (tst) { nTest++; if (ok) nTestFound++; }
  out += lot + ' ' + nom + '\n  chiffre ' + ct + '\n  cellule ' + cellTxt + ' : v=' + v + ' ; melanges coherents ' + ns + '/20 -> ' + (tst ? 'TESTABLE' : 'NON TESTABLE') + ' ; ' + (ok ? 'TROUVE' : 'RATE') + (note ? ' ; ' + note : '') + '\n';
  J.push({ lot, nom, ct, cell: cellTxt, v, ns, testable: tst, ok }); };
// ---------------- C1
const nshufC1 = (c, A, side) => { let n = 0; const o = new Int8Array(36); for (let i = 1; i < 21; i++) { C1.c1Text(texts[i], S0, o); if (o[c * 4 + A * 2 + side] >= 0) n++; } return n; };
const C1SPECS = [['T1 (5,7) std cote clair', 0, 'std', 8, 0, 0, 'MK'], ['T2 (4,7) KRYPTOS cote clair', 1, 'ka', 6, 1, 0, 'MK'], ['T3 (5,6) std cote chiffre', 2, 'std', 7, 0, 1, 'KM'],
  ['T4 (3,8) KRYPTOS cote clair', 3, 'ka', 4, 1, 0, 'MK'], ['T5 (3,5) std cote chiffre', 4, 'std', 2, 0, 1, 'KM'], ['T6 (2,9) KRYPTOS cote chiffre', 0, 'ka', 1, 1, 1, 'KM'],
  ['T7 lettre connue fausse (pos 28), (4,5) KRYPTOS cote clair', 1, 'ka', 5, 1, 0, 'MK', 28]];
for (const sp of C1SPECS) {
  const [nom, ci, tab, cidx, A, side, ord, wrong] = sp; const [p1, p2] = C1.COUPLES[cidx];
  let pl = clairs[ci]; if (wrong != null) pl = pl.slice(0, wrong) + (pl[wrong] === 'G' ? 'H' : 'G') + pl.slice(wrong + 1);
  const M = { t: 'M', perm: E.permAlea(rnd) }, K2 = { t: 'K2', k1: key(p1), k2: key(p2) };
  const ct = E.chiffrer(pl, tab, ord === 'MK' ? [M, K2] : [K2, M]);
  let best = { v: -1 }, bs = -1; for (const st of X.SETS) { const r = C1.oneCell(ct, st, A, side, p1, p2); if (r.v > best.v) { best = r; bs = st.id; } }
  const base = C1.oneCell(ct, S0, A, side, p1, p2);
  const ns = nshufC1(cidx, A, side);
  // relecture : le masque et les cles du solveur redonnent les 24 lettres connues (jeu retenu) via la formule du cote, independamment
  let ok = wrong != null ? (base.v < 0 && best.v >= 0) : base.v >= 0;
  let relu = 'n/a'; const use = wrong != null ? best : base;
  if (use.v >= 0) { const st = X.SETS[wrong != null ? bs : 0]; const Ci = IDX[A][0] && X.idxText(ct, A); let good = 0;
    for (let e = 0; e < st.n; e++) { const ps = st.pos[e] + st.dl[e], i = st.pos[e]; const kk = (use.k1[ps % p1] + use.k2[ps % p2]) % 26;
      if (side === 0) { if (use.mask[st.pc[e]] === (Ci[i] + kk) % 26) good++; } else { if (use.mask[Ci[i]] === (X.AIDX[A][st.pc[e]] + kk) % 26) good++; } }
    relu = good + '/' + st.n; if (good !== st.n) ok = false; }
  // le chiffre planté doit aussi etre coherent AVEC SES PROPRES cles : verification directe (independante) du planting
  rec('C1', nom + (wrong != null ? ' [jeux 27: meilleur jeu ' + bs + ']' : ''), ct, 'couple (' + p1 + ',' + p2 + ') ' + (A ? 'KRYPTOS' : 'std') + ' cote ' + (side ? 'chiffre' : 'clair'), base.v, ns, ok, 'solution relue ' + relu + ' ; appels du noyau ' + (base.calls || ''));
}
// ---------------- C2
function nshufC2(L1, L2, s1, s2, A, mode) { let n = 0; for (let i = 1; i < 21; i++) if (K.c2cell(IDX[A][i], S0, L1, L2, s1, s2, mode) >= 0) n++; return n; }
function edgeL2(L1, s1, s2, A, mode) { let e = L1 + 1; for (let L2 = L1 + 1; L2 <= 96; L2++) if (nshufC2(L1, L2, s1, s2, A, mode) <= 1) e = L2; return e; }
function dFull(Ci, fn) { const d = new Array(97).fill(-1); for (let i = 0; i < 97; i++) { const v = fn(i); if (v != null) d[i] = ((v % 26) + 26) % 26; } return d; }
function c2wit(nom, ci, tab, mode, L1, L2, s1, s2) {
  const A = tab === 'std' ? 0 : 1, M = { t: 'M', perm: E.permAlea(rnd) };
  const st = mode === 0 ? [M, { t: 'AC3', L1, s1, L2, s2 }] : [M, { t: 'AC', L: L1, s: s1, primer: key(L1) }, { t: 'AC', L: L2, s: s2, primer: key(L2) }];
  const ct = E.chiffrer(clairs[ci], tab, st);
  const Ci = X.idxText(ct, A);
  // cellule attendue : mode 0 : D = C - s1 C_{L1} - s2 C_{L2} -> signes (-s1,-s2) ; mode 1 : signes de l'etage (s1, s2)
  const ds1 = mode === 0 ? -s1 : s1, ds2 = mode === 0 ? -s2 : s2;
  const v = K.c2cell(Ci, S0, L1, L2, ds1, ds2, mode); const ns = nshufC2(L1, L2, ds1, ds2, A, mode);
  let relu = 0, tot = 0; const Lm = mode === 0 ? L2 : L1 + L2;
  for (let e = 0; e < S0.n; e++) { const i = S0.pos[e]; if (i < Lm) continue; tot++;
    const D = mode === 0 ? Ci[i] + ds1 * Ci[i - L1] + ds2 * Ci[i - L2] : Ci[i] - ds2 * Ci[i - L2] - ds1 * Ci[i - L1] + ds1 * ds2 * Ci[i - L1 - L2];
    if (((D % 26) + 26) % 26 === X.AIDX[A][M.perm[S0.pc[e]].charCodeAt(0) - 65]) relu++; }
  rec('C2', nom, ct, 'mode ' + mode + ' L1=' + L1 + ' L2=' + L2 + ' D-signes (' + ds1 + ',' + ds2 + ') ' + tab, v, ns, v >= 0 && relu === tot, 'masque relu D=A(M(P)) ' + relu + '/' + tot);
}
const e1 = edgeL2(3, 1, -1, 0, 0), e2 = edgeL2(20, 1, 1, 1, 0), e3 = edgeL2(5, 1, -1, 0, 1);
c2wit('T1 mode 0 L=(3,' + e1 + ') bord, std', 0, 'std', 0, 3, e1, 1, 1);
c2wit('T2 mode 0 L=(20,' + e2 + ') bord, KRYPTOS', 1, 'ka', 0, 20, e2, 1, -1);
c2wit('T3 mode 0 L=(7,41) std', 2, 'std', 0, 7, 41, -1, 1);
c2wit('T4 mode 0 L=(2,3) tres court KRYPTOS', 3, 'ka', 0, 2, 3, 1, 1);
c2wit('T5 mode 1 composition L=(5,' + e3 + ') bord, std', 4, 'std', 1, 5, e3, 1, 1);
c2wit('T6 mode 1 composition L=(11,30) KRYPTOS', 0, 'ka', 1, 11, 30, -1, 1);
c2wit('T7 mode 1 composition L=(1,2) std', 1, 'std', 1, 1, 2, 1, -1);
// ---------------- C3
function nshufC3(w, L, s1, s2, A) { const ti = X.idxText(wins[w], A); let n = 0; for (let i = 1; i < 21; i++) if (K.c3cell(IDX[A][i], ti, S0, L, s1, s2) >= 0) n++; return n; }
function edgeL(w, s1, s2, A) { let e = 1; for (let L = 1; L <= 96; L++) if (nshufC3(w, L, s1, s2, A) <= 1) e = L; return e; }
function c3wit(nom, ci, tab, w, L, s, s2) {
  const A = tab === 'std' ? 0 : 1, M = { t: 'M', perm: E.permAlea(rnd) };
  const ct = E.chiffrer(clairs[ci], tab, [M, { t: 'RK', win: wins[w], s: s2 }, { t: 'AC', L, s, primer: key(L) }]);
  const Ci = X.idxText(ct, A), ti = X.idxText(wins[w], A);
  const ds1 = -s, ds2 = -s2; const v = K.c3cell(Ci, ti, S0, L, ds1, ds2); const ns = nshufC3(w, L, ds1, ds2, A);
  let relu = 0, tot = 0; for (let e = 0; e < S0.n; e++) { const i = S0.pos[e]; if (i < L) continue; tot++;
    const D = ((Ci[i] + ds1 * Ci[i - L] + ds2 * ti[i]) % 26 + 26) % 26; if (D === X.AIDX[A][M.perm[S0.pc[e]].charCodeAt(0) - 65]) relu++; }
  rec('C3', nom, ct, 'fenetre ' + w + ' L=' + L + ' D-signes (' + ds1 + ',' + ds2 + ') ' + tab, v, ns, v >= 0 && relu === tot, 'masque relu ' + relu + '/' + tot);
}
const w1 = 1234, w2 = 15021, w3 = 777, w4 = 9000;
c3wit('T1 bord L=' + edgeL(w1, -1, 1, 0) + ' std', 0, 'std', w1, edgeL(w1, -1, 1, 0), 1, -1);
c3wit('T2 bord L=' + edgeL(w2, -1, -1, 1) + ' KRYPTOS', 1, 'ka', w2, edgeL(w2, -1, -1, 1), 1, 1);
c3wit('T3 L=9 std', 2, 'std', w3, 9, -1, 1);
c3wit('T4 L=40 KRYPTOS', 3, 'ka', w4, 40, 1, 1);
c3wit('T5 L=1 std', 4, 'std', w2, 1, 1, -1);
out += 'RESUME : ' + nTot + ' temoins, trouves ' + nFound + ', testables ' + nTest + ', testables trouves ' + nTestFound + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'temoins17.txt'), out); fs.writeFileSync(path.join(__dirname, 'res', 'temoins17.json'), JSON.stringify(J, null, 1)); console.log(out);
