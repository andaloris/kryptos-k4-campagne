'use strict';
// dlots28.js (W28-A) : lots a "fonction injective" (masque libre, le masque se lit sur un flux D connu) pour le jeu de base ET les 24 jeux a lettre retiree EN UN PASSAGE.
//   Modes :  c3  = E59 C3  (ordre M,RK,AC) : D_i = A(C_i) + s1 A(C_{i-L}) + s2 A(t_i), i >= L, 17 430 fenetres, L 1-96, 4 signes, 2 tableaux (13 386 240 cellules)
//            p2a = NOUVEAU (ordre M,AC,RK) : D_i = A(C_i) + s1 A(C_{i-L}) + s2 A(t_i) + s1 s2 A(t_{i-L}), i >= L (meme comptage de cellules)
//            c5  = E59 C5 : D_i = A(C_i) + s1 A(t1_i) + s2 A(t2_i), 2 070 fenetres (K1-K3), paires non ordonnees, 4 signes, 2 tableaux (17 131 320 cellules)
//   Test (un jeu) : lettre claire connue -> D est une fonction INJECTIVE sur les positions connues utilisees (i >= L) ; v = n_utilisees - lettres claires distinctes ; l'injectivite n'est pas comptee.
//   Jeux : retirer UN couple (position r de 0..23) ; la cellule est coherente au jeu r+1 ssi aucune violation ne subsiste sans r. Une premiere violation (paires (e, f)) fournit les SEULS
//   candidats de retrait {e, f} : au plus 2 rescans suffisent (propriete exacte, verifiee contre une evaluation naive jeu par jeu par verif_dlots28.js).
//   Pour une cellule coherente au jeu 0 : coherente a tous les jeux, v_jeu(r+1) = v0 - 1 + [lettre claire de r unique parmi les positions utilisees] (r utilise), v0 sinon.
// Usage : node dlots28.js run <c3|c5|p2a> [minutes=15] [textes=fichier] [out=dossier]  : tranches en 3 fils, priorite basse ; reprise = relancer
//         node dlots28.js merge <c3|c5|p2a> [textes=fichier] [out=dossier]             : resume -> out/<lot>_resume.txt, <lot>_jeux.tsv, <lot>_textes.tsv, <lot>_k4v4.tsv
//         node dlots28.js worker <lot> <k> <ntranches> <textes> <out>                   : interne
// Entrees : work/W13-K/textes_nul.txt (K4 puis M01-M20), work/W6-R/textes.txt, work/W6-F/jeux.json (via lib21.js). Sorties : voir ci-dessus ; avancement_<lot>.txt.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib21.js');
const NT = 21, NJ = 24, HV = 14; // histogramme v : 0..12, 13 = >= 13
const S0 = X.SETS[0]; const pos = Int32Array.from(S0.pos), pc = Int32Array.from(S0.pc);
const f0 = new Int32Array(98); for (let L = 0; L < 98; L++) { let f = 0; while (f < 24 && pos[f] < L) f++; f0[L] = f; } // premier indice utilise (pos >= L) ; L = 0 : tous
const uniq = []; for (let L = 0; L < 98; L++) { const u = new Int8Array(24); const cntL = new Int32Array(26); for (let e = f0[L]; e < 24; e++) cntL[pc[e]]++; for (let e = f0[L]; e < 24; e++) u[e] = cntL[pc[e]] === 1 ? 1 : 0; uniq.push(u); }
const stM = new Int32Array(26), vM = new Int32Array(26), stI = new Int32Array(26), pM = new Int32Array(26), pI = new Int32Array(26); let ep = 0, VA = -1, VB = -1;
// renvoie le nombre de lettres claires distinctes parmi les positions utilisees (sans skip), ou -1 si une violation (VA, VB = indices des deux positions)
function scan(D, f, skip) {
  ep++; let distinct = 0;
  for (let e = f; e < 24; e++) {
    if (e === skip) continue; const p = pc[e], d = D[e];
    if (stM[p] === ep) { if (vM[p] !== d) { VA = e; VB = pM[p]; return -1; } }
    else { if (stI[d] === ep) { VA = e; VB = pI[d]; return -1; } stM[p] = ep; vM[p] = d; pM[p] = e; stI[d] = ep; pI[d] = e; distinct++; }
  }
  return distinct;
}
// resultat pour un texte : res[0] = v0 ou -1 ; res[1..4] = (r1, v1, r2, v2) jeux coherents par retrait (r = indice 0..23 du couple retire), -1 sinon
function evalText(D, f, res, b) {
  res[b + 1] = res[b + 2] = res[b + 3] = res[b + 4] = -1;
  const n = 24 - f; const d = scan(D, f, -1);
  if (d >= 0) { res[b] = n - d; return; }
  res[b] = -1; const a = VA, c = VB;
  const d1 = scan(D, f, a); if (d1 >= 0) { res[b + 1] = a; res[b + 2] = n - 1 - d1; }
  const d2 = scan(D, f, c); if (d2 >= 0) { res[b + 3] = c; res[b + 4] = n - 1 - d2; }
}
function loadTexts(file) { const ls = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((x) => x.trim()); const ids = [], txt = []; for (const l of ls) { const f = l.split('\t'); ids.push(f[0]); txt.push(f[1].trim()); } if (txt.length < NT) throw new Error('21 textes attendus'); return { ids: ids.slice(0, NT), txt: txt.slice(0, NT) }; }
function newG() { return { baseCnt: new Float64Array(NT * 98 * HV), candCnt: new Float64Array(NT * NJ * HV), cells: 0, tst: 0, dead: 0, k4c: 0, k4ct: 0, hist: new Float64Array(26), histAll: new Float64Array(26), histSh: new Float64Array(26),
  cnt: new Float64Array(NT), cntT: new Float64Array(NT), cntL: new Float64Array(NT), perL: { cells: new Float64Array(98), tst: new Float64Array(98), k4ct: new Float64Array(98), shsum: new Float64Array(98) }, k4l: [] }; }
// accumulation d'une cellule (resultats res[t*5..]) : L = 0 pour c5
function accum(G, res, L, info) {
  let ns = 0; for (let t = 1; t < NT; t++) if (res[t * 5] >= 0) ns++;
  const test = ns <= 1; G.cells++; G.perL.cells[L]++; G.perL.shsum[L] += ns; const v0 = res[0];
  if (test) { G.tst++; G.perL.tst[L]++; if (v0 < 0) G.dead++; }
  for (let t = 0; t < NT; t++) {
    const b = t * 5, v = res[b];
    if (v >= 0) { G.baseCnt[(t * 98 + L) * HV + Math.min(v, HV - 1)]++; G.cnt[t]++; if (test) G.cntT[t]++; if (t > 0 && ns - 1 <= 1) G.cntL[t]++; if (t === 0 && test) G.cntL[0]++; if (t > 0) G.histSh[Math.min(v, 25)]++; }
    else { for (let q = 1; q <= 3; q += 2) { const r = res[b + q]; if (r >= 0) G.candCnt[(t * NJ + r) * HV + Math.min(res[b + q + 1], HV - 1)]++; } }
  }
  if (v0 >= 0) { G.k4c++; G.histAll[Math.min(v0, 25)]++; if (test) { G.k4ct++; G.perL.k4ct[L]++; G.hist[Math.min(v0, 25)]++; } }
  // liste K4 : coherent a v >= 4 a un jeu quelconque
  let want = false; if (v0 >= 0) { if (v0 >= 4) want = true; } else for (let q = 1; q <= 3; q += 2) if (res[q] >= 0 && res[q + 1] >= 4) want = true;
  if (want && G.k4l.length < 200000) G.k4l.push(info + '\t' + v0 + '\t' + (v0 >= 0 ? '' : [1, 3].filter((q) => res[q] >= 0).map((q) => (res[q] + 1) + ':' + res[q + 1]).join(',')) + '\t' + ns);
}
// ---- c3 / p2a
function sliceC3(mode, texts, wins, a0, a1, onProg) {
  const G = newG(); const DP = [];
  for (let A = 0; A < 2; A++) { DP.push([]); for (let t = 0; t < NT; t++) { const Ci = X.idxText(texts[t], A); const a = new Int32Array(97 * 2 * 24);
    for (let L = 1; L <= 96; L++) for (let si = 0; si < 2; si++) for (let e = f0[L]; e < 24; e++) { const i = pos[e]; a[(L * 2 + si) * 24 + e] = X.md(Ci[i] + (si ? -1 : 1) * Ci[i - L]); } DP[A].push(a); } }
  const tv = new Int32Array(24), D = new Int32Array(24), res = new Int32Array(NT * 5);
  for (let w = a0; w < a1; w++) for (let A = 0; A < 2; A++) {
    const ti = X.idxText(wins[w], A);
    for (let L = 1; L <= 96; L++) { const f = f0[L];
      for (let si = 0; si < 2; si++) for (let s2i = 0; s2i < 2; s2i++) {
        const s1 = si ? -1 : 1, s2 = s2i ? -1 : 1; const off = (L * 2 + si) * 24;
        for (let e = f; e < 24; e++) { const i = pos[e]; let x = ti[i]; if (mode === 'p2a') x += s1 * ti[i - L]; tv[e] = ((s2 * x) % 26 + 26) % 26; }
        for (let t = 0; t < NT; t++) { const dp = DP[A][t]; for (let e = f; e < 24; e++) { let d = dp[off + e] + tv[e]; if (d >= 26) d -= 26; D[e] = d; } evalText(D, f, res, t * 5); }
        accum(G, res, L, w + '\t' + L + '\t' + s1 + '\t' + s2 + '\t' + A);
      } }
    if (onProg && (w - a0) % 50 === 0) onProg(w - a0, a1 - a0);
  }
  return G;
}
// ---- c5 : paires de fenetres (a < b), a = k, k + nsl, ...
function sliceC5(texts, wins, k, nsl, onProg) {
  const G = newG(); const CB = [0, 1].map((A) => texts.map((s) => { const Ci = X.idxText(s, A), a = new Int32Array(24); for (let e = 0; e < 24; e++) a[e] = Ci[pos[e]]; return a; }));
  const TW = [0, 1].map((A) => wins.map((w) => { const ti = X.idxText(w, A), a = new Int32Array(24); for (let e = 0; e < 24; e++) a[e] = ti[pos[e]]; return a; }));
  const comb = new Int32Array(24), D = new Int32Array(24), res = new Int32Array(NT * 5); const NW = wins.length;
  for (let a = k; a < NW; a += nsl) { for (let b = a + 1; b < NW; b++) for (let A = 0; A < 2; A++) { const ta = TW[A][a], tb = TW[A][b];
      for (let s1 = 0; s1 < 2; s1++) for (let s2 = 0; s2 < 2; s2++) {
        for (let e = 0; e < 24; e++) comb[e] = ((s1 ? 26 - ta[e] : ta[e]) + (s2 ? 26 - tb[e] : tb[e])) % 26;
        for (let t = 0; t < NT; t++) { const cb = CB[A][t]; for (let e = 0; e < 24; e++) { let d = cb[e] + comb[e]; if (d >= 26) d -= 26; D[e] = d; } evalText(D, 0, res, t * 5); }
        accum(G, res, 0, a + '\t' + b + '\t' + A + '\t' + (s1 ? -1 : 1) + '\t' + (s2 ? -1 : 1));
      } }
    if (onProg) onProg(a, NW); }
  return G;
}
function ser(G) { const o = {}; for (const key of Object.keys(G)) o[key] = (G[key] instanceof Float64Array) ? Array.from(G[key]) : G[key]; o.perL = { cells: Array.from(G.perL.cells), tst: Array.from(G.perL.tst), k4ct: Array.from(G.perL.k4ct), shsum: Array.from(G.perL.shsum) }; return o; }
function catalogue(lot) {
  if (lot === 'c5') { const OKID = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/; const seen = new Set(), wins = [];
    for (const l of fs.readFileSync(path.join(X.ROOT, 'work/W6-R/textes.txt'), 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length < 2 || !OKID.test(f[0])) continue; for (let i = 0; i + 97 <= f[1].length; i++) { const w = f[1].slice(i, i + 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } return wins; }
  return X.loadWindows();
}
const NSL = { c3: 20, p2a: 20, c5: 12 };
function opts() { const o = { minutes: 15, textes: path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), out: path.join(__dirname, 'res') }; for (const a of process.argv.slice(4)) { const i = a.indexOf('='); if (i > 0) { const k = a.slice(0, i), v = a.slice(i + 1); if (k === 'minutes') o.minutes = +v; else if (k === 'textes') o.textes = path.resolve(v); else if (k === 'out') o.out = path.resolve(v); } } return o; }
const mode = process.argv[2];
if (require.main === module) {
  if (mode === 'worker') {
    try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
    const [lot, ks, nss, tf, out] = process.argv.slice(3); const k = +ks, nsl = +nss; const T = loadTexts(tf); const wins = catalogue(lot); let G;
    const prog = (d, n) => fs.writeFileSync(path.join(__dirname, 'avancement_' + path.basename(out) + '_' + lot + '_sl' + k + '.txt'), d + ' ' + n + '\n');
    if (lot === 'c5') G = sliceC5(T.txt, wins, k, nsl, prog); else G = sliceC3(lot, T.txt, wins, Math.floor(k * wins.length / nsl), Math.floor((k + 1) * wins.length / nsl), prog);
    fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, lot + '_slice_' + k + '.json'), JSON.stringify(ser(G)));
    try { fs.unlinkSync(path.join(__dirname, 'avancement_' + path.basename(out) + '_' + lot + '_sl' + k + '.txt')); } catch (e) { /* ignore */ }
  } else if (mode === 'run') {
    const lot = process.argv[3], o = opts(), nsl = NSL[lot]; const sf = (k) => path.join(o.out, lot + '_slice_' + k + '.json'); const t0 = Date.now(); fs.mkdirSync(o.out, { recursive: true });
    const todo = []; for (let k = 0; k < nsl; k++) if (!fs.existsSync(sf(k))) todo.push(k);
    const prog = () => { let d = 0; for (let k = 0; k < nsl; k++) if (fs.existsSync(sf(k))) d++; fs.writeFileSync(path.join(__dirname, 'avancement_' + lot + '.txt'), d + ' ' + nsl + ' ' + lot + ' tranches\n'); };
    prog(); let running = 0, idx = 0;
    const next = () => { if (idx >= todo.length || (Date.now() - t0) / 60000 > o.minutes) { if (running === 0) { prog(); console.log('fini ou temps ecoule ; tranches restantes : ' + todo.filter((k) => !fs.existsSync(sf(k))).length + ' ; duree ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); } return; }
      const k = todo[idx++]; running++; const ch = cp.fork(__filename, ['worker', lot, String(k), String(nsl), o.textes, o.out]); ch.on('exit', () => { running--; prog(); next(); }); };
    for (let i = 0; i < 3; i++) next();
  } else if (mode === 'merge') {
    const lot = process.argv[3], o = opts(), nsl = NSL[lot]; const Gs = []; for (let k = 0; k < nsl; k++) Gs.push(JSON.parse(fs.readFileSync(path.join(o.out, lot + '_slice_' + k + '.json'), 'utf8')));
    const T = loadTexts(o.textes); merge(lot, Gs, T, o.out);
  }
}
function sumA(Gs, key, n) { const r = new Array(n).fill(0); for (const g of Gs) for (let i = 0; i < n; i++) r[i] += g[key][i]; return r; }
function hvOf(bc, cc, t, j) { // histogramme v du texte t au jeu j (0 = base, 1..24)
  const h = new Array(HV).fill(0);
  for (let L = 0; L < 98; L++) for (let vb = 0; vb < HV; vb++) { const c = bc[(t * 98 + L) * HV + vb]; if (!c) continue;
    if (j === 0) h[vb] += c; else { const r = j - 1; const used = f0[L] <= r; const vr = used ? vb - 1 + uniq[L][r] : vb; h[Math.max(vr, 0)] += c; } }
  if (j > 0) for (let v = 0; v < HV; v++) h[v] += cc[(t * NJ + (j - 1)) * HV + v];
  return h; }
function merge(lot, Gs, T, out) {
  const bc = sumA(Gs, 'baseCnt', NT * 98 * HV), cc = sumA(Gs, 'candCnt', NT * NJ * HV);
  const cells = Gs.reduce((s, g) => s + g.cells, 0), tst = Gs.reduce((s, g) => s + g.tst, 0), dead = Gs.reduce((s, g) => s + g.dead, 0), k4c = Gs.reduce((s, g) => s + g.k4c, 0), k4ct = Gs.reduce((s, g) => s + g.k4ct, 0);
  const hist = sumA(Gs, 'hist', 26), histAll = sumA(Gs, 'histAll', 26), histSh = sumA(Gs, 'histSh', 26), cnt = sumA(Gs, 'cnt', NT), cntT = sumA(Gs, 'cntT', NT), cntL = sumA(Gs, 'cntL', NT);
  const perL = { cells: sumA(Gs.map((g) => g.perL), 'cells', 98), tst: sumA(Gs.map((g) => g.perL), 'tst', 98), k4ct: sumA(Gs.map((g) => g.perL), 'k4ct', 98), shsum: sumA(Gs.map((g) => g.perL), 'shsum', 98) };
  const Tsum = (a) => a.reduce((x, y) => x + y, 0); const fmtH = (h) => h.map((x, v) => (x ? v + ':' + x : '')).filter((x) => x).join(' ');
  let o = lot + ' resume ' + new Date().toString() + '\n';
  // JEU 0 (regression)
  o += 'JEU 0 : cellules ' + cells + ' ; testables(E50) ' + tst + ' ; mortes ' + dead + ' ; K4 coherent ' + k4c + ' (testables ' + k4ct + ')\n';
  const sh = cnt.slice(1), shT = cntT.slice(1), shL = cntL.slice(1);
  o += 'JEU 0 : cellules coherentes par texte : K4 ' + cnt[0] + ', melanges min-moy-max ' + Math.min(...sh) + '-' + (Tsum(sh) / 20).toFixed(0) + '-' + Math.max(...sh) + ' ; rang K4 ' + (1 + sh.filter((v) => v > cnt[0]).length) + '/21 ; dans les cellules testables K4 ' + cntT[0] + ', melanges ' + Math.min(...shT) + '-' + (Tsum(shT) / 20).toFixed(1) + '-' + Math.max(...shT) + ' ; rang ' + (1 + shT.filter((v) => v > cntT[0]).length) + '/21 ; rang equitable leave-one-out ' + (1 + shL.filter((v) => v > cntL[0]).length) + '/21 (K4 ' + cntL[0] + ', melanges ' + Math.min(...shL) + '-' + (Tsum(shL) / 20).toFixed(1) + '-' + Math.max(...shL) + ')\n';
  o += 'JEU 0 : histogramme v (K4 coherent TESTABLE) : ' + fmtH(hist) + '\nJEU 0 : histogramme v (K4 coherent, toutes) : ' + fmtH(histAll) + '\nJEU 0 : histogramme v (melanges coherents, somme des 20) : ' + fmtH(histSh) + '\n';
  if (lot !== 'c5') { o += 'JEU 0 : par L (testables/cellules ; K4 coherent testables ; melanges coherents moyens par cellule) :'; for (const L of [1, 5, 10, 20, 30, 40, 50, 60, 64, 66, 68, 70, 72]) o += ' L=' + L + ':' + perL.tst[L] + '/' + perL.cells[L] + ',' + perL.k4ct[L] + ',' + (perL.shsum[L] / perL.cells[L]).toFixed(2); o += '\n'; }
  // PAR JEU : comptes par texte et histogrammes
  const hv = (t, j) => hvOf(bc, cc, t, j);
  let tsv = 'jeu\ttexte\tverifications\tcoherents\n', jeux = 'jeu\tK4_coherents\tK4_nouveaux(hors jeu 0)\tmelanges_min-moy-max\tmelanges_nouveaux_min-moy-max\trang_K4\tvmax_K4\tvmax_melanges_max\tK4_v>=4\tK4_v>=6\tmel_v>=6_somme\tverdict\n';
  const cnt0 = [], H = []; const vmaxOf = (h) => { let m = -1; for (let v = 0; v < HV; v++) if (h[v]) m = v; return m; };
  for (let j = 0; j <= 24; j++) { const hs = []; for (let t = 0; t < NT; t++) hs.push(hv(t, j)); H.push(hs); const cn = hs.map((h) => Tsum(h)); if (j === 0) cnt0.push(...cn);
    for (let t = 0; t < NT; t++) for (let v = 0; v < HV; v++) if (hs[t][v]) tsv += [j, T.ids[t], v === HV - 1 ? '>=' + v : v, hs[t][v]].join('\t') + '\n';
    const shc = cn.slice(1), nw = cn.map((c, t) => c - cnt0[t]), shn = nw.slice(1); const vmK = vmaxOf(hs[0]); const vmS = Math.max(...hs.slice(1).map(vmaxOf));
    const k4v4 = hs[0].slice(4).reduce((a, b) => a + b, 0), k4v6 = hs[0].slice(6).reduce((a, b) => a + b, 0), mv6 = hs.slice(1).reduce((a, h) => a + h.slice(6).reduce((x, y) => x + y, 0), 0);
    const verdict = vmK >= 6 ? (vmS >= vmK ? 'K4 v>=6 mais un melange fait autant : NON DISCRIMINANT' : 'ALERTE') : 'K4 v max ' + vmK + ' < 6 : ' + (k4v4 || vmS >= 4 ? 'NON DISCRIMINANT' : 'NON DISCRIMINANT');
    jeux += [j, cn[0], nw[0], Math.min(...shc) + '-' + (Tsum(shc) / 20).toFixed(0) + '-' + Math.max(...shc), Math.min(...shn) + '-' + (Tsum(shn) / 20).toFixed(0) + '-' + Math.max(...shn), 1 + shc.filter((v) => v > cn[0]).length, vmK, vmS, k4v4, k4v6, mv6, verdict].join('\t') + '\n'; }
  fs.writeFileSync(path.join(out, lot + '_textes.tsv'), tsv); fs.writeFileSync(path.join(out, lot + '_jeux.tsv'), jeux);
  const k4l = [].concat(...Gs.map((g) => g.k4l)); fs.writeFileSync(path.join(out, lot + '_k4v4.tsv'), (lot === 'c5' ? 'a\tb\ttableau\ts1\ts2' : 'fenetre\tL\ts1\ts2\ttableau') + '\tv0(-1=incoherent au jeu 0)\tjeux:v\tmelanges_coherents_jeu0\n' + k4l.join('\n') + '\n');
  o += 'K4 : cellules coherentes a v >= 4 a au moins un jeu (liste ' + k4l.length + ' lignes, plafond 200 000 par tranche) -> ' + lot + '_k4v4.tsv\n';
  fs.writeFileSync(path.join(out, lot + '_resume.txt'), o + jeux); console.log(o + jeux);
}
module.exports = { hvOf, sumA, sliceC3, sliceC5, evalText, scan, merge, loadTexts, catalogue, f0, uniq, pos, pc, newG, NT, HV };
