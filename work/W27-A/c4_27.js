'use strict';
// c4_27.js (W27-A) : LOT B = E59 C4 (ordres (V,AC,M)=O1, (AC,V,M)=O2 par test necessaire a cle libre, (AC,M,V)=O3) sous lettre perdue / ajoutee, g enumere (classes) ; delta 0 = regression.
// Bibliotheque + lanceur.
//   node c4_27.js run <delta> <O1|O3> [t0 t1]   : 3 fils au plus (un fichier res/c4_d<delta>_<ordre>_t<t>.json par texte ; reprise = relancer) ; ne refait pas les textes deja faits
//   node c4_27.js worker <delta> <ordre> <t>    : interne
//   node c4_27.js merge <delta>                 : resume res/c4_d<delta>_resume.txt, res/c4_d<delta>_cellules_K4.tsv, res/c4_d<delta>_tsv.tsv (texte, verifications, coherents)
// Modele (plan, section 1 (6)) : O1 : A(P_i) = nu(C_i) - s nu(C_src) - k[x mod p] ; O3 : a_j = A(C_j) - k[x_j mod p], A(P_i) = nu(a_i) - s nu(a_src), la cle de la source au rang z mod p (z = x - L, indice vrai).
// Moteur : lin26.js (copie de W17-C), budgets de c4cells.js (O1 400 000, O3 2 500).
// Entrees: work/W13-K/textes_nul.txt ; lib27.js (classes). Sorties : voir ci-dessus ; avancement dans avancement_c4_27.txt.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const L7 = require('./lib27.js'), LIN = require('./lin26.js');
const { X, POS, PC, XV, NK } = L7; const { AIDX, md } = X;
const RES = path.join(__dirname, 'res');
const BUDGET = 400000, BUDGET3 = 2500;
const TXT = new Map();
function letters(text) { let a = TXT.get(text); if (!a) { a = Int32Array.from(text, (c) => c.charCodeAt(0) - 65); TXT.set(text, a); } return a; }
// O1 : cl = classe {src, zz}, renvoie {cons, resolved, v, n}
function o1Class(text, delta, cl, p, s, A) {
  const C = letters(text), a = AIDX[A], xs = XV(delta); const vm = new Int32Array(26).fill(-1), km = new Int32Array(p).fill(-1); let nn = 0; const lst = [];
  for (let e = 0; e < NK; e++) { const sr = cl.src[e]; if (sr < 0) continue; lst.push(e); const u = C[POS[e]], y = C[sr]; if (vm[u] < 0) vm[u] = nn++; if (vm[y] < 0) vm[y] = nn++; }
  let nk = 0; for (const e of lst) { const r = xs[e] % p; if (km[r] < 0) km[r] = nk++; }
  const eqs = [];
  for (const e of lst) { const r = xs[e] % p; eqs.push({ c: [[vm[C[POS[e]]], 1], [vm[C[cl.src[e]]], -s], [nn + km[r], -1]], r: a[PC[e]] }); }
  if (!lst.length) return { cons: true, resolved: true, v: 0, n: 0 };
  const d = LIN.decide(nn + nk, nn, eqs, true, BUDGET);
  return { cons: d.cons, resolved: d.resolved, v: lst.length - d.rank13, n: lst.length };
}
function o3Key(text, delta, cl, k, s, A) {
  const C = letters(text), a = AIDX[A], xs = XV(delta), p = k.length; const vm = new Int32Array(26).fill(-1); let nn = 0; const lst = [], ai = [], aj = [];
  for (let e = 0; e < NK; e++) {
    const sr = cl.src[e]; if (sr < 0) continue; lst.push(e);
    const x = md(a[C[POS[e]]] - k[xs[e] % p]), y = md(a[C[sr]] - k[cl.zz[e] % p]); ai.push(x); aj.push(y);
    if (vm[x] < 0) vm[x] = nn++; if (vm[y] < 0) vm[y] = nn++;
  }
  if (!lst.length) return { cons: true, resolved: true, v: 0, n: 0 };
  const eqs = lst.map((e, q) => ({ c: [[vm[ai[q]], 1], [vm[aj[q]], -s]], r: a[PC[e]] }));
  const d = LIN.decide(nn, nn, eqs, s === 1, BUDGET3);
  return { cons: d.cons, resolved: d.resolved, v: lst.length - d.rank13, n: lst.length };
}
function o3Class(text, delta, cl, p, s, A) {
  const nk = Math.pow(26, p - 1); let any = false, any6 = false, best = -1, unres = 0, ncons = 0;
  for (let kc = 0; kc < nk; kc++) { const k = [0]; let q = kc; for (let r = 1; r < p; r++) { k.push(q % 26); q = (q / 26) | 0; }
    const r = o3Key(text, delta, cl, k, s, A); if (!r.cons) continue; ncons++; any = true; if (!r.resolved) unres++; if (r.v > best) best = r.v; if (r.v >= 6) any6 = true; }
  return { any, any6, best, unres, ncons, nk };
}
// indices de cellules : O1 : ((ci*12 + p-1)*2 + si)*2 + A ; O3 : ((ci*3 + p-1)*2 + si)*2 + A
const i1 = (ci, p, si, A) => ((ci * 12 + (p - 1)) * 2 + si) * 2 + A, i3 = (ci, p, si, A) => ((ci * 3 + (p - 1)) * 2 + si) * 2 + A;
module.exports = { o1Class, o3Class, o3Key, i1, i3, BUDGET, BUDGET3 };
if (require.main === module) {
  const mode = process.argv[2], DELTA = parseInt(process.argv[3], 10);
  const CT = L7.classTable(DELTA); const classOf = []; for (const r of CT.rows) for (let q = 0; q < r.n; q++) classOf.push({ L: r.L, cl: r.cs[q] });
  const TX = fs.readFileSync(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('\t')[1].trim());
  const NT = 21; const f = (ord, t) => path.join(RES, 'c4_d' + DELTA + '_' + ord + '_t' + t + '.json');
  if (mode === 'worker') {
    try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
    const ord = process.argv[4], t = +process.argv[5]; const t0 = Date.now();
    if (ord === 'O1') {
      const n1 = CT.total * 48; const c = new Int8Array(n1).fill(-1), v = new Int8Array(n1).fill(-1), u = new Int8Array(n1);
      for (let ci = 0; ci < CT.total; ci++) for (let p = 1; p <= 12; p++) for (let si = 0; si < 2; si++) for (let A = 0; A < 2; A++) {
        const r = o1Class(TX[t], DELTA, classOf[ci].cl, p, si ? -1 : 1, A); const q = i1(ci, p, si, A); if (r.cons) { c[q] = 1; v[q] = r.v; if (!r.resolved) u[q] = 1; } }
      fs.writeFileSync(f('O1', t), JSON.stringify({ t, secs: (Date.now() - t0) / 1000, c: Array.from(c), v: Array.from(v), u: Array.from(u) }));
    } else {
      const n3 = CT.total * 12; const a = new Int8Array(n3), b = new Int8Array(n3), v = new Int8Array(n3).fill(-1), u = new Int32Array(n3), nn = new Int32Array(n3);
      for (let ci = 0; ci < CT.total; ci++) for (let p = 1; p <= 3; p++) for (let si = 0; si < 2; si++) for (let A = 0; A < 2; A++) {
        const r = o3Class(TX[t], DELTA, classOf[ci].cl, p, si ? -1 : 1, A); const q = i3(ci, p, si, A); a[q] = r.any ? 1 : 0; b[q] = r.any6 ? 1 : 0; v[q] = r.best; u[q] = r.unres; nn[q] = r.ncons; }
      fs.writeFileSync(f('O3', t), JSON.stringify({ t, secs: (Date.now() - t0) / 1000, a: Array.from(a), b: Array.from(b), v: Array.from(v), u: Array.from(u), n: Array.from(nn) }));
    }
  } else if (mode === 'run') {
    const ord = process.argv[4]; const ta = process.argv[5] ? +process.argv[5] : 0, tb = process.argv[6] ? +process.argv[6] : NT - 1;
    const todo = []; for (let t = ta; t <= tb; t++) if (!fs.existsSync(f(ord, t))) todo.push(t);
    const prog = () => { let d = 0; for (let t = 0; t < NT; t++) if (fs.existsSync(f(ord, t))) d++; fs.writeFileSync(path.join(__dirname, 'avancement_c4_27.txt'), 'delta ' + DELTA + ' ' + ord + ' : ' + d + '/' + NT + ' textes ' + new Date().toLocaleTimeString('fr-FR') + '\n'); };
    prog(); let running = 0, idx = 0;
    const next = () => { if (idx >= todo.length) { if (running === 0) { prog(); console.log('fini'); } return; } const t = todo[idx++]; running++;
      const ch = cp.fork(__filename, ['worker', String(DELTA), ord, String(t)]); ch.on('exit', () => { running--; prog(); next(); }); };
    for (let i = 0; i < 3; i++) next(); if (!todo.length) console.log('rien a faire');
  } else if (mode === 'merge') {
    const D1 = [], D3 = []; for (let t = 0; t < NT; t++) { D1.push(JSON.parse(fs.readFileSync(f('O1', t), 'utf8'))); D3.push(JSON.parse(fs.readFileSync(f('O3', t), 'utf8'))); }
    let out = 'c4 resume delta ' + DELTA + ' (base : jeu de 24 lettres ; testable = au plus 1 melange sur 20 coherent dans la cellule)\n'; let k4tsv = 'ordre\tp\tL\tg0\tg_classe\tsigne\ttableau\tv\tnon_resolu\tmelanges_coherents\n';
    const SG = ['+', '-'], TB = ['std', 'KRYPTOS'];
    function summarize(name, ncell, cons, vOf, pOf, pmax, cellDesc, resolvedOf) {
      out += '\n== ' + name + '\n p\tcellules\ttestables\tmortes\tK4_coh\tK4_coh_test\tK4_v>=6\tK4_v>=6_test\tK4_alerte\trang_K4\tmel_min-moy-max\n'; const alerts = [];
      for (let p = 1; p <= pmax; p++) {
        let n = 0, tst = 0, dead = 0, kc = 0, kct = 0, k6 = 0, k6t = 0, al = 0; const cnt = new Array(NT).fill(0);
        for (let c = 0; c < ncell; c++) { if (pOf(c) !== p) continue; n++; let ns = 0; for (let t = 1; t < NT; t++) if (cons(t, c)) { ns++; cnt[t]++; }
          const k = cons(0, c); if (k) cnt[0]++; const tt = ns <= 1; if (tt) { tst++; if (!k) dead++; }
          if (k) { kc++; if (tt) kct++; const v = vOf(0, c); if (v >= 6) { k6++; if (tt) k6t++; } if (v >= 8 && ns === 0) { al++; alerts.push(cellDesc(c)); }
            if (tt || v >= 4) k4tsv += [name, ...cellDesc(c).split('|'), v, resolvedOf(0, c) ? 1 : 0, ns].join('\t') + '\n'; } }
        const sh = cnt.slice(1); const rank = 1 + sh.filter((v) => v > cnt[0]).length;
        out += ' ' + [p, n, tst, dead, kc, kct, k6, k6t, al, rank + '/21', Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...sh)].join('\t') + '\n';
      }
      out += ' alertes (K4 v>=8, 0 melange) : ' + (alerts.length ? alerts.slice(0, 20).join(' ; ') : 'aucune') + '\n';
    }
    const gdesc = (ci) => { const k = classOf[ci]; return k.L + '|' + k.cl.g0 + '|' + k.cl.gs[0] + '-' + k.cl.gs[k.cl.gs.length - 1] + '(' + k.cl.gs.length + ')'; };
    const pO1 = (c) => (((c >> 2) % 12) + 1);
    const d1 = (c) => { const A = c & 1, si = (c >> 1) & 1, rest = c >> 2, p = (rest % 12) + 1, ci = (rest / 12) | 0; return p + '|' + gdesc(ci) + '|' + SG[si] + '|' + TB[A]; };
    summarize('O1', CT.total * 48, (t, c) => D1[t].c[c] === 1, (t, c) => D1[t].v[c], pO1, 12, d1, (t, c) => D1[t].u[c] === 1);
    const pO3 = (c) => (((c >> 2) % 3) + 1);
    const d3 = (c) => { const A = c & 1, si = (c >> 1) & 1, rest = c >> 2, p = (rest % 3) + 1, ci = (rest / 3) | 0; return p + '|' + gdesc(ci) + '|' + SG[si] + '|' + TB[A]; };
    summarize('O3 (toutes cles)', CT.total * 12, (t, c) => D3[t].a[c] === 1, (t, c) => D3[t].v[c], pO3, 3, d3, (t, c) => D3[t].u[c] > 0);
    summarize('O3 (systemes v>=6 seulement)', CT.total * 12, (t, c) => D3[t].b[c] === 1, (t, c) => D3[t].b[c] ? D3[t].v[c] : -1, pO3, 3, d3, (t, c) => D3[t].u[c] > 0);
    let unr = 0; for (let t = 0; t < NT; t++) for (const v of D1[t].u) unr += v;
    out += '\ncellules O1 coherentes mais non resolues (injectivite non decidee, budget 13^d13 > ' + BUDGET + '), total sur 21 textes : ' + unr + '\n';
    // texte, verifications, coherents
    const CNM = ['K4'].concat(Array.from({ length: 20 }, (_, i) => 'M' + String(i + 1).padStart(2, '0')));
    let tsv = 'texte\tordre\tverifications\tcoherents\n'; const vmaxO1 = [], vmaxO3 = [];
    for (let t = 0; t < NT; t++) { const h = new Array(30).fill(0); for (let c = 0; c < D1[t].c.length; c++) if (D1[t].c[c] === 1) h[D1[t].v[c]]++; for (let v = 0; v < 30; v++) if (h[v]) tsv += CNM[t] + '\tO1\t' + v + '\t' + h[v] + '\n';
      let m1 = -1; for (let v = 0; v < 30; v++) if (h[v]) m1 = v; vmaxO1.push(m1);
      const h3 = new Array(30).fill(0); for (let c = 0; c < D3[t].a.length; c++) if (D3[t].a[c] === 1) h3[Math.max(0, D3[t].v[c])]++; for (let v = 0; v < 30; v++) if (h3[v]) tsv += CNM[t] + '\tO3(v max sur les cles)\t' + v + '\t' + h3[v] + '\n';
      let m3 = -1; for (let v = 0; v < 30; v++) if (h3[v]) m3 = v; vmaxO3.push(m3); }
    out += '\nv maximal O1 : K4 ' + vmaxO1[0] + ' ; melanges ' + vmaxO1.slice(1).join(' ') + '\nv maximal O3 (meilleur v sur les cles) : K4 ' + vmaxO3[0] + ' ; melanges ' + vmaxO3.slice(1).join(' ') + '\n';
    fs.writeFileSync(path.join(RES, 'c4_d' + DELTA + '_resume.txt'), out); fs.writeFileSync(path.join(RES, 'c4_d' + DELTA + '_cellules_K4.tsv'), k4tsv); fs.writeFileSync(path.join(RES, 'c4_d' + DELTA + '_tsv.tsv'), tsv); console.log(out);
  }
}
