'use strict';
// temoins_c4.js (W17-C) : temoins plantes du lot C4 (O1 = V,AC,M ; O2 = AC,V,M [test necessaire] ; O3 = AC,M,V), chiffres par enc17.js.
// Pour chaque temoin : la cellule du solveur (c4cells.js) doit etre coherente ; en plus, la solution PLANTEE (nu = inverse du masque, cle)
//   est reinjectee dans les equations A(P_i) = nu(C_i) - s nu(C_{i-L}) - k (O1, O2 : k' = k_i - s k_{i-L} remplace k) ou
//   A(P_i) = nu(a_i) - s nu(a_{i-L}) (O3) : verification independante que le modele des equations decrit bien le chiffreur.
// Testabilite : melanges M01-M20 seulement. Ecrit res/temoins_c4.txt.   Usage : node temoins_c4.js
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), C4 = require('./c4cells.js'), E = require('./enc17.js');
const clairs = fs.readFileSync(path.join(X.ROOT, 'work/W4-G/clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x);
const texts = X.loadTexts(); const S0 = X.SETS[0]; const rnd = E.prng(3131); const key = (n) => Array.from({ length: n }, () => Math.floor(rnd() * 26));
let out = 'temoins C4 ' + new Date().toString() + '\n'; let nT = 0, nF = 0, nTe = 0, nTeF = 0;
const TABS = ['std', 'ka'];
function nshuf(order, p, L, s, A) { let n = 0; for (let t = 1; t < 21; t++) { const r = order === 3 ? C4.o3Cell(texts[t], S0, p, L, s, A).any : C4.o1Cell(texts[t], S0, p, L, s, A).cons; if (r) n++; } return n; }
function wit(nom, order, ci, p, L, s, A) {
  const tab = TABS[A], M = { t: 'M', perm: E.permAlea(rnd) }, k = key(p), AC = { t: 'AC', L, s, primer: key(L) }, V = { t: 'K1', k };
  const st = order === 1 ? [V, AC, M] : order === 2 ? [AC, V, M] : [AC, M, V];
  const ct = E.chiffrer(clairs[ci], tab, st);
  const T = E.TAB[tab], ix = (c) => T.indexOf(c), md = (v) => ((v % 26) + 26) % 26;
  // inverse du masque : lettre chiffree -> indice de la lettre avant masque
  const invIx = {}; for (let c = 0; c < 26; c++) invIx[M.perm[c]] = ix(String.fromCharCode(65 + c));
  let good = 0, tot = 0;
  for (let e = 0; e < S0.n; e++) { const i = S0.pos[e]; if (i < L) continue; tot++; const P = ix(String.fromCharCode(65 + S0.pc[e]));
    if (order === 1) { const nu = (j) => invIx[ct[j]]; if (md(nu(i) - s * nu(i - L) - k[i % p]) === P) good++; }
    else if (order === 2) { const nu = (j) => invIx[ct[j]]; if (md(nu(i) - s * nu(i - L) - (k[i % p] - s * (i - L >= 0 ? k[(i - L) % p] : 0))) === P) good++; }
    else { // O3 : a_j = ix(C_j) - k_j ; nu(a_j) = y_j ; y = antecedent par le masque de (C_j - k_j) : indice y tel que M(y) a pour indice a_j... M agit sur y (lettre) donne z, C = z + k
      const zi = (j) => md(ix(ct[j]) - k[j % p]); const nuz = (j) => invIx[T[zi(j)]]; if (md(nuz(i) - s * nuz(i - L)) === P) good++; } }
  const r = order === 3 ? C4.o3Cell(ct, S0, p, L, s, A) : C4.o1Cell(ct, S0, p, L, s, A); const cons = order === 3 ? r.any : r.cons;
  const ns = nshuf(order, p, L, s, A); const tst = ns <= 1; const ok = cons && good === tot;
  nT++; if (ok) nF++; if (tst) { nTe++; if (ok) nTeF++; }
  out += 'O' + order + ' ' + nom + '\n  chiffre ' + ct + '\n  cellule p=' + p + ' L=' + L + ' s=' + s + ' ' + tab + ' : coherente ' + cons + (r.v != null ? ' v=' + r.v : ' v_max=' + r.best) + (r.resolved === false ? ' (non resolu)' : '') + ' ; solution plantee relue ' + good + '/' + tot + ' ; melanges coherents ' + ns + '/20 -> ' + (tst ? 'TESTABLE' : 'NON TESTABLE') + ' ; ' + (ok ? 'TROUVE' : 'RATE') + '\n';
}
// bord : plus grand p testable pour O1 avec L=2, std, s=+1 ; plus grand L testable pour p=2
let eP = 1; for (let p = 1; p <= 12; p++) if (nshuf(1, p, 2, 1, 0) <= 1) eP = p; let eL = 1; for (let L = 1; L <= 96; L++) if (nshuf(1, 2, L, 1, 0) <= 1) eL = L;
out += 'bords O1 (melanges seuls) : p max testable a L=2 std s=+ : ' + eP + ' ; L max testable a p=2 : ' + eL + '\n';
wit('T1 bord p', 1, 0, eP, 2, 1, 0); wit('T2 bord L', 1, 1, 2, eL, -1, 1); wit('T3 p=6 L=9 KRYPTOS', 1, 2, 6, 9, 1, 1); wit('T4 p=12 L=3 std', 1, 3, 12, 3, -1, 0);
wit('T1 p=3 L=2 std', 2, 4, 3, 2, 1, 0); wit('T2 p=8 L=14 KRYPTOS', 2, 0, 8, 14, -1, 1); wit('T3 p=1 L=5 std', 2, 1, 1, 5, 1, 0);
wit('T1 p=3 L=4 std', 3, 2, 3, 4, 1, 0); wit('T2 p=2 L=25 KRYPTOS', 3, 3, 2, 25, -1, 1); wit('T3 p=1 L=7 std', 3, 4, 1, 7, 1, 0); wit('T4 p=3 L=12 KRYPTOS', 3, 0, 3, 12, 1, 1);
out += 'RESUME : ' + nT + ' temoins, trouves ' + nF + ', testables ' + nTe + ', testables trouves ' + nTeF + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'temoins_c4.txt'), out); console.log(out);
