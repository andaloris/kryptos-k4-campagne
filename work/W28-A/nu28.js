'use strict';
// nu28.js (W28-A) : PARTIE 2 (jeu de base) : systemes LINEAIRES en nu = mu^-1 (masque injectif), moteur exact lin26.decide (copie de work/W17-C/lin26.js).
//   acfirst <y> : P2-c = (AC, M, y) : A(P_i) = nu(g_i) - s1 nu(g_{i-L1}), g_i = A(C_i) + s2 y_i, i connu, i >= L1 (et, si y = AC, i - L1 >= L2) ;
//                 y = PG (q 2-26, d 1-25, d*floor(i/q), dedoublonne sur 97 positions), AC (y_i = A(C_{i-L2}), L2 1-96), RK (17 430 fenetres, y_i = A(t_i)), GR (221 082 flux, y_i = g_i chiffre 0-9),
//                 zero (y = 0 : REGRESSION, = ordre O3 de work/W17-C a p = 1). Cellule = (flux, L1 1-96, s1, s2, tableau).
//   acacm       : P2-d (3) = (AC1, AC2, M) : A(P_i) = nu(C_i) - s2 nu(C_{i-L2}) - s1 nu(C_{i-L1}) + s1 s2 nu(C_{i-L1-L2}), i >= L1 + L2 ; cellules (L1 <= L2, (s1,s2)) x tableau (37 056).
//   c2b         : regression : (M,AC,AC) mode 1 de work/W17-C/c23lib.js (copie du code c2cell) : 36 480 cellules, D injective.
//   Porte de cout (plan P2-c) : seules les cellules de v structurel >= vmin (4) sont decidees (union-find signe : exact pour la coherence lineaire modulo 26 ; lin26.decide ajoute l'injectivite de nu).
// Usage : node nu28.js run <acfirst:y|acacm> [vmin=4] [minutes=15] [textes=f] [out=d] [fenetres=a:b | flux=a:b]  ; node nu28.js worker ... (interne) ; node nu28.js merge <lot> [textes=f] [out=d] ; node nu28.js regress
// Entrees : textes_nul.txt (K4 puis M01-M20), W6-R/textes.txt, lib21.js, lin26.js. Sorties : out/<lot>_slice_k.json, out/<lot>_resume.txt, out/<lot>_textes.tsv, out/<lot>_k4v4.tsv.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib21.js'), LIN = require('./lin26.js'), C4 = require('./c4_28.js');
const { AIDX, md } = X; const S0 = X.SETS[0]; const POS = Array.from(S0.pos), PC = Array.from(S0.pc); const NT = 21;
const BUDGET1 = 400000, BUDGET3 = 2500;
// ---- coherence lineaire exacte modulo 26 (sans injectivite) pour equations nu(a) + eps nu(b) = w ; union-find signe
const up = new Int32Array(64), sg = new Int32Array(64), co = new Int32Array(64), fx = new Int32Array(64), seen = new Int32Array(64); let stp = 0;
function find(x) { // renvoie la racine, met a jour sg[x], co[x] (nu(x) = sg[x] nu(racine) + co[x])
  if (up[x] === x) return x; const p = up[x]; const r = find(p); // apres : sg[p], co[p] relatifs a r
  const s = sg[x] * sg[p], c = ((sg[x] * co[p] + co[x]) % 26 + 26) % 26; up[x] = r; sg[x] = s; co[x] = c; return r; }
const mm = (x, m) => ((x % m) + m) % m;
function consistent26(a, b, w, n, eps) {
  stp++; const touch = (x) => { if (seen[x] !== stp) { seen[x] = stp; up[x] = x; sg[x] = 1; co[x] = 0; fx[x] = -1; } };
  for (let q = 0; q < n; q++) {
    const x = a[q], y = b[q]; touch(x); touch(y); const rx = find(x), ry = find(y); const sa = sg[x], ca = co[x], sb = sg[y], cb = co[y]; // nu(x) = sa nu(rx) + ca, nu(y) = sb nu(ry) + cb
    if (rx !== ry) { // sa nu(rx) + ca + eps (sb nu(ry) + cb) = w  =>  nu(rx) = sa (w - ca - eps cb) - sa eps sb nu(ry)
      const c0 = mm(sa * (w[q] - ca - eps * cb), 26), s0 = -sa * eps * sb; up[rx] = ry; sg[rx] = s0; co[rx] = c0;
      if (fx[rx] >= 0) { const f = mm(s0 * (fx[rx] - c0), 13); if (fx[ry] >= 0 && fx[ry] !== f) return false; fx[ry] = f; } }
    else { const k = sa + eps * sb, rhs = mm(w[q] - ca - eps * cb, 26); // k nu(r) + (ca + eps cb) = w
      if (k === 0) { if (rhs !== 0) return false; }
      else { if (rhs % 2) return false; const r2 = mm(k === 2 ? rhs / 2 : -rhs / 2, 13); if (fx[rx] >= 0 && fx[rx] !== r2) return false; fx[rx] = r2; } }
  }
  return true; }
// ---- catalogues
function loadTexts(file) { const ls = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((x) => x.trim()); const ids = [], txt = []; for (const l of ls) { const f = l.split('\t'); ids.push(f[0]); txt.push(f[1].trim()); } return { ids: ids.slice(0, NT), txt: txt.slice(0, NT) }; }
function pgCatalogue() { const seen = new Set(), out = [], ids = []; for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = Int32Array.from({ length: 97 }, (_, i) => (d * Math.floor(i / q)) % 26); const k = Array.from(v).join(','); if (!seen.has(k)) { seen.add(k); out.push(v); ids.push(q + ',' + d); } } return { rows: out, ids }; }
// ---- P2-c : une cellule (texte t deja prepare) ; renvoie {cons, resolved, v, vs} ou null si v structurel < vmin
const ai = new Int32Array(32), aj = new Int32Array(32), wv = new Int32Array(32), eqpos = new Int32Array(32);
function acfirstCell(Ci, yv, L1, s1, s2, A, vmin, mode, L2, decideAll) {
  // Ci : indices A(C_i) (Int32Array 97) ; yv : flux y_i (Int32Array 97) ou null (zero) ; mode 'ac' : y_i = Ci[i - L2] (i >= L2)
  const a = AIDX[A]; let n = 0;
  for (let e = 0; e < 24; e++) { const i = POS[e]; if (i < L1) continue; const j = i - L1; let gi, gj;
    if (mode === 'ac') { if (j < L2) continue; gi = md(Ci[i] + s2 * Ci[i - L2]); gj = md(Ci[j] + s2 * Ci[j - L2]); } else if (yv) { gi = md(Ci[i] + s2 * yv[i]); gj = md(Ci[j] + s2 * yv[j]); } else { gi = Ci[i]; gj = Ci[j]; }
    ai[n] = gi; aj[n] = gj; wv[n] = a[PC[e]]; eqpos[n] = e; n++; }
  if (!n) return vmin > 0 ? null : { cons: true, resolved: true, v: 0, vs: 0, n: 0 };
  const vs = n - C4.structO3(ai, aj, n, s1); if (vs < vmin) return null;
  if (!consistent26(ai, aj, wv, n, -s1)) return { cons: false, vs, n };
  // decision exacte (injectivite de nu) : equations en variables compactees
  const vm = new Int32Array(26).fill(-1); let nn = 0; for (let q = 0; q < n; q++) { if (vm[ai[q]] < 0) vm[ai[q]] = nn++; if (vm[aj[q]] < 0) vm[aj[q]] = nn++; }
  const eqs = []; for (let q = 0; q < n; q++) eqs.push({ c: [[vm[ai[q]], 1], [vm[aj[q]], -s1]], r: wv[q] });
  const d = LIN.decide(nn, nn, eqs, s1 === 1, BUDGET3); return { cons: d.cons, resolved: d.resolved, v: n - d.rank13, vs, n };
}
// ---- P2-d (3) : (AC1, AC2, M)
function acacmCell(letters, L1, L2, s1, s2, A) {
  const a = AIDX[A]; const vm = new Int32Array(26).fill(-1); let nn = 0; const eqs = []; const Lm = L1 + L2;
  for (let e = 0; e < 24; e++) { const i = POS[e]; if (i < Lm) continue; const cs = [letters[i], letters[i - L2], letters[i - L1], letters[i - Lm]]; for (const c of cs) if (vm[c] < 0) vm[c] = nn++;
    eqs.push({ c: [[vm[cs[0]], 1], [vm[cs[1]], -s2], [vm[cs[2]], -s1], [vm[cs[3]], s1 * s2]], r: a[PC[e]] }); }
  if (!eqs.length) return { cons: true, resolved: true, v: 0, n: 0 };
  const gauge = (1 - s1) * (1 - s2) === 0; const d = LIN.decide(nn, nn, eqs, gauge, BUDGET1); return { cons: d.cons, resolved: d.resolved, v: eqs.length - d.rank13, n: eqs.length };
}
module.exports = { consistent26, acfirstCell, acacmCell, loadTexts, pgCatalogue, runSlice };
// ---- lanceur
function args() { const o = { vmin: 4, minutes: 15, textes: path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), out: path.join(__dirname, 'res', 'nu'), range: null, nsl: 24 };
  for (const a of process.argv.slice(4)) { const i = a.indexOf('='); if (i < 0) continue; const k = a.slice(0, i), v = a.slice(i + 1); if (k === 'vmin') o.vmin = +v; else if (k === 'minutes') o.minutes = +v; else if (k === 'textes') o.textes = path.resolve(v); else if (k === 'out') o.out = path.resolve(v); else if (k === 'flux') o.range = v.split(':').map(Number); else if (k === 'nsl') o.nsl = +v; } return o; }
const mode = process.argv[2];
function flowCatalogue(y) { if (y === 'RK') return X.loadWindows().map((w) => [X.idxText(w, 0), X.idxText(w, 1)]); if (y === 'GR') { const g = X.loadGromark(); return g.rows.map((r) => { const v = Int32Array.from(r); return [v, v]; }); } if (y === 'PG') { const c = pgCatalogue(); return c.rows.map((v) => [v, v]); } if (y === 'AC' || y === 'zero') return [null]; throw new Error('y'); }
function newAgg() { return { cells: 0, struct: new Float64Array(NT), fil: new Float64Array(NT), coh: new Float64Array(NT), unres: new Float64Array(NT), hist: new Float64Array(NT * 16), k4l: [], vsmax: new Float64Array(NT) }; }
function runSlice(lot, T, o, k, nsl) {
  const G = newAgg(); const idx = [0, 1].map((A) => T.txt.map((s) => X.idxText(s, A)));
  if (lot === 'acacm') { const letters = T.txt.map((s) => Int32Array.from(s, (c) => c.charCodeAt(0) - 65));
    for (let L1 = 1 + k; L1 <= 96; L1 += nsl) for (let L2 = L1; L2 <= 96; L2++) for (const [s1, s2] of L1 < L2 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 1], [1, -1], [-1, -1]]) for (let A = 0; A < 2; A++) { G.cells++;
      for (let t = 0; t < NT; t++) { const r = acacmCell(letters[t], L1, L2, s1, s2, A); if (r.cons) { G.coh[t]++; if (!r.resolved) G.unres[t]++; G.hist[t * 16 + Math.min(15, r.v)]++; if (t === 0 && r.v >= 4) G.k4l.push([L1, L2, s1, s2, A, r.v, r.resolved ? 0 : 1].join('\t')); } } }
    return G; }
  const y = lot.split(':')[1]; const cat = flowCatalogue(y); const nf = cat.length; const a0 = o.range ? o.range[0] : 0, a1 = o.range ? o.range[1] : nf;
  for (let w = a0 + k; w < a1; w += nsl) { const fl = cat[w];
    for (let L2 = y === 'AC' ? 1 : 0; L2 <= (y === 'AC' ? 96 : 0); L2++) for (let L1 = 1; L1 <= 96; L1++) for (const s1 of [1, -1]) for (const s2 of (y === 'zero' ? [1] : [1, -1])) for (let A = 0; A < 2; A++) {
      G.cells++; for (let t = 0; t < NT; t++) { const r = acfirstCell(idx[A][t], y === 'AC' || y === 'zero' ? null : fl[A], L1, s1, s2, A, o.vmin, y === 'AC' ? 'ac' : 'fl', L2, false);
        if (r === null) continue; G.struct[t]++; if (r.vs > G.vsmax[t]) G.vsmax[t] = r.vs; if (!r.cons) continue; G.coh[t]++; if (r.resolved === false) G.unres[t]++; G.hist[t * 16 + Math.min(15, r.v)]++;
        if (t === 0 && r.v >= 4 && G.k4l.length < 100000) G.k4l.push([w, L2, L1, s1, s2, A, r.v, r.resolved ? 0 : 1].join('\t')); } } }
  return G; }
if (require.main === module && mode === 'worker') { try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
  const lot = process.argv[3]; const o = JSON.parse(process.argv[4]); const k = +process.argv[5]; const T = loadTexts(o.textes); const G = runSlice(lot, T, o, k, o.nsl);
  const out = {}; for (const key of Object.keys(G)) out[key] = (G[key] instanceof Float64Array) ? Array.from(G[key]) : G[key]; fs.mkdirSync(o.out, { recursive: true }); fs.writeFileSync(path.join(o.out, lot.replace(':', '_') + '_slice_' + k + '.json'), JSON.stringify(out)); }
else if (require.main === module && mode === 'run') { const lot = process.argv[3]; const o = args(); const sf = (k) => path.join(o.out, lot.replace(':', '_') + '_slice_' + k + '.json'); fs.mkdirSync(o.out, { recursive: true }); const t0 = Date.now(); const todo = []; for (let k = 0; k < o.nsl; k++) if (!fs.existsSync(sf(k))) todo.push(k);
  let running = 0, idx = 0; const next = () => { if (idx >= todo.length || (Date.now() - t0) / 60000 > o.minutes) { if (running === 0) console.log(lot + ' fini ou temps ecoule ; tranches restantes ' + todo.slice(idx).length + ' ; duree ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); return; }
    const k = todo[idx++]; running++; const ch = cp.fork(__filename, ['worker', lot, JSON.stringify(o), String(k)]); ch.on('exit', () => { running--; fs.writeFileSync(path.join(__dirname, 'avancement_nu_' + lot.replace(':', '_') + '.txt'), (o.nsl - todo.slice(idx).length - running) + ' ' + o.nsl + '\n'); next(); }); };
  for (let i = 0; i < 3; i++) next(); }
else if (require.main === module && mode === 'merge') { const lot = process.argv[3]; const o = args(); const T = loadTexts(o.textes); const Gs = []; for (let k = 0; k < o.nsl; k++) Gs.push(JSON.parse(fs.readFileSync(path.join(o.out, lot.replace(':', '_') + '_slice_' + k + '.json'), 'utf8')));
  const S = (key, n) => { const r = new Array(n).fill(0); for (const g of Gs) for (let i = 0; i < n; i++) r[i] += g[key][i]; return r; }; const cells = Gs.reduce((s, g) => s + g.cells, 0), struct = S('struct', NT), coh = S('coh', NT), unres = S('unres', NT), hist = S('hist', NT * 16), vsmax = Gs.reduce((m, g) => g.vsmax.map((v, i) => Math.max(v, m[i] || 0)), []);
  const hv = (t) => hist.slice(t * 16, t * 16 + 16); const vmax = (t) => { let m = -1; hv(t).forEach((x, v) => { if (x) m = v; }); return m; }; const sh = coh.slice(1);
  let tsv = 'texte\tverifications\tcoherents\n'; for (let t = 0; t < NT; t++) hv(t).forEach((x, v) => { if (x) tsv += [T.ids[t], v, x].join('\t') + '\n'; });
  const v6 = (t) => hv(t).slice(6).reduce((a, b) => a + b, 0); const vmK = vmax(0), vmS = Math.max(...Array.from({ length: 20 }, (_, i) => vmax(i + 1)));
  const verdict = vmK >= 6 ? (vmS >= vmK ? 'K4 v>=6 mais un melange fait autant : NON DISCRIMINANT' : 'ALERTE') : 'K4 v max ' + vmK + ' < 6 : NON DISCRIMINANT';
  const res = lot + ' resume ' + new Date().toString() + '\ncellules par texte ' + cells + ' ; cellules a v structurel >= vmin : K4 ' + struct[0] + ', melanges min-moy-max ' + Math.min(...struct.slice(1)) + '-' + (struct.slice(1).reduce((a, b) => a + b, 0) / 20).toFixed(0) + '-' + Math.max(...struct.slice(1)) + ' ; v structurel max K4 ' + vsmax[0] + ', melanges max ' + Math.max(...vsmax.slice(1)) + '\n'
    + 'coherentes (v >= vmin) : K4 ' + coh[0] + ' (non resolues ' + unres[0] + '), melanges min-moy-max ' + Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...sh) + ' ; rang K4 ' + (1 + sh.filter((v) => v > coh[0]).length) + '/21\nhistogramme v K4 : ' + hv(0).map((x, v) => (x ? v + ':' + x : '')).filter(Boolean).join(' ') + ' ; melanges (somme) : ' + hv(1).map((_, v) => { let s = 0; for (let t = 1; t < NT; t++) s += hv(t)[v]; return s ? v + ':' + s : ''; }).filter(Boolean).join(' ') + '\nK4 v>=6 : ' + v6(0) + ' ; melanges v>=6 (somme) ' + Array.from({ length: 20 }, (_, i) => v6(i + 1)).reduce((a, b) => a + b, 0) + ' ; verdict : ' + verdict + '\n';
  fs.writeFileSync(path.join(o.out, lot.replace(':', '_') + '_resume.txt'), res); fs.writeFileSync(path.join(o.out, lot.replace(':', '_') + '_textes.tsv'), tsv); fs.writeFileSync(path.join(o.out, lot.replace(':', '_') + '_k4v4.tsv'), [].concat(...Gs.map((g) => g.k4l)).join('\n') + '\n'); console.log(res); }

// ---- regressions (melanges seulement : K4 non lu) ; jeu de base
if (require.main === module && mode === 'regress') {
  const T = loadTexts(path.join(X.ROOT, 'work/W13-K/textes_nul.txt')); let out = 'regress nu28 (melanges M01-M20, jeu de base, K4 non lu) ' + new Date().toString() + '\n';
  // (1) acfirst y = zero (vmin 0) contre l'ordre O3 de W17-C a p = 1 (c4_text_*.json : o3a, o3v, o3u, cellules (L, s, A) de p = 1)
  let n = 0, bad = 0; const i3 = (L, si, A) => (((0) * 96 + (L - 1)) * 2 + si) * 2 + A; // p = 1
  for (let t = 1; t < NT; t++) { const old = JSON.parse(fs.readFileSync(path.join(X.ROOT, 'work/W17-C/res/c4_text_' + t + '.json'), 'utf8')); const idx = [0, 1].map((A) => X.idxText(T.txt[t], A));
    for (let L = 1; L <= 96; L++) for (const s1 of [1, -1]) for (let A = 0; A < 2; A++) { const r = acfirstCell(idx[A], null, L, s1, 1, A, 0, 'fl', 0, true); const c = i3(L, s1 === 1 ? 0 : 1, A); n++;
      const oc = old.o3a[c] === 1; const mc = r !== null && r.cons; if (oc !== mc || (oc && (old.o3v[c] !== r.v || (old.o3u[c] > 0) !== (r.resolved === false)))) bad++; } }
  out += '(1) (AC,M,y=0) = O3 p=1 de W17-C : cellules comparees ' + n + ' ; ecarts ' + bad + '\n';
  // (2) consistent26 (filtre) contre lin26.decide sans injectivite (nnu = 0) sur des systemes tires au hasard
  let seed = 28; const rnd = (m) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % m; }; let b2 = 0, n2 = 0, coh2 = 0;
  for (let it = 0; it < 300000; it++) { const nn = 2 + rnd(24), m = 1 + rnd(12), eps = rnd(2) ? 1 : -1; const a = [], b = [], w = []; const sol = Array.from({ length: nn }, () => rnd(26)); const plant = rnd(2); const eqs = [];
    for (let q = 0; q < m; q++) { const x = rnd(nn), y = rnd(nn); a.push(x); b.push(y); let rhs = plant ? mm(sol[x] + eps * sol[y], 26) : rnd(26); if (plant && rnd(8) === 0) rhs = rnd(26); w.push(rhs); eqs.push({ c: [[x, 1], [y, eps]], r: rhs }); }
    const f = consistent26(Int32Array.from(a), Int32Array.from(b), Int32Array.from(w), m, eps); const d = LIN.decide(nn, 0, eqs, false, 1e9); n2++; if (d.cons) coh2++; if (d.cons !== f) b2++; }
  out += '(2) filtre consistent26 contre lin26.decide (sans injectivite) : ' + n2 + ' systemes tires (coherents ' + coh2 + ') ; desaccords ' + b2 + '\n';
  // (3) (M,AC,AC) mode 1 de W17-C (copie de c23lib.c2cell, D = C - s2 C_{i-L2} - s1 C_{i-L1} + s1 s2 C_{i-L1-L2}) : melanges seulement
  const idx3 = [0, 1].map((A) => T.txt.map((s) => X.idxText(s, A))); const stM = new Int32Array(26), vM = new Int32Array(26), stI = new Int32Array(26); let ep = 0;
  const inj = (A, t, L1, L2, s1, s2) => { const Ci = idx3[A][t]; ep++; let ok = true; for (let e = 0; e < 24; e++) { const i = POS[e]; if (i < L1 + L2) continue; const d = md(Ci[i] - s2 * Ci[i - L2] - s1 * Ci[i - L1] + s1 * s2 * Ci[i - L1 - L2]); const p = PC[e];
      if (stM[p] === ep) { if (vM[p] !== d) return false; } else { if (stI[d] === ep) return false; stM[p] = ep; vM[p] = d; stI[d] = ep; } } return true; };
  const cnt = new Array(NT).fill(0); let tst = 0, cells = 0;
  for (let A = 0; A < 2; A++) for (let L1 = 1; L1 <= 95; L1++) for (let L2 = L1 + 1; L2 <= 96; L2++) for (const s1 of [1, -1]) for (const s2 of [1, -1]) { cells++; let ns = 0; for (let t = 1; t < NT; t++) if (inj(A, t, L1, L2, s1, s2)) { ns++; cnt[t]++; } if (ns <= 1) tst++; }
  const sh = cnt.slice(1); out += '(3) E59 C2b mode 1 (melanges) : cellules ' + cells + ' ; testables ' + tst + ' ; melanges coherents min-moy-max ' + Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(0) + '-' + Math.max(...sh) + ' (origine W17-C c2_resume « B mode1 » : 36480 ; 9172 ; 27143-27155-27184)\n';
  fs.mkdirSync(path.join(__dirname, 'res'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'res', 'regress_nu28.txt'), out); console.log(out); }
