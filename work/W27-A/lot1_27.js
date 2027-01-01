'use strict';
// lot1_27.js (W27-A) : LOT A = E50 lot 1 (masque libre + cle periodique libre + autocle par le chiffre, p 1-12, L 1-96, 2 tableaux, 2 signes, 2 cotes)
//   sous lettre perdue (delta +1) ou ajoutee (delta -1), g enumere (classes dedoublonnees), K4 contre 20 melanges ; delta 0 = regression.
// Usage  : node lot1_27.js <delta>      (delta = 0, 1 ou -1 ; un seul fil, quelques secondes)
// Entrees: work/W13-K/textes_nul.txt (21 lignes : K4 puis M01-M20) ; lib27.js, lib14.js (copie de W14-M).
// Sorties (res/) : lotA_d<delta>.bin (Int8, 21 textes x cellules, -1 = incoherent, sinon v) ; lotA_d<delta>_tableau.tsv (par p, format de work/W14-M/res/lot1_B.tsv) ;
//   lotA_d<delta>_tsv.tsv (texte, verifications, coherents) ; lotA_d<delta>_k4_v4.tsv (K4 coherent a v >= 4) ; lotA_d<delta>_k4_testables.tsv (K4 coherent, <= 1 melange coherent) ;
//   lotA_d<delta>_resume.txt ; delta 0 : lotA_d0_lot1_B_ordre_W14.tsv et lotA_d0_k4_coherentes_ordre_W14.tsv (meme ordre de cellules que W14-M, pour diff).
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
const L7 = require('./lib27.js');
const DELTA = parseInt(process.argv[2], 10);
if (![0, 1, -1].includes(DELTA)) throw new Error('delta');
const RES = path.join(__dirname, 'res');
const TX = fs.readFileSync(path.join(L7.X.ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('\t')[1].trim());
if (TX.length !== 21 || TX[0] !== L7.X.K4) throw new Error('textes');
const MEL = fs.readFileSync(path.join(L7.X.ROOT, 'work/W6-F/melanges.txt'), 'utf8').split(/\r?\n/).filter((x) => x).slice(0, 21);
for (let t = 0; t < 21; t++) if (MEL[t] !== TX[t]) throw new Error('textes_nul.txt != melanges.txt ligne ' + t);
const NT = 21;
const CT = L7.classTable(DELTA), NC = CT.total * L7.NCELL_PER_CLASS;
const t0 = Date.now(); const res = [];
for (let t = 0; t < NT; t++) { const o = new Int8Array(NC).fill(-1); L7.lot1TextClasses(TX[t], DELTA, CT, o); res.push(o); }
fs.writeFileSync(path.join(RES, 'lotA_d' + DELTA + '.bin'), Buffer.concat(res.map((o) => Buffer.from(o.buffer))));
const secs = ((Date.now() - t0) / 1000).toFixed(1);
// description d'une cellule
const classOf = []; for (const r of CT.rows) for (let q = 0; q < r.n; q++) classOf.push({ L: r.L, cl: r.cs[q] });
function desc(c) { const side = c & 1, sg = (c >> 1) & 1, A = (c >> 2) & 1, rest = c >> 3, p = (rest % 12) + 1, ci = (rest / 12) | 0; const k = classOf[ci]; return { p, L: k.L, A, sg, side, ci, g0: k.cl.g0, gs: k.cl.gs }; }
const pOf = (c) => ((c >> 3) % 12) + 1;
// agregation (copie de agg() de work/W14-M/lot1.js : memes colonnes)
function agg(resArr, ncell, pOfF, pmax) {
  let tableau = 'p\tcellules\ttestables\tmortes\tK4_coherentes\tK4_coh_testables\tK4_checks>=6\talertes\trang_K4_toutes\trang_K4_testables\tmelanges_min\tmelanges_moy\tmelanges_max\tmelanges_testables_min\tmelanges_testables_max\n';
  const alerts = [];
  for (let p = 1; p <= pmax; p++) {
    let n = 0, test = 0, dead = 0, k4c = 0, k4ct = 0, k4c6 = 0, al = 0; const cnt = new Array(NT).fill(0), cntT = new Array(NT).fill(0);
    for (let c = 0; c < ncell; c++) {
      if (pOfF(c) !== p) continue; n++;
      let ns = 0; for (let t = 1; t < NT; t++) if (resArr[t][c] >= 0) ns++;
      const tst = ns <= 1;
      for (let t = 0; t < NT; t++) if (resArr[t][c] >= 0) { cnt[t]++; if (tst) cntT[t]++; }
      const k = resArr[0][c] >= 0;
      if (tst) { test++; if (!k) dead++; }
      if (k) { k4c++; if (tst) k4ct++; if (resArr[0][c] >= 6) k4c6++; }
      if (k && ns === 0 && resArr[0][c] >= 6) { al++; alerts.push({ p, c, checks: resArr[0][c] }); }
    }
    const sh = cnt.slice(1), sht = cntT.slice(1);
    const rank = 1 + sh.filter((v) => v > cnt[0]).length, rankT = 1 + sht.filter((v) => v > cntT[0]).length;
    tableau += [p, n, test, dead, k4c, k4ct, k4c6, al, rank + '/21', rankT + '/21', Math.min(...sh), (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1), Math.max(...sh), Math.min(...sht), Math.max(...sht)].join('\t') + '\n';
  }
  return { tableau, alerts };
}
const a = agg(res, NC, pOf, 12);
fs.writeFileSync(path.join(RES, 'lotA_d' + DELTA + '_tableau.tsv'), a.tableau);
// texte, verifications, coherents
const CNM = ['K4'].concat(Array.from({ length: 20 }, (_, i) => 'M' + String(i + 1).padStart(2, '0')));
let tsv = 'texte\tverifications\tcoherents\n'; const hist = [];
for (let t = 0; t < NT; t++) { const h = new Array(30).fill(0); for (let c = 0; c < NC; c++) { const v = res[t][c]; if (v >= 0) h[v]++; } hist.push(h); for (let v = 0; v < 30; v++) if (h[v]) tsv += CNM[t] + '\t' + v + '\t' + h[v] + '\n'; }
fs.writeFileSync(path.join(RES, 'lotA_d' + DELTA + '_tsv.tsv'), tsv);
// listes K4
let l4 = 'p\tL\tg0\tg_classe\ttableau\tsigne\tcote\tchecks\tmelanges_coherents\tmelanges_a_v>=checks\n', lt = 'cellule\tp\tL\tg0\tg_classe\ttableau\tsigne\tcote\tchecks\tmelanges_coherents\n', nk4v4 = 0, nk4t = 0;
for (let c = 0; c < NC; c++) if (res[0][c] >= 0) {
  const d = desc(c); let ns = 0, nsv = 0; for (let t = 1; t < NT; t++) if (res[t][c] >= 0) { ns++; if (res[t][c] >= res[0][c]) nsv++; }
  const row = [d.p, d.L, d.g0, d.gs[0] + '-' + d.gs[d.gs.length - 1] + '(' + d.gs.length + ')', d.A ? 'KRYPTOS' : 'std', d.sg ? '+' : '-', d.side ? 'chiffre' : 'clair', res[0][c], ns];
  if (res[0][c] >= 4) { l4 += row.concat([nsv]).join('\t') + '\n'; nk4v4++; }
  if (ns <= 1) { lt += [c].concat(row).join('\t') + '\n'; nk4t++; }
}
fs.writeFileSync(path.join(RES, 'lotA_d' + DELTA + '_k4_v4.tsv'), l4); fs.writeFileSync(path.join(RES, 'lotA_d' + DELTA + '_k4_testables.tsv'), lt);
// resume : niveaux
let sm = 'LOT A delta ' + DELTA + ' : ' + CT.total + ' classes, ' + NC + ' cellules par texte, ' + (NC * NT) + ' essais, ' + secs + ' s\n';
const vmax = (t) => { let m = -1; for (let c = 0; c < NC; c++) if (res[t][c] > m) m = res[t][c]; return m; };
const vK = vmax(0); let nsvK = 0; const vS = []; for (let t = 1; t < NT; t++) vS.push(vmax(t));
for (let t = 1; t < NT; t++) if (vmax(t) >= vK) nsvK++;
const n6K = res[0].reduce((s, v) => s + (v >= 6 ? 1 : 0), 0), n6S = []; for (let t = 1; t < NT; t++) n6S.push(res[t].reduce((s, v) => s + (v >= 6 ? 1 : 0), 0));
sm += 'v maximal : K4 ' + vK + ' ; melanges ' + vS.join(' ') + ' ; melanges avec v max >= celui de K4 : ' + nsvK + '\n';
sm += 'cellules a v >= 6 : K4 ' + n6K + ' ; melanges ' + n6S.join(' ') + '\n';
sm += 'K4 coherent a v >= 4 : ' + nk4v4 + ' ; K4 coherent et <= 1 melange coherent : ' + nk4t + '\n';
const verdict = vK < 6 ? 'NON DISCRIMINANT (K4 coherent seulement sous 6 verifications, v max ' + vK + ')' : (nsvK === 0 ? 'ALERTE (v* = ' + vK + ', aucun melange a v >= v*)' : 'NON DISCRIMINANT a 6+ (au moins un melange a v >= v*)');
sm += 'verdict critere v : ' + verdict + '\n';
fs.writeFileSync(path.join(RES, 'lotA_d' + DELTA + '_resume.txt'), sm);
// delta 0 : ordre W14
if (DELTA === 0) {
  const w14 = (c) => { const d = desc(c); return ((((d.p - 1) * 96 + (d.L - 1)) * 2 + d.A) * 2 + d.sg) * 2 + d.side; };
  const resW = res.map((o) => { const r = new Int8Array(NC); for (let c = 0; c < NC; c++) r[w14(c)] = o[c]; return r; });
  const aw = agg(resW, NC, (c) => (((c >> 3) / 96) | 0) + 1, 12);
  fs.writeFileSync(path.join(RES, 'lotA_d0_lot1_B_ordre_W14.tsv'), aw.tableau);
  let lines = 'p\tL\ttableau\tsigne\tcote\tchecks\tmelanges_coherents\n';
  for (let c = 0; c < NC; c++) if (resW[0][c] >= 0) { const q = c; const side = q & 1, sg = (q >> 1) & 1, A = (q >> 2) & 1, rest = q >> 3, Lg = (rest % 96) + 1, p = ((rest / 96) | 0) + 1; let ns = 0; for (let t = 1; t < NT; t++) if (resW[t][c] >= 0) ns++; lines += [p, Lg, A ? 'KRYPTOS' : 'std', sg ? '+' : '-', side ? 'chiffre' : 'clair', resW[0][c], ns].join('\t') + '\n'; }
  fs.writeFileSync(path.join(RES, 'lotA_d0_k4_coherentes_ordre_W14.tsv'), lines);
}
console.log(sm);
