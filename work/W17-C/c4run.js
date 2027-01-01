'use strict';
// c4run.js (W17-C) : lot C4 (ordres O1 = (V,AC,M) [et O2 = (AC,V,M) par test necessaire], O3 = (AC,M,V)), jeu de base, K4 + 20 melanges.
// Usage : node c4run.js run     (3 fils, priorite basse, un fichier res/c4_text_<t>.json par texte : reprise = relancer)
//         node c4run.js worker t   (interne)      node c4run.js merge   (resume -> res/c4_resume.txt, res/c4_cellules_K4.tsv)
// Cellules : O1 (p 1-12, L 1-96, s=+-1, tableau 2) = 4 608 par texte ; O3 (p 1-3, L, s, tableau ; cles enumerees) = 1 152 par texte.
// Entrees : textes_nul.txt (K4 = texte 0), jeu de base. Sorties : voir ci-dessus ; avancement_c4.txt "<fait> <total> c4 textes".
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib14.js'), C4 = require('./c4cells.js');
const RES = path.join(__dirname, 'res'); const texts = X.loadTexts(); const NT = texts.length; const S = X.SETS[0];
const f = (t) => path.join(RES, 'c4_text_' + t + '.json');
const mode = process.argv[2];
const i1 = (p, L, si, A) => (((p - 1) * 96 + (L - 1)) * 2 + si) * 2 + A, i3 = i1;
if (mode === 'worker') {
  try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
  const t = +process.argv[3]; const o1c = new Int8Array(4608).fill(-1), o1v = new Int8Array(4608).fill(-1), o1u = new Int8Array(4608);
  for (let p = 1; p <= 12; p++) for (let L = 1; L <= 96; L++) for (let si = 0; si < 2; si++) for (let A = 0; A < 2; A++) {
    const r = C4.o1Cell(texts[t], S, p, L, si ? -1 : 1, A); const c = i1(p, L, si, A); if (r.cons) { o1c[c] = 1; o1v[c] = r.v; if (!r.resolved) o1u[c] = 1; } }
  const o3a = new Int8Array(1152), o3b = new Int8Array(1152), o3v = new Int8Array(1152).fill(-1), o3u = new Int32Array(1152), o3n = new Int32Array(1152);
  for (let p = 1; p <= 3; p++) for (let L = 1; L <= 96; L++) for (let si = 0; si < 2; si++) for (let A = 0; A < 2; A++) {
    const r = C4.o3Cell(texts[t], S, p, L, si ? -1 : 1, A); const c = i3(p, L, si, A) - (i3(1, 1, 0, 0)); o3a[c] = r.any ? 1 : 0; o3b[c] = r.any6 ? 1 : 0; o3v[c] = r.best; o3u[c] = r.unres; o3n[c] = r.ncons; }
  fs.writeFileSync(f(t), JSON.stringify({ t, o1c: Array.from(o1c), o1v: Array.from(o1v), o1u: Array.from(o1u), o3a: Array.from(o3a), o3b: Array.from(o3b), o3v: Array.from(o3v), o3u: Array.from(o3u), o3n: Array.from(o3n) }));
} else if (mode === 'run') {
  const todo = []; for (let t = 0; t < NT; t++) if (!fs.existsSync(f(t))) todo.push(t);
  const prog = () => { let d = 0; for (let t = 0; t < NT; t++) if (fs.existsSync(f(t))) d++; fs.writeFileSync(path.join(__dirname, 'avancement_c4.txt'), d + ' ' + NT + ' c4 textes\n'); };
  prog(); let running = 0, idx = 0;
  const next = () => { if (idx >= todo.length) { if (running === 0) { prog(); console.log('fini'); } return; } const t = todo[idx++]; running++;
    const ch = cp.fork(__filename, ['worker', String(t)]); ch.on('exit', () => { running--; prog(); next(); }); };
  for (let i = 0; i < 3; i++) next();
} else if (mode === 'merge') {
  const D = []; for (let t = 0; t < NT; t++) D.push(JSON.parse(fs.readFileSync(f(t), 'utf8')));
  let out = 'c4 resume ' + new Date().toString() + '\n(base : jeu de 24 lettres ; testable = au plus 1 melange sur 20 coherent dans la cellule)\n'; let k4tsv = 'ordre\tp\tL\tsigne\ttableau\tv\tnon_resolu\tmelanges_coherents\n';
  const SG = ['+', '-'], TB = ['std', 'KRYPTOS'];
  function summarize(name, ncell, cons, vOf, pOf, pmax, flagAlert, cellDesc, resolvedOf) {
    out += '\n== ' + name + '\n p\tcellules\ttestables\tmortes\tK4_coh\tK4_coh_test\tK4_v>=6\tK4_v>=6_test\tK4_alerte\trang_K4\tmel_min-moy-max\n';
    const alerts = [];
    for (let p = 1; p <= pmax; p++) {
      let n = 0, tst = 0, dead = 0, kc = 0, kct = 0, k6 = 0, k6t = 0, al = 0; const cnt = new Array(NT).fill(0);
      for (let c = 0; c < ncell; c++) { if (pOf(c) !== p) continue; n++; let ns = 0; for (let t = 1; t < NT; t++) if (cons(t, c)) { ns++; cnt[t]++; }
        const k = cons(0, c); if (k) cnt[0]++; const tt = ns <= 1; if (tt) { tst++; if (!k) dead++; }
        if (k) { kc++; if (tt) kct++; const v = vOf(0, c); if (v >= 6) { k6++; if (tt) k6t++; } if (v >= 8 && ns === 0) { al++; alerts.push(cellDesc(c)); }
          if (tt && k4tsv.length < 200000) k4tsv += [name, ...cellDesc(c).split('|'), v, resolvedOf(0, c) ? 1 : 0, ns].join('\t') + '\n'; } }
      const sh = cnt.slice(1); const rank = 1 + sh.filter((v) => v > cnt[0]).length;
      out += ' ' + [p, n, tst, dead, kc, kct, k6, k6t, al, rank + '/21', Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...sh)].join('\t') + '\n';
    }
    out += ' alertes (K4 v>=8, 0 melange) : ' + (alerts.length ? alerts.slice(0, 20).join(' ; ') : 'aucune') + '\n';
  }
  const pO1 = (c) => ((c >> 2) / 96 | 0) + 1;
  const d1 = (c) => { const A = c & 1, si = (c >> 1) & 1, rest = c >> 2, L = (rest % 96) + 1, p = ((rest / 96) | 0) + 1; return p + '|' + L + '|' + SG[si] + '|' + TB[A]; };
  summarize('O1', 4608, (t, c) => D[t].o1c[c] === 1, (t, c) => D[t].o1v[c], pO1, 12, true, d1, (t, c) => D[t].o1u[c] === 1);
  summarize('O3 (toutes cles)', 1152, (t, c) => D[t].o3a[c] === 1, (t, c) => D[t].o3v[c], pO1, 3, true, d1, (t, c) => D[t].o3u[c] > 0);
  // O3 restreint aux systemes a v >= 6
  summarize('O3 (systemes v>=6 seulement)', 1152, (t, c) => D[t].o3b[c] === 1, (t, c) => D[t].o3b[c] ? D[t].o3v[c] : -1, pO1, 3, true, d1, (t, c) => D[t].o3u[c] > 0);
  let unr = 0; for (let t = 0; t < NT; t++) { for (const v of D[t].o1u) unr += v; }
  out += '\ncellules O1 coherentes mais non resolues (injectivite non decidee, budget 13^d13 > ' + C4.BUDGET + '), total sur 21 textes : ' + unr + '\n';
  fs.writeFileSync(path.join(RES, 'c4_resume.txt'), out); fs.writeFileSync(path.join(RES, 'c4_cellules_K4.tsv'), k4tsv); console.log(out);
}
