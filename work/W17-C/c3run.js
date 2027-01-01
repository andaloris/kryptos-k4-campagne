'use strict';
// c3run.js (W17-C) : LOT C3 : masque libre + autocle par le chiffre + texte de la sculpture (ordre M, RK, AC).
// D_i = A(C_i) + s1 A(C_{i-L}) + s2 A(t_i), i >= L, t = une des 17 430 fenetres distinctes de 97 lettres (work/W6-R/textes.txt), L 1-96,
// 4 signes, 2 tableaux ; test : lettre claire connue -> D fonction injective (jeu de base). K4 contre 20 melanges (meme fenetre).
// Usage : node c3run.js bench | run [minutes] | worker k | merge   (20 tranches de fenetres, reprise = relancer run ; 3 fils, priorite basse)
// Sorties : res/c3_slice_<k>.json, res/c3_resume.txt, res/c3_k4_testables.tsv (plafond), res/essais_c3.txt, avancement_c3.txt "<tranches> 20 c3 tranches"
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib14.js'), K = require('./c23lib.js');
const RES = path.join(__dirname, 'res'); const texts = X.loadTexts(); const NT = texts.length; const S = X.SETS[0];
const wins = X.loadWindows(), nW = wins.length; const NSL = 20; const sf = (k) => path.join(RES, 'c3_slice_' + k + '.json');
const mode = process.argv[2]; const T0 = mode === 'bench' ? 1 : 0; // bench : melanges seulement (K4 non touche)
const pc = Int32Array.from(S.pc), pos = Int32Array.from(S.pos); const f0 = new Int32Array(97); for (let L = 0; L < 97; L++) { let f = 0; while (f < 24 && pos[f] < L) f++; f0[L] = f; }
const stM = new Int32Array(26), vM = new Int32Array(26), stI = new Int32Array(26); let ep = 0;
function prep() { // DP[A][t] = Int32Array(97*2*24) : indice (L*2+si)*24+e ; si 0 : s1=+1, 1 : s1=-1
  const DP = [];
  for (let A = 0; A < 2; A++) { DP.push([]); for (let t = 0; t < NT; t++) { const Ci = X.idxText(texts[t], A); const a = new Int32Array(97 * 2 * 24);
    for (let L = 1; L <= 96; L++) for (let si = 0; si < 2; si++) for (let e = f0[L]; e < 24; e++) { const i = pos[e]; a[(L * 2 + si) * 24 + e] = X.md(Ci[i] + (si ? -1 : 1) * Ci[i - L]); }
    DP[A].push(a); } }
  return DP;
}
function slice(k, tFirst, tLast) {
  const DP = prep(); const a0 = Math.floor(k * nW / NSL), a1 = mode === 'bench' ? a0 + 40 : Math.floor((k + 1) * nW / NSL);
  const G = { k, a0, a1, cells: new Float64Array(96), tst: new Float64Array(96), dead: new Float64Array(96), k4c: new Float64Array(96), k4ct: new Float64Array(96), shsum: new Float64Array(96),
    hist: new Float64Array(26), histAll: new Float64Array(26), histSh: new Float64Array(26), cnt: new Float64Array(NT), cntT: new Float64Array(NT), cntL: new Float64Array(NT), al: [], lst: [], rd: [], rdSh: -99, rdMaxK: -99, rdN: 0 };
  const tvp = new Int32Array(24), tvm = new Int32Array(24), v = new Int32Array(NT); v[0] = -1;
  for (let w = a0; w < a1; w++) for (let A = 0; A < 2; A++) {
    const ti = X.idxText(wins[w], A); for (let e = 0; e < 24; e++) { tvp[e] = ti[pos[e]]; tvm[e] = (26 - ti[pos[e]]) % 26; }
    for (let L = 1; L <= 96; L++) for (let si = 0; si < 2; si++) for (let s2i = 0; s2i < 2; s2i++) {
      const tv = s2i ? tvm : tvp; const off = (L * 2 + si) * 24; const f = f0[L], n = 24 - f; let ns = 0;
      for (let t = T0; t < NT; t++) {
        const dp = DP[A][t]; ep++; let distinct = 0, ok = true;
        for (let e = f; e < 24; e++) { let d = dp[off + e] + tv[e]; if (d >= 26) d -= 26; const p = pc[e];
          if (stM[p] === ep) { if (vM[p] !== d) { ok = false; break; } } else { if (stI[d] === ep) { ok = false; break; } stM[p] = ep; vM[p] = d; stI[d] = ep; distinct++; } }
        v[t] = ok ? n - distinct : -1; if (t > 0 && ok) ns++; }
      const test = ns <= 1; const Li = L - 1; G.cells[Li]++; G.shsum[Li] += ns; const k = v[0] >= 0;
      for (let t = 0; t < NT; t++) if (v[t] >= 0) { G.cnt[t]++; if (test) G.cntT[t]++; if (t > 0 && ns - 1 <= 1) G.cntL[t]++; if (t === 0 && test) G.cntL[0]++; if (t > 0) G.histSh[Math.min(v[t], 25)]++; }
      if (test) { G.tst[Li]++; if (!k) G.dead[Li]++; }
      if (k) { G.k4c[Li]++; G.histAll[Math.min(v[0], 25)]++; if (test) { G.k4ct[Li]++; G.hist[Math.min(v[0], 25)]++;
          if (v[0] >= 3 && G.lst.length < 1500) G.lst.push([w, L, si ? -1 : 1, s2i ? -1 : 1, A, v[0], ns].join('\t'));
          if (v[0] >= 8 && ns === 0 && G.al.length < 200) G.al.push([w, L, si ? -1 : 1, s2i ? -1 : 1, A, v[0]].join('\t'));
          if (L <= 64) { const rd = reading(0, A, ti, L, si ? -1 : 1, s2i ? -1 : 1); if (rd.n >= 30) { G.rdN++; if (rd.score > G.rdMaxK) G.rdMaxK = rd.score; if (rd.score > -5.2 && G.rd.length < 200) G.rd.push([w, L, si ? -1 : 1, s2i ? -1 : 1, A, v[0], ns, rd.n, rd.score.toFixed(2)].join('\t')); } } } }
      // lecture de reference des melanges coherents (L <= 64)
      if (L <= 64) for (let t = 1; t < NT; t++) if (v[t] >= 0) { const rd = reading(t, A, ti, L, si ? -1 : 1, s2i ? -1 : 1); if (rd.n >= 30 && rd.score > G.rdSh) G.rdSh = rd.score; }
    }
    if ((w - a0) % 50 === 0) fs.writeFileSync(path.join(__dirname, 'avancement_c3_sl' + k + '.txt'), (w - a0) + ' ' + (a1 - a0) + ' c3 tranche ' + k + '\n');
  }
  return G;
}
const IDXT = [0, 1].map((A) => texts.map((s) => X.idxText(s, A)));
const isCrib = new Array(97).fill(false); for (const p of S.pos) isCrib[p] = true;
function reading(t, A, ti, L, s1, s2) {
  const Ci = IDXT[A][t], Dfull = new Array(97).fill(-1); for (let i = L; i < 97; i++) Dfull[i] = X.md(Ci[i] + s1 * Ci[i - L] + s2 * ti[i]);
  return K.readScore(K.partialFromD(Dfull, S), isCrib);
}
if (mode === 'bench') {
  const t0 = Date.now(); const G = slice(0, 0, 0); const dt = (Date.now() - t0) / 1000; // une tranche COMPLETE sur K4 + melanges serait un calcul K4 : bench = voir run
  const est = dt / 40 * nW / 3; const m = 'bench C3 (melanges seulement, 40 fenetres) : ' + dt.toFixed(1) + ' s ; extrapolation 17430 fenetres x 21 textes sur 3 fils : ' + (est * 21 / 20 / 60).toFixed(1) + ' min'; fs.writeFileSync(path.join(RES, 'bench_c3.txt'), m + '\n'); console.log(m);
} else if (mode === 'worker') {
  try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
  const k = +process.argv[3]; const G = slice(k); for (const key of ['cells', 'tst', 'dead', 'k4c', 'k4ct', 'shsum', 'hist', 'histAll', 'histSh', 'cnt', 'cntT', 'cntL']) G[key] = Array.from(G[key]);
  fs.writeFileSync(sf(k), JSON.stringify(G));
} else if (mode === 'run') {
  const maxMin = +(process.argv[3] || 25); const t0 = Date.now(); const todo = []; for (let k = 0; k < NSL; k++) if (!fs.existsSync(sf(k))) todo.push(k);
  const prog = () => { let d = 0; for (let k = 0; k < NSL; k++) if (fs.existsSync(sf(k))) d++; fs.writeFileSync(path.join(__dirname, 'avancement_c3.txt'), d + ' ' + NSL + ' c3 tranches\n'); };
  prog(); let running = 0, idx = 0;
  const next = () => { if (idx >= todo.length || (Date.now() - t0) / 60000 > maxMin) { if (running === 0) { prog(); console.log('fini ou temps ecoule'); } return; } const k = todo[idx++]; running++;
    const ch = cp.fork(__filename, ['worker', String(k)]); ch.on('exit', () => { running--; prog(); next(); }); };
  for (let i = 0; i < 3; i++) next();
} else if (mode === 'merge') {
  const Gs = []; for (let k = 0; k < NSL; k++) Gs.push(JSON.parse(fs.readFileSync(sf(k), 'utf8')));
  const sum = (key, n) => { const r = new Array(n).fill(0); for (const g of Gs) for (let i = 0; i < n; i++) r[i] += g[key][i]; return r; };
  const cells = sum('cells', 96), tst = sum('tst', 96), dead = sum('dead', 96), k4c = sum('k4c', 96), k4ct = sum('k4ct', 96), shsum = sum('shsum', 96), hist = sum('hist', 26), histAll = sum('histAll', 26), histSh = sum('histSh', 26), cnt = sum('cnt', NT), cntT = sum('cntT', NT), cntL = sum('cntL', NT);
  const T = (a) => a.reduce((x, y) => x + y, 0); let out = 'c3 resume ' + new Date().toString() + '\n';
  out += 'cellules ' + T(cells) + ' (17 430 fenetres x 96 L x 4 signes x 2 tableaux) ; testables ' + T(tst) + ' ; mortes ' + T(dead) + ' ; K4 coherent ' + T(k4c) + ' (testables ' + T(k4ct) + ')\n';
  const sh = cnt.slice(1), shT = cntT.slice(1); out += 'cellules coherentes par texte : K4 ' + cnt[0] + ', melanges min-moy-max ' + Math.min(...sh) + '-' + (T(sh) / 20).toFixed(0) + '-' + Math.max(...sh) + ' ; rang K4 ' + (1 + sh.filter((v) => v > cnt[0]).length) + '/21 ; dans les cellules testables K4 ' + cntT[0] + ', melanges ' + Math.min(...shT) + '-' + (T(shT) / 20).toFixed(1) + '-' + Math.max(...shT) + ' ; rang ' + (1 + shT.filter((v) => v > cntT[0]).length) + '/21 ; rang equitable leave-one-out ' + (1 + cntL.slice(1).filter((v) => v > cntL[0]).length) + '/21 (K4 ' + cntL[0] + ', melanges ' + Math.min(...cntL.slice(1)) + '-' + (T(cntL.slice(1)) / 20).toFixed(1) + '-' + Math.max(...cntL.slice(1)) + ')\n';
  out += 'histogramme v (K4 coherent TESTABLE) : ' + hist.map((h, v) => (h ? v + ':' + h : '')).filter((x) => x).join(' ') + '\n';
  out += 'histogramme v (K4 coherent, toutes) : ' + histAll.map((h, v) => (h ? v + ':' + h : '')).filter((x) => x).join(' ') + '\n';
  out += 'histogramme v (melanges coherents, somme des 20) : ' + histSh.map((h, v) => (h ? v + ':' + h : '')).filter((x) => x).join(' ') + '\n';
  out += 'par L (cellules testables / K4 coherent testable / melanges coherents moyens par cellule) pour L = 1, 5, 10, 20, 30, 40, 50, 60, 64, 66, 68, 70, 72 :\n';
  for (const L of [1, 5, 10, 20, 30, 40, 50, 60, 64, 66, 68, 70, 72]) out += ' L=' + L + ' : ' + tst[L - 1] + '/' + cells[L - 1] + ' testables, K4 coherent testables ' + k4ct[L - 1] + ', melanges moy ' + (shsum[L - 1] / cells[L - 1] / 1).toFixed(2) + '\n';
  const al = [].concat(...Gs.map((g) => g.al)), rd = [].concat(...Gs.map((g) => g.rd)); let rdSh = -99, rdK = -99, rdN = 0; for (const g of Gs) { if (g.rdSh > rdSh) rdSh = g.rdSh; if (g.rdMaxK > rdK) rdK = g.rdMaxK; rdN += g.rdN; }
  out += 'ALERTES (K4 coherent testable, v>=8, aucun melange) : ' + al.length + (al.length ? ' : ' + al.slice(0, 20).join(' | ') : '') + '\n';
  out += 'LECTURE directe (L<=64, >=30 fenetres de 4 lettres, K4 coherent testable) : cellules lues ' + rdN + ', meilleur score K4 ' + (rdK > -99 ? rdK.toFixed(2) : 'aucun') + ' ; meilleur score des melanges coherents ' + (rdSh > -99 ? rdSh.toFixed(2) : 'aucun') + ' ; scores > -5,2 : ' + rd.length + (rd.length ? ' : ' + rd.slice(0, 10).join(' | ') : '') + '\n';
  const lst = [].concat(...Gs.map((g) => g.lst)); fs.writeFileSync(path.join(RES, 'c3_k4_testables.tsv'), 'fenetre\tL\ts1\ts2\ttableau\tv\tmelanges_coherents\n' + lst.slice(0, 3000).join('\n') + '\n');
  fs.writeFileSync(path.join(RES, 'c3_resume.txt'), out); fs.writeFileSync(path.join(RES, 'essais_c3.txt'), 'essais ' + (T(cells) * NT) + ' (cellules x 21 textes), jeu de base\n'); console.log(out);
}
