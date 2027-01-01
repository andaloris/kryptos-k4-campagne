// COPIE de work/W24-V/verif_w24b2.js faite par work/W25-V/patch_w25b_p1.js (19/12) : indices de position lus a l'indice VRAI
// (W25_DELTA = -1 pour le jeu 25, +1 pour le jeu 26) ; usage inchange, prefixe de sortie a donner.
// work/W24-V/verif_w24b2.js : session principale, vague 24. RECOMPTAGE A PART, prepare d'avance, de la partie 2 de la
// piste W24-B (deux cles periodiques libres + pas progressif sur une TROISIEME periode) ; aucun code du sous-agent ;
// meme noyau que mon recomptage de E57 et de E75 (contraintes de cycle).
// Hypothese : d[i] = k1[i mod p1] + k2[i mod p2] + d*floor(i/q) (mod 26), k1 et k2 libres, les 250 couples de E57
//   (2 <= p1 <= p2 <= 26, ppcm > 24), d 1-25, 4 flux (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p), jeu de base,
//   K4 et les 20 melanges. Lot R : q = p1 ou p2 (regression : E57 A3, compare a work/W17-A/res/k4_A3_comptes.tsv).
//   Lot Q : q de 1 a 48, autre que p1 et p2.
// Verifications d'un systeme = nombre de contraintes de cycle du couple ; testable a 6 ou plus.
// Usage   : node work/W24-V/verif_w24b2.js [prefixe, defaut work/W24-V/w24b2] [fichier de textes, K4 en premier]
// Sorties : <prefixe>_<lot>_cnt.tsv (texte, verifications, systemes coherents), <prefixe>_Q_ge6.tsv (systemes coherents
//           a 6 verifications ou plus : texte, p1, p2, q, d, flux, verifications), <prefixe>_log.txt.
'use strict';
const fs = require('fs'), PRE = process.argv[2] || 'work/W24-V/w24b2', FTX = process.argv[3] || '';
const t0 = Date.now(), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const pgcd = (a, b) => b ? pgcd(b, a % b) : a, ppcm = (a, b) => a * b / pgcd(a, b);
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const DELTA = parseInt(process.env.W25_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0));   // W25 : indice vrai
const LG = fs.readFileSync(FTX || 'work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')), TEXTES = LG.map(f => f[1].trim());
if (POS.length !== 24 || TEXTES[0] !== J.K4) throw new Error('donnees');
const NT = TEXTES.length, RC = TEXTES.map(tx => AL.map(a => Array.from(tx, ch => a.indexOf(ch)))), RP = AL.map(a => KNOWN.map(ch => ch ? a.indexOf(ch) : -1));
const dval = (t, dv, i) => RC[t][dv >> 1][i] + ((dv & 1) ? 1 : -1) * RP[dv >> 1][i];
const COUPLES = []; for (let p1 = 2; p1 <= 26; p1++) for (let p2 = p1; p2 <= 26; p2++) if (ppcm(p1, p2) > 24) COUPLES.push([p1, p2]);
function contraintes(p1, p2, pos) { const m = pos.length, n = p1 + p2, par = new Array(n), vec = new Array(n); for (let q = 0; q < n; q++) { par[q] = q; vec[q] = null; }
  const find = q => { const acc = new Int32Array(m); while (par[q] !== q) { const v = vec[q]; for (let k = 0; k < m; k++) acc[k] += v[k]; q = par[q]; } return { r: q, acc }; }, cons = [];
  for (let j = 0; j < m; j++) { const A = find(pos[j] % p1), B = find(p1 + pos[j] % p2), c = new Int32Array(m); for (let k = 0; k < m; k++) c[k] = A.acc[k] - B.acc[k]; c[j] -= 1;
    if (A.r === B.r) { const sp = []; for (let k = 0; k < m; k++) if (c[k] % 26 !== 0) sp.push([k, c[k]]); cons.push(sp); } else { par[B.r] = A.r; vec[B.r] = c; } }
  return cons; }
const somme = (c, f) => { let s = 0; for (const [k, co] of c) s += co * f(k); return m26(s); };
let log = 'verif_w24b2.js -- ' + new Date().toLocaleString('fr-FR') + '\n', ge6 = 'texte\tp1\tp2\tq\td\tflux\tverifications\n'; const note = s => { log += s + '\n'; console.log(s); };
for (const lot of ['R', 'Q']) { const cnt = TEXTES.map(() => new Array(25).fill(0)); let essais = 0, testables = 0, insensibles = 0;
  for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2, IDX), v = cons.length; if (!v) continue;
    const qs = lot === 'R' ? (p1 === p2 ? [p1] : [p1, p2]) : Array.from({ length: 48 }, (_, k) => k + 1).filter(q => q !== p1 && q !== p2);
    const base = TEXTES.map((_, t) => [0, 1, 2, 3].map(dv => cons.map(c => somme(c, k => dval(t, dv, POS[k])))));
    for (const q of qs) { const S = cons.map(c => somme(c, k => Math.floor(IDX[k] / q))); if (S.every(x => x === 0)) insensibles += 25 * 4; essais += 100; if (v >= 6) testables += 100;
      for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { const b = base[t][dv]; for (let d = 1; d <= 25; d++) { let ok = true; for (let ci = 0; ci < v; ci++) if ((b[ci] - d * S[ci]) % 26 !== 0) { ok = false; break; }
          if (ok) { cnt[t][v]++; if (lot === 'Q' && v >= 6) ge6 += [LG[t][0], p1, p2, q, d, dv, v].join('\t') + '\n'; } } } } }
  let tsv = 'texte\tverifications\tsystemes_coherents\n'; for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) if (cnt[t][v]) tsv += [LG[t][0], v, cnt[t][v]].join('\t') + '\n'; fs.writeFileSync(PRE + '_' + lot + '_cnt.tsv', tsv);
  const niv = t => { let x = 0; for (let v = 1; v < 25; v++) if (cnt[t][v]) x = v; return x; }, s6 = t => cnt[t].slice(6).reduce((a, b) => a + b, 0);
  note('lot ' + lot + ' : systemes par texte ' + essais + ', testables ' + testables + ', dont le pas ne change aucune contrainte ' + insensibles + ' ; K4 [' + cnt[0].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + '] niveau maximal K4 ' + niv(0) + ', melanges ' + Math.max(...TEXTES.slice(1).map((_, k) => niv(k + 1))) + ' ; coherents a 6 ou plus : K4 ' + s6(0) + ', melanges ' + TEXTES.slice(1).map((_, k) => s6(k + 1)).join(' '));
  if (lot === 'R' && !FTX && DELTA === 0) { const ag = new Map(); for (const ln of fs.readFileSync('work/W17-A/res/k4_A3_comptes.tsv', 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] === 'A3' && f[1] === '0') ag.set(f[2] + '|' + f[3], +f[4]); }
    let same = 0, diff = 0; for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) { const a = ag.get(t + '|' + v) || 0; if (!a && !cnt[t][v]) continue; if (a === cnt[t][v]) same++; else diff++; } note('    regression contre E57 A3 (work/W17-A/res/k4_A3_comptes.tsv, jeu 0) : valeurs identiques ' + same + ', ecarts ' + diff); } }
note('duree ' + Math.round((Date.now() - t0) / 1000) + ' s'); fs.writeFileSync(PRE + '_Q_ge6.tsv', ge6); fs.writeFileSync(PRE + '_log.txt', log);
