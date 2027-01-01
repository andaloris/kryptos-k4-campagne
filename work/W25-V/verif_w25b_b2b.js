// COPIE de work/W24-V/verif_w24b2b.js faite par work/W25-V/patch_w25b_p1.js (19/12) : indices de position lus a l'indice VRAI
// (W25_DELTA = -1 pour le jeu 25, +1 pour le jeu 26) ; usage inchange, prefixe de sortie a donner.
// work/W24-V/verif_w24b2b.js : session principale, vague 24. RECOMPTAGE A PART du lot P2b de la piste W24-B (une cle
// periodique libre + DEUX pas progressifs) ; aucun code du sous-agent.
// Hypothese : d[i] = k[i mod p] + d1*floor(i/q1) + d2*floor(i/q2) (mod 26), k libre de periode p 1-20, q1 < q2 <= 26,
//   d1 et d2 de 1 a 25, 4 flux (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p), jeu de base.
// Test : dans chaque rang de cle (i mod p), toutes les lettres connues donnent la meme valeur
//   D_j - d1*floor(pos_j/q1) - d2*floor(pos_j/q2). Verifications = lettres connues - rangs de cle utilises.
// Usage   : node work/W24-V/verif_w24b2b.js [prefixe, defaut work/W24-V/w24b2b] [fichier de textes id<TAB>texte]
// Sorties : <prefixe>_cnt.tsv (texte, systemes essayes, systemes coherents), <prefixe>_coh.tsv (systemes coherents :
//           texte, p, q1, d1, q2, d2, flux, verifications), <prefixe>_log.txt.
'use strict';
const fs = require('fs'), PRE = process.argv[2] || 'work/W24-V/w24b2b', FTX = process.argv[3] || 'work/W13-K/textes_nul.txt';
const N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], NOM = ['std c-p', 'std c+p', 'kry c-p', 'kry c+p'], t0 = Date.now();
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KN[i]) POS.push(i);
const DELTA = parseInt(process.env.W25_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0));   // W25 : indice vrai
const TX = fs.readFileSync(FTX, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')), NT = TX.length;
const D = TX.map(([, tx]) => [0, 1, 2, 3].map(dv => { const a = AL[dv >> 1], sg = (dv & 1) ? 1 : -1; return POS.map(i => (((a.indexOf(tx[i]) + sg * a.indexOf(KN[i])) % 26) + 26) % 26); }));
const essais = new Array(NT).fill(0), ncoh = new Array(NT).fill(0); let coh = 'texte\tp\tq1\td1\tq2\td2\tflux\tverifications\n', vmin = 99;
for (let p = 1; p <= 20; p++) { const prem = new Int32Array(p).fill(-1), PA = []; let rangs = 0;   // paires (j, k) : meme rang, k = premiere lettre du rang
  for (let j = 0; j < 24; j++) { const r = IDX[j] % p; if (prem[r] < 0) { prem[r] = j; rangs++; } else PA.push([j, prem[r]]); }
  const v = 24 - rangs, nc = PA.length; vmin = Math.min(vmin, v); const A = new Int32Array(nc), B = new Int32Array(nc), R = new Int32Array(nc);
  for (let q1 = 1; q1 <= 25; q1++) for (let q2 = q1 + 1; q2 <= 26; q2++) { for (let c = 0; c < nc; c++) { const [j, k] = PA[c]; A[c] = Math.floor(IDX[j] / q1) - Math.floor(IDX[k] / q1); B[c] = Math.floor(IDX[j] / q2) - Math.floor(IDX[k] / q2); }
    for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { const d = D[t][dv]; for (let c = 0; c < nc; c++) R[c] = d[PA[c][0]] - d[PA[c][1]]; essais[t] += 625;
      for (let d1 = 1; d1 <= 25; d1++) for (let d2 = 1; d2 <= 25; d2++) { let c = 0; while (c < nc && (R[c] - d1 * A[c] - d2 * B[c]) % 26 === 0) c++; if (c === nc) { ncoh[t]++; coh += [TX[t][0], p, q1, d1, q2, d2, NOM[dv], v].join('\t') + '\n'; } } } } }
let cnt = 'texte\tsystemes_essayes\tsystemes_coherents\n', log = 'verif_w24b2b.js -- ' + new Date().toLocaleString('fr-FR') + ' ; verifications minimales sur p 1-20 : ' + vmin + '\n';
for (let t = 0; t < NT; t++) { cnt += [TX[t][0], essais[t], ncoh[t]].join('\t') + '\n'; log += TX[t][0] + ' : systemes ' + essais[t] + ', coherents ' + ncoh[t] + '\n'; }
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_cnt.tsv', cnt); fs.writeFileSync(PRE + '_coh.tsv', coh); fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
