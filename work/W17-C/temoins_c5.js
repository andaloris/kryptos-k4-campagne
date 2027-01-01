'use strict';
// temoins_c5.js (W17-C) : temoins plantes du lot C5 (masque + deux fenetres du texte de la sculpture : etages M, RK(t1), RK(t2)) et
//   verification de c23lib.checkInj / c5cell contre une comparaison naive par paires (100 000 cas aleatoires).  Chiffreur : enc17.js.
// "retrouve" = cellule coherente (v = 24 - lettres distinctes) ET D_i = A(masque(P_i)) aux 24 positions. Testabilite : melanges seuls.
// Usage : node temoins_c5.js     Sortie : res/temoins_c5.txt
const fs = require('fs'), path = require('path');
const X = require('./lib14.js'), K = require('./c23lib.js'), E = require('./enc17.js');
const clairs = fs.readFileSync(path.join(X.ROOT, 'work/W4-G/clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x);
const texts = X.loadTexts(); const S0 = X.SETS[0]; const OKID = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/; const seen = new Set(), wins = [];
for (const l of fs.readFileSync(path.join(X.ROOT, 'work/W6-R/textes.txt'), 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length < 2 || !OKID.test(f[0])) continue; for (let i = 0; i + 97 <= f[1].length; i++) { const w = f[1].slice(i, i + 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } }
const rnd = E.prng(5151); let out = 'temoins C5 ' + new Date().toString() + ' ; fenetres ' + wins.length + '\n'; let nT = 0, nF = 0, nTe = 0, nTeF = 0;
function wit(nom, ci, tab, a, b, sa, sb) {
  const A = tab === 'std' ? 0 : 1, M = { t: 'M', perm: E.permAlea(rnd) };
  const ct = E.chiffrer(clairs[ci], tab, [M, { t: 'RK', win: wins[a], s: sa }, { t: 'RK', win: wins[b], s: sb }]);
  const Ci = X.idxText(ct, A), t1 = X.idxText(wins[a], A), t2 = X.idxText(wins[b], A);
  const v = K.c5cell(Ci, t1, t2, S0, -sa, -sb); let relu = 0;
  for (let e = 0; e < 24; e++) { const i = S0.pos[e]; const D = (((Ci[i] - sa * t1[i] - sb * t2[i]) % 26) + 26) % 26; if (D === X.AIDX[A][M.perm[S0.pc[e]].charCodeAt(0) - 65]) relu++; }
  let ns = 0; for (let t = 1; t < 21; t++) if (K.c5cell(X.idxText(texts[t], A), t1, t2, S0, -sa, -sb) >= 0) ns++;
  const tst = ns <= 1, ok = v >= 0 && relu === 24; nT++; if (ok) nF++; if (tst) { nTe++; if (ok) nTeF++; }
  out += nom + '\n  chiffre ' + ct + '\n  fenetres ' + a + ',' + b + ' signes de D (' + (-sa) + ',' + (-sb) + ') ' + tab + ' : v=' + v + ' ; masque relu ' + relu + '/24 ; melanges coherents ' + ns + '/20 -> ' + (tst ? 'TESTABLE' : 'NON TESTABLE') + ' ; ' + (ok ? 'TROUVE' : 'RATE') + '\n';
}
wit('T1 std (0, 2069) premiere et derniere fenetre', 0, 'std', 0, 2069, 1, 1); wit('T2 KRYPTOS (500, 1500)', 1, 'ka', 500, 1500, -1, 1); wit('T3 std (1033, 1034) fenetres voisines', 2, 'std', 1033, 1034, 1, -1); wit('T4 KRYPTOS (7, 1999)', 3, 'ka', 7, 1999, -1, -1);
// verification de checkInj : comparaison naive par paires
let bad = 0; const NN = 100000;
for (let it = 0; it < NN; it++) {
  const n = 1 + Math.floor(rnd() * 24), P = new Int32Array(32), D = new Int32Array(32); const small = rnd() < 0.7 ? 5 + Math.floor(rnd() * 8) : 26;
  for (let e = 0; e < n; e++) { P[e] = Math.floor(rnd() * small); D[e] = rnd() < 0.5 ? P[e] * 3 % 26 : Math.floor(rnd() * small); if (rnd() < 0.9) D[e] = (P[e] * 3) % 26 + (rnd() < 0.05 ? 1 : 0); D[e] %= 26; }
  let ok = true; for (let i = 0; i < n && ok; i++) for (let j = i + 1; j < n; j++) { if ((P[i] === P[j]) !== (D[i] === D[j])) { ok = false; break; } }
  const distinct = new Set(Array.from(P.subarray(0, n))).size; const exp = ok ? n - distinct : -1; if (K.checkInj(n, P, D) !== exp) bad++;
}
out += 'checkInj contre comparaison naive par paires : ' + NN + ' cas, desaccords ' + bad + '\n';
out += 'RESUME C5 : ' + nT + ' temoins, trouves ' + nF + ', testables ' + nTe + ', testables trouves ' + nTeF + '\n';
fs.writeFileSync(path.join(__dirname, 'res', 'temoins_c5.txt'), out); console.log(out);
