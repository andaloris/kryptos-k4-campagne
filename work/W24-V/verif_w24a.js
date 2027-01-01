// work/W24-V/verif_w24a.js : session principale, vague 24. RECOMPTAGE A PART, prepare d'avance, de la partie 1 de la
// piste W24-A (cle a retroaction, classe D2) ; aucun code du sous-agent.
// Hypothese : la cle k_i = A(C_i) - A(P_i) ou A(C_i) + A(P_i) (tableau std ou KRYPTOS : 4 flux), connue aux 24 positions
//   des mots connus, suit une recurrence a coefficients libres dans Z26 :
//   F1 : k_i = a*k_(i-1) + b*x_(i-L) + e                      (a, b, e : 26^3)
//   F2 : k_i = a*k_(i-1) + b*k_(i-2) + c*x_(i-L) + e          (26^4)
//   F3 : k_i = a*k_(i-m) + b*x_(i-L) + e, m 2-12 et 30-52     (26^3)
//   x = rang du chiffre (nature C, i-L >= 0) ou du clair (nature P, lettre i-L connue), meme tableau, L 1-96.
// Test : enumeration directe de tous les coefficients ; une cellule (forme, flux, nature, L[, m]) est coherente si au
//   moins un jeu de coefficients satisfait toutes ses equations. Verifications v = equations - inconnues + log26(nombre
//   de solutions). Solutions triviales signalees : « a0 » si toutes ont a = 0 (autocle simple, E5), « b0 » si une
//   solution a b = 0 (et c = 0) : recurrence pure, independante de x et de L.
// Usage   : node work/W24-V/verif_w24a.js <F1|F2|F3> <prefixe> [fichier de textes id<TAB>texte ; defaut textes_nul.txt]
// Sorties : <prefixe>_<forme>_cnt.tsv (texte, cellules, cellules a 6 verifications ou plus, coherentes, coherentes a 6
//           ou plus, dont non triviales), <prefixe>_<forme>_coh.tsv (cellules coherentes a 3 verifications ou plus),
//           <prefixe>_<forme>_log.txt.
'use strict';
const fs = require('fs'), [F, PRE, FTX] = process.argv.slice(2);
if (!['F1', 'F2', 'F3'].includes(F) || !PRE) { console.error('usage : node verif_w24a.js <F1|F2|F3> <prefixe> [textes]'); process.exit(2); }
const N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], NOM = ['std c-p', 'std c+p', 'kry c-p', 'kry c+p'], t0 = Date.now();
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
const TX = fs.readFileSync(FTX || 'work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
const MS = F === 'F3' ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].concat(Array.from({ length: 23 }, (_, k) => 30 + k)) : [1], NU = F === 'F2' ? 4 : 3;
let cnt = 'texte\tcellules\tcellules_6_ou_plus\tcoherentes\tcoherentes_6_ou_plus\tdont_non_triviales\n', coh = 'texte\tforme\tflux\tnature\tL\tm\tequations\tsolutions\tv\ttrivial\n', log = 'verif_w24a.js ' + F + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const X1 = new Int32Array(24), X2 = new Int32Array(24), XX = new Int32Array(24), Y = new Int32Array(24);
for (const [id, tx] of TX) { let ncell = 0, ntest = 0, ncoh = 0, ncoh6 = 0, nnt = 0;
  for (let dv = 0; dv < 4; dv++) { const a = AL[dv >> 1], sg = (dv & 1) ? 1 : -1, RC = Array.from(tx, ch => a.indexOf(ch)), RP = KN.map(l => l ? a.indexOf(l) : -1), K = RP.map((p, i) => p < 0 ? -1 : (((RC[i] + sg * p) % 26) + 26) % 26);
    for (const nat of ['C', 'P']) for (const m of MS) for (let L = 1; L <= 96; L++) { let n = 0;
      for (let i = 0; i < N; i++) { if (K[i] < 0 || i - m < 0 || K[i - m] < 0 || i - L < 0) continue; if (F === 'F2' && (i - 2 < 0 || K[i - 2] < 0)) continue; if (nat === 'P' && RP[i - L] < 0) continue;
        Y[n] = K[i]; X1[n] = K[i - m]; X2[n] = F === 'F2' ? K[i - 2] : 0; XX[n] = nat === 'C' ? RC[i - L] : RP[i - L]; n++; }
      if (n < 2) continue; ncell++; const pot = n - NU; if (pot >= 6) ntest++;
      let sols = 0, tousA0 = true, unB0 = false;
      if (F === 'F2') { for (let ca = 0; ca < 26; ca++) for (let cb = 0; cb < 26; cb++) for (let cc = 0; cc < 26; cc++) { const e = (((Y[0] - ca * X1[0] - cb * X2[0] - cc * XX[0]) % 26) + 26) % 26; let k = 1; while (k < n && (ca * X1[k] + cb * X2[k] + cc * XX[k] + e - Y[k]) % 26 === 0) k++; if (k === n) { sols++; if (ca !== 0) tousA0 = false; if (cc === 0) unB0 = true; } } }
      else { for (let ca = 0; ca < 26; ca++) for (let cb = 0; cb < 26; cb++) { const e = (((Y[0] - ca * X1[0] - cb * XX[0]) % 26) + 26) % 26; let k = 1; while (k < n && (ca * X1[k] + cb * XX[k] + e - Y[k]) % 26 === 0) k++; if (k === n) { sols++; if (ca !== 0) tousA0 = false; if (cb === 0) unB0 = true; } } }
      if (!sols) continue; ncoh++; const v = n - NU + Math.log(sols) / Math.log(26), triv = (tousA0 ? 'a0' : '') + (unB0 ? 'b0' : '');
      if (v >= 5.999) { ncoh6++; if (!triv) nnt++; } if (v >= 2.999) coh += [id, F, NOM[dv], nat, L, m, n, sols, v.toFixed(2), triv || '-'].join('\t') + '\n'; } }
  cnt += [id, ncell, ntest, ncoh, ncoh6, nnt].join('\t') + '\n'; log += id + ' : cellules ' + ncell + ', a 6 verifications possibles ou plus ' + ntest + ', coherentes ' + ncoh + ', coherentes a 6 ou plus ' + ncoh6 + ' (non triviales ' + nnt + ') (' + Math.round((Date.now() - t0) / 1000) + ' s)\n'; }
fs.writeFileSync(PRE + '_' + F + '_cnt.tsv', cnt); fs.writeFileSync(PRE + '_' + F + '_coh.tsv', coh); fs.writeFileSync(PRE + '_' + F + '_log.txt', log); process.stdout.write(log);
