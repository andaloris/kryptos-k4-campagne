'use strict';
// c5run.js (W17-C) : LOT C5 : masque libre + DEUX fenetres du texte de la sculpture (K1, K2, K3 seuls, clairs et chiffres, directs et |rev).
// D_i = A(C_i) + s1 A(t1_i) + s2 A(t2_i) pour toutes les positions ; t1 != t2 fenetres distinctes de 97 lettres (ids pt:K1 pt:K2eng pt:K2cor pt:K3
//   ct:K1 ct:K2 ct:K3, avec |rev ; 2 070 fenetres distinctes, 2 141 415 paires non ordonnees), 4 signes, 2 tableaux, jeu de base.
// Test : lettre claire connue -> D fonction injective ; v = 24 - lettres claires distinctes. K4 contre 20 melanges.
// Usage : node c5run.js run | worker k | merge      Sorties : res/c5_slice_<k>.json, res/c5_resume.txt, res/essais_c5.txt, avancement_c5.txt
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib14.js'), K = require('./c23lib.js');
const RES = path.join(__dirname, 'res'); const texts = X.loadTexts(); const NT = texts.length; const S = X.SETS[0];
const OKID = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/;
const seen = new Set(), wins = [];
for (const l of fs.readFileSync(path.join(X.ROOT, 'work/W6-R/textes.txt'), 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length < 2 || !OKID.test(f[0])) continue; for (let i = 0; i + 97 <= f[1].length; i++) { const w = f[1].slice(i, i + 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } }
const NW = wins.length, NSL = 12; const sf = (k) => path.join(RES, 'c5_slice_' + k + '.json');
const pc = Int32Array.from(S.pc), pos = Int32Array.from(S.pos); const mode = process.argv[2];
const stM = new Int32Array(26), vM = new Int32Array(26), stI = new Int32Array(26); let ep = 0;
function slice(k) {
  const CB = [0, 1].map((A) => texts.map((s) => { const Ci = X.idxText(s, A), a = new Int32Array(24); for (let e = 0; e < 24; e++) a[e] = Ci[pos[e]]; return a; }));
  const TW = [0, 1].map((A) => wins.map((w) => { const ti = X.idxText(w, A), a = new Int32Array(24); for (let e = 0; e < 24; e++) a[e] = ti[pos[e]]; return a; }));
  const G = { k, cells: 0, tst: 0, dead: 0, k4c: 0, k4ct: 0, hist: new Array(26).fill(0), histSh: new Array(26).fill(0), cnt: new Array(NT).fill(0), cntT: new Array(NT).fill(0), cntL: new Array(NT).fill(0), al: [], lst: [] };
  const v = new Int32Array(NT), comb = new Int32Array(24);
  for (let a = k; a < NW; a += NSL) for (let b = a + 1; b < NW; b++) for (let A = 0; A < 2; A++) {
    const ta = TW[A][a], tb = TW[A][b];
    for (let s1 = 0; s1 < 2; s1++) for (let s2 = 0; s2 < 2; s2++) {
      for (let e = 0; e < 24; e++) { let d = (s1 ? 26 - ta[e] : ta[e]) + (s2 ? 26 - tb[e] : tb[e]); comb[e] = d % 26; }
      let ns = 0;
      for (let t = 0; t < NT; t++) { const cb = CB[A][t]; ep++; let distinct = 0, ok = true;
        for (let e = 0; e < 24; e++) { let d = cb[e] + comb[e]; if (d >= 26) d -= 26; const p = pc[e];
          if (stM[p] === ep) { if (vM[p] !== d) { ok = false; break; } } else { if (stI[d] === ep) { ok = false; break; } stM[p] = ep; vM[p] = d; stI[d] = ep; distinct++; } }
        v[t] = ok ? 24 - distinct : -1; if (t > 0 && ok) ns++; }
      const test = ns <= 1; G.cells++; for (let t = 0; t < NT; t++) if (v[t] >= 0) { G.cnt[t]++; if (test) G.cntT[t]++; if (t > 0 && ns - 1 <= 1) G.cntL[t]++; if (t === 0 && test) G.cntL[0]++; if (t > 0) G.histSh[Math.min(v[t], 25)]++; }
      if (test) { G.tst++; if (v[0] < 0) G.dead++; } if (v[0] >= 0) { G.k4c++; if (test) { G.k4ct++; G.hist[Math.min(v[0], 25)]++; if (G.lst.length < 300) G.lst.push([a, b, A, s1 ? -1 : 1, s2 ? -1 : 1, v[0], ns].join('\t')); if (v[0] >= 8 && ns === 0 && G.al.length < 200) G.al.push([a, b, A, s1 ? -1 : 1, s2 ? -1 : 1, v[0]].join('\t')); } }
    }
  }
  return G;
}
if (mode === 'worker') { try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ } const k = +process.argv[3]; fs.writeFileSync(sf(k), JSON.stringify(slice(k))); }
else if (mode === 'run') {
  const todo = []; for (let k = 0; k < NSL; k++) if (!fs.existsSync(sf(k))) todo.push(k);
  const prog = () => { let d = 0; for (let k = 0; k < NSL; k++) if (fs.existsSync(sf(k))) d++; fs.writeFileSync(path.join(__dirname, 'avancement_c5.txt'), d + ' ' + NSL + ' c5 tranches\n'); };
  prog(); let running = 0, idx = 0; const next = () => { if (idx >= todo.length) { if (running === 0) { prog(); console.log('fini'); } return; } const k = todo[idx++]; running++; const ch = cp.fork(__filename, ['worker', String(k)]); ch.on('exit', () => { running--; prog(); next(); }); };
  for (let i = 0; i < 3; i++) next();
} else if (mode === 'merge') {
  const Gs = []; for (let k = 0; k < NSL; k++) Gs.push(JSON.parse(fs.readFileSync(sf(k), 'utf8'))); const T = (f) => Gs.reduce((s, g) => s + f(g), 0);
  const cnt = new Array(NT).fill(0), cntT = new Array(NT).fill(0), cntL = new Array(NT).fill(0); for (const g of Gs) for (let t = 0; t < NT; t++) { cnt[t] += g.cnt[t]; cntT[t] += g.cntT[t]; cntL[t] += g.cntL[t]; }
  const hist = new Array(26).fill(0), hs = new Array(26).fill(0); for (const g of Gs) for (let i = 0; i < 26; i++) { hist[i] += g.hist[i]; hs[i] += g.histSh[i]; }
  const sh = cnt.slice(1), shT = cntT.slice(1); const al = [].concat(...Gs.map((g) => g.al)), lst = [].concat(...Gs.map((g) => g.lst));
  let out = 'c5 resume ' + new Date().toString() + '\nfenetres ' + NW + ', paires ' + (NW * (NW - 1) / 2) + ', cellules ' + T((g) => g.cells) + ' ; testables ' + T((g) => g.tst) + ' ; mortes ' + T((g) => g.dead) + ' ; K4 coherent ' + T((g) => g.k4c) + ' (testables ' + T((g) => g.k4ct) + ')\n';
  out += 'cellules coherentes : K4 ' + cnt[0] + ', melanges min-moy-max ' + Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...sh) + ' ; rang K4 ' + (1 + sh.filter((v) => v > cnt[0]).length) + '/21 ; dans les cellules testables K4 ' + cntT[0] + ', melanges ' + Math.min(...shT) + '-' + (shT.reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...shT) + ' ; rang equitable leave-one-out ' + (1 + cntL.slice(1).filter((v) => v > cntL[0]).length) + '/21 (K4 ' + cntL[0] + ', melanges ' + Math.min(...cntL.slice(1)) + '-' + (cntL.slice(1).reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...cntL.slice(1)) + ')\n';
  out += 'histogramme v (K4 coherent testable) ' + hist.map((h, v) => (h ? v + ':' + h : '')).filter((x) => x).join(' ') + ' ; (melanges coherents, somme) ' + hs.map((h, v) => (h ? v + ':' + h : '')).filter((x) => x).join(' ') + '\n';
  out += 'ALERTES (K4 coherent testable, v>=8, aucun melange) : ' + al.length + (al.length ? ' : ' + al.slice(0, 20).join(' | ') : '') + '\n';
  fs.writeFileSync(path.join(RES, 'c5_resume.txt'), out); fs.writeFileSync(path.join(RES, 'c5_k4_cellules.tsv'), 'a\tb\ttableau\ts1\ts2\tv\tmelanges\n' + lst.join('\n') + '\n'); fs.writeFileSync(path.join(RES, 'essais_c5.txt'), 'essais ' + (T((g) => g.cells) * NT) + ' (cellules x 21 textes), jeu de base\n'); console.log(out);
}
