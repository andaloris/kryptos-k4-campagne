'use strict';
// c4_28.js (W28-A) : P1-v = E59 C4 (ordres O1 = (V,AC,M), O2 = (AC,V,M) test necessaire, O3 = (AC,M,V)) pour le jeu de base et les 24 jeux a lettre retiree, PORTE DE COUT : seuls les systemes dont le
//   v STRUCTUREL (n - rang Z13, qui ne lit que l'IDENTITE des lettres chiffrees ; plan.md P1-v) est >= VMIN (4) sont decides exactement (lin26.decide, copie de work/W17-C/lin26.js).
//   O1 : A(P_i) = nu(C_i) - s nu(C_{i-L}) - k[i mod p]  (p 1-12, L 1-96, s = +-1, tableau 2 : 4 608 cellules) ; le v structurel ne depend pas du tableau.
//   O3 : a_j = A(C_j) - k[j mod p], A(P_i) = nu(a_i) - s nu(a_{i-L}) ; k[0] = 0, p 1-3, 26^(p-1) cles (269 952 systemes, 1 152 cellules (p, L, s, A)) ; cellule coherente si UN systeme (v >= VMIN) l'est.
//   Equations utilisables : positions connues du jeu avec i >= L. Budgets de work/W17-C/c4cells.js (O1 : 13^d13 <= 400 000 ; O3 : <= 2 500 ; au-dela : coherence lineaire seule, comptee coherente, signalee non resolue).
//   Le calcul des equations et de lin26.decide est CELUI de work/W17-C/c4cells.js (o1Cell, o3Key : copie dans ce fichier, arguments identiques) ; seul le v structurel (union-find pour O3, Gauss Z13 pour O1) est ajoute.
// Usage : node c4_28.js run [jeux=0,1,...,24] [textes=fichier] [out=dossier] [minutes=15] [vmin=4]   : 3 fils, priorite basse, un fichier res/c4/j<jeu>_t<texte>.json par couple ; reprise = relancer
//         node c4_28.js worker <jeu> <texte> <textes> <out> <vmin>                                    : interne
//         node c4_28.js merge [jeux=...] [textes=...] [out=...]                                      : resume out/c4_resume.txt, out/c4_jeux.tsv, out/c4_textes.tsv, out/c4_k4v4.tsv
//         node c4_28.js regress [textes=...]                                                         : jeu 0, compare aux work/W17-C/res/c4_text_*.json (cellules a v >= 4), melanges seulement si nok4
// Entrees : work/W13-K/textes_nul.txt, lib21.js (jeux), lin26.js. Sorties : voir ci-dessus ; avancement_c4_28.txt.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib21.js'), LIN = require('./lin26.js');
const { AIDX, md } = X; const BUDGET = 400000, BUDGET3 = 2500;
const TXT = new Map(); function letters(text) { let a = TXT.get(text); if (!a) { a = Int32Array.from(text, (c) => c.charCodeAt(0) - 65); TXT.set(text, a); } return a; }
// ---- copie de c4cells.js (W17-C) : equations + decision exacte
function o1Cell(text, set, p, L, s, A) {
  const C = letters(text); const a = AIDX[A]; const vm = new Int32Array(26).fill(-1); const km = new Int32Array(p).fill(-1); let nn = 0; const lst = [];
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i < L) continue; lst.push(e); const x = C[i], y = C[i - L]; if (vm[x] < 0) vm[x] = nn++; if (vm[y] < 0) vm[y] = nn++; }
  let nk = 0; for (const e of lst) { const r = (set.pos[e] + set.dl[e]) % p; if (km[r] < 0) km[r] = nk++; }
  const eqs = []; for (const e of lst) { const i = set.pos[e], r = (i + set.dl[e]) % p; eqs.push({ c: [[vm[C[i]], 1], [vm[C[i - L]], -s], [nn + km[r], -1]], r: a[set.pc[e]] }); }
  if (!lst.length) return { cons: true, resolved: true, v: 0, n: 0 };
  const d = LIN.decide(nn + nk, nn, eqs, true, BUDGET); return { cons: d.cons, resolved: d.resolved, v: lst.length - d.rank13, n: lst.length };
}
function o3Key(text, set, k, L, s, A) {
  const C = letters(text); const a = AIDX[A]; const p = k.length; const vm = new Int32Array(26).fill(-1); let nn = 0; const lst = [];
  const ai = [], aj = [];
  for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i < L) continue; lst.push(e); const x = md(a[C[i]] - k[(i + set.dl[e]) % p]), y = md(a[C[i - L]] - k[(i - L + set.dl[e]) % p]); ai.push(x); aj.push(y); if (vm[x] < 0) vm[x] = nn++; if (vm[y] < 0) vm[y] = nn++; }
  if (!lst.length) return { cons: true, resolved: true, v: 0, n: 0 };
  const eqs = lst.map((e, q) => ({ c: [[vm[ai[q]], 1], [vm[aj[q]], -s]], r: a[set.pc[e]] }));
  const d = LIN.decide(nn, nn, eqs, s === 1, BUDGET3); return { cons: d.cons, resolved: d.resolved, v: lst.length - d.rank13, n: lst.length };
}
// ---- v structurel
const INV13 = [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12]; const NC = 40, M = []; for (let r = 0; r < 32; r++) M.push(new Int32Array(NC));
function rank13(n, nc) { let rk = 0; for (let c = 0; c < nc && rk < n; c++) { let piv = -1; for (let r = rk; r < n; r++) if (M[r][c]) { piv = r; break; } if (piv < 0) continue; const t = M[piv]; M[piv] = M[rk]; M[rk] = t; const inv = INV13[M[rk][c]];
    for (let r = rk + 1; r < n; r++) { const f = (M[r][c] * inv) % 13; if (f) for (let cc = c; cc < nc; cc++) M[r][cc] = (((M[r][cc] - f * M[rk][cc]) % 13) + 13) % 13; } rk++; } return rk; }
const mod13 = (x) => ((x % 13) + 13) % 13;
function structO1(C, set, p, L, s) { let n = 0; for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i < L) continue; const row = M[n]; row.fill(0, 0, 26 + p); row[C[i]] = 1; row[C[i - L]] = mod13(row[C[i - L]] - s); const r = 26 + ((i + set.dl[e]) % p); row[r] = mod13(row[r] - 1); n++; } return n - rank13(n, 26 + p); }
// O3 : graphe sur les valeurs a (0-25) : arete (ai, aj) ; s = +1 : rang = noeuds - composantes ; s = -1 : rang = noeuds - composantes bipartites (boucle ou cycle impair = non bipartite). Union-find a parite.
const up = new Int32Array(26), par = new Int32Array(26), seen = new Int32Array(26), odd = new Int32Array(26); let stp = 0;
function ufind(x) { let r = x, pr = 0; while (up[r] !== r) { pr ^= par[r]; r = up[r]; } let y = x, py = pr; while (y !== r) { const nx = up[y], ny = par[y]; up[y] = r; par[y] = py; py ^= ny; y = nx; } return r; }
function structO3(ai, aj, n, s) {
  stp++; let nodes = 0; const tl = []; const touch = (x) => { if (seen[x] !== stp) { seen[x] = stp; up[x] = x; par[x] = 0; odd[x] = 0; nodes++; tl.push(x); } };
  for (let q = 0; q < n; q++) { const x = ai[q], y = aj[q]; touch(x); touch(y); const rx = ufind(x), ry = ufind(y); const px = x === rx ? 0 : par[x], py = y === ry ? 0 : par[y];
    if (rx === ry) { if (s === -1 && px === py) odd[rx] = 1; /* cycle impair (ou boucle) pour s = -1 */ } else { up[rx] = ry; par[rx] = px ^ py ^ 1; if (odd[rx]) odd[ry] = 1; } }
  let comps = 0, bip = 0; for (const x of tl) if (ufind(x) === x) { comps++; if (!odd[x]) bip++; }
  return s === 1 ? nodes - comps : nodes - bip; }
// ---- une cellule O1 / un texte
function run1(text, set, vmin, res) { // res : {o1 : [], o3 : [], n1s, n3s, ...}
  const C = letters(text); res.o1 = []; res.o3 = []; res.n1s = 0; res.n3s = 0; res.n3sys = 0;
  for (let p = 1; p <= 12; p++) for (let L = 1; L <= 96; L++) for (const s of [1, -1]) { const vs = structO1(C, set, p, L, s); if (vs < vmin) continue; res.n1s++;
    for (let A = 0; A < 2; A++) { const r = o1Cell(text, set, p, L, s, A); if (r.cons) res.o1.push([p, L, s, A, r.v, r.resolved ? 0 : 1]); } }
  const ai = new Int32Array(32), aj = new Int32Array(32);
  for (let A = 0; A < 2; A++) { const a = AIDX[A];
    for (let p = 1; p <= 3; p++) { const nk = Math.pow(26, p - 1);
      for (let L = 1; L <= 96; L++) for (const s of [1, -1]) { let any = false, best = -1, unres = 0, nsys = 0, nstruct = 0;
        for (let kc = 0; kc < nk; kc++) { const k = [0]; let q = kc; for (let r = 1; r < p; r++) { k.push(q % 26); q = (q / 26) | 0; }
          let n = 0; for (let e = 0; e < set.n; e++) { const i = set.pos[e]; if (i < L) continue; ai[n] = md(a[C[i]] - k[(i + set.dl[e]) % p]); aj[n] = md(a[C[i - L]] - k[(i - L + set.dl[e]) % p]); n++; }
          const vs = n - structO3(ai, aj, n, s); if (vs < vmin) continue; nstruct++;
          const r = o3Key(text, set, k, L, s, A); if (r.cons) { nsys++; any = true; if (!r.resolved) unres++; if (r.v > best) best = r.v; } }
        res.n3sys += nstruct; if (nstruct) res.n3s++; if (any) res.o3.push([p, L, s, A, best, unres, nsys, nstruct]); } } }
}
function loadTexts(file) { const ls = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((x) => x.trim()); const ids = [], txt = []; for (const l of ls) { const f = l.split('\t'); ids.push(f[0]); txt.push(f[1].trim()); } return { ids: ids.slice(0, 21), txt: txt.slice(0, 21) }; }
function args() { const o = { jeux: Array.from({ length: 25 }, (_, i) => i), textes: path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), out: path.join(__dirname, 'res', 'c4'), minutes: 15, vmin: 4 };
  for (const a of process.argv.slice(3)) { const i = a.indexOf('='); if (i < 0) continue; const k = a.slice(0, i), v = a.slice(i + 1); if (k === 'jeux') o.jeux = v.split(',').map(Number); else if (k === 'textes') o.textes = path.resolve(v); else if (k === 'out') o.out = path.resolve(v); else if (k === 'minutes') o.minutes = +v; else if (k === 'vmin') o.vmin = +v; } return o; }
const mode = process.argv[2];
if (require.main === module) {
  if (mode === 'worker') { try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
    const [js, ts, tf, out, vm] = process.argv.slice(3); const T = loadTexts(tf); const res = {}; const t0 = Date.now(); run1(T.txt[+ts], X.SETS[+js], +vm, res); res.secondes = (Date.now() - t0) / 1000;
    fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'j' + js + '_t' + ts + '.json'), JSON.stringify(res));
  } else if (mode === 'run') { const o = args(); const jobs = []; for (const j of o.jeux) for (let t = 0; t < 21; t++) if (!fs.existsSync(path.join(o.out, 'j' + j + '_t' + t + '.json'))) jobs.push([j, t]);
    const t0 = Date.now(); let running = 0, idx = 0, done = 0; fs.mkdirSync(o.out, { recursive: true });
    const next = () => { if (idx >= jobs.length || (Date.now() - t0) / 60000 > o.minutes) { if (running === 0) console.log('fini ou temps ecoule ; couples restants : ' + jobs.slice(idx).length + ' ; duree ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); return; }
      const [j, t] = jobs[idx++]; running++; const ch = cp.fork(__filename, ['worker', String(j), String(t), o.textes, o.out, String(o.vmin)]); ch.on('exit', () => { running--; done++; fs.writeFileSync(path.join(__dirname, 'avancement_c4_28.txt'), done + ' ' + jobs.length + ' couples (jeu, texte)\n'); next(); }); };
    for (let i = 0; i < 3; i++) next();
  } else if (mode === 'regress') { const o = args(); const T = loadTexts(o.textes); const set = X.SETS[0]; let n1 = 0, b1 = 0, n3 = 0, b3 = 0, tested = 0;
    const lo = process.env.W28_NOK4 ? 1 : 0;
    for (let t = lo; t < 21; t++) { const res = {}; run1(T.txt[t], set, o.vmin, res); const old = JSON.parse(fs.readFileSync(path.join(X.ROOT, 'work/W17-C/res/c4_text_' + t + '.json'), 'utf8')); tested++;
      const mine1 = new Map(res.o1.map((r) => [r[0] + '|' + r[1] + '|' + r[2] + '|' + r[3], r])); const i1 = (p, L, si, A) => (((p - 1) * 96 + (L - 1)) * 2 + si) * 2 + A;
      for (let p = 1; p <= 12; p++) for (let L = 1; L <= 96; L++) for (const s of [1, -1]) for (let A = 0; A < 2; A++) { const c = i1(p, L, s === 1 ? 0 : 1, A); const oc = old.o1c[c] === 1 && old.o1v[c] >= o.vmin; const m = mine1.get(p + '|' + L + '|' + s + '|' + A); n1++;
        if (oc !== !!m || (oc && (m[4] !== old.o1v[c] || m[5] !== old.o1u[c]))) b1++; }
      const mine3 = new Map(res.o3.map((r) => [r[0] + '|' + r[1] + '|' + r[2] + '|' + r[3], r]));
      for (let p = 1; p <= 3; p++) for (let L = 1; L <= 96; L++) for (const s of [1, -1]) for (let A = 0; A < 2; A++) { const c = i1(p, L, s === 1 ? 0 : 1, A) - i1(1, 1, 0, 0); const ob = old.o3v[c]; const oc = ob >= o.vmin; const m = mine3.get(p + '|' + L + '|' + s + '|' + A); n3++;
        if (oc !== !!m || (oc && m[4] !== ob)) b3++; } }
    const out = 'regress c4_28 jeu 0 vs work/W17-C/res/c4_text_*.json (cellules a v >= ' + o.vmin + ') : textes ' + tested + ' ; O1 cellules comparees ' + n1 + ' ecarts ' + b1 + ' ; O3 cellules comparees ' + n3 + ' ecarts ' + b3 + '\n'; fs.mkdirSync(path.join(__dirname, 'res'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'res', 'regress_c4_28.txt'), out); console.log(out);
  } else if (mode === 'merge') { mergeC4(args()); }
}
function mergeC4(o) {
  const T = loadTexts(o.textes); const NTT = 21; let tsv = 'jeu\ttexte\tordre\tverifications\tcoherents(cellules)\n', jeux = 'jeu\tordre\tcellules_v_struct>=' + o.vmin + '(K4)\tK4_coherentes\tmelanges_coh_min-moy-max\tvmax_K4\tvmax_melanges_max\tK4_v>=6\tmel_v>=6_somme\tnouveaux_K4(hors jeu 0)\tverdict\n', k4 = 'jeu\tordre\tp\tL\ts\ttableau\tv\tnon_resolu\n';
  const cache = {}; const get = (j, t) => { const k = j + '_' + t; if (!cache[k]) cache[k] = JSON.parse(fs.readFileSync(path.join(o.out, 'j' + j + '_t' + t + '.json'), 'utf8')); return cache[k]; };
  const ckey = (r) => r.slice(0, 4).join('|'); const base = {};
  for (const j of o.jeux) for (const ord of ['O1', 'O3']) {
    const per = []; for (let t = 0; t < NTT; t++) { const r = get(j, t); const list = ord === 'O1' ? r.o1 : r.o3; const h = {}; for (const c of list) h[c[4]] = (h[c[4]] || 0) + 1; per.push({ list, h, n: list.length, ns: ord === 'O1' ? r.n1s * 2 : r.n3s }); }
    for (let t = 0; t < NTT; t++) for (const v of Object.keys(per[t].h).sort((a, b) => a - b)) tsv += [j, T.ids[t], ord, v, per[t].h[v]].join('\t') + '\n';
    const vmax = (p) => { const ks = Object.keys(p.h).map(Number); return ks.length ? Math.max(...ks) : -1; };
    const sh = per.slice(1).map((p) => p.n), v6 = (p) => Object.keys(p.h).filter((v) => +v >= 6).reduce((a, v) => a + p.h[v], 0);
    if (j === 0) base[ord] = new Set(per[0].list.map(ckey)); const nw = j === 0 ? 0 : per[0].list.filter((c) => !base[ord].has(ckey(c))).length;
    const vmK = vmax(per[0]), vmS = Math.max(...per.slice(1).map(vmax));
    const verdict = vmK >= 6 ? (vmS >= vmK ? 'K4 v>=6 mais un melange fait autant : NON DISCRIMINANT' : 'ALERTE') : 'K4 v max ' + vmK + ' < 6 : NON DISCRIMINANT';
    jeux += [j, ord, per[0].ns, per[0].n, Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(0) + '-' + Math.max(...sh), vmK, vmS, v6(per[0]), per.slice(1).reduce((a, p) => a + v6(p), 0), nw, verdict].join('\t') + '\n';
    for (const c of per[0].list) if (c[4] >= 4) k4 += [j, ord, c[0], c[1], c[2], c[3], c[4], c[5]].join('\t') + '\n'; }
  fs.writeFileSync(path.join(o.out, 'c4_textes.tsv'), tsv); fs.writeFileSync(path.join(o.out, 'c4_jeux.tsv'), jeux); fs.writeFileSync(path.join(o.out, 'c4_k4v4.tsv'), k4); console.log(jeux);
}
module.exports = { run1, structO1, structO3, o1Cell, o3Key, loadTexts };
