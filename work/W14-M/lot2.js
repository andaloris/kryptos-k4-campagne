'use strict';
// lot2.js (W14-M) : LOT 2 : texte de la sculpture en cle courante (17 430 fenetres, p 1..7, 2 tableaux, 2 signes, 4 types a-d).
// Trois modes :
//   node lot2.js bench            : mesure le temps sur 300 fenetres et les 20 melanges SEULS (pas de K4) -> res/bench_lot2.txt
//   node lot2.js run [minutes]    : lance les tranches non faites (3 fils, priorite basse), s'arrete avant de lancer une
//                                   tranche quand les minutes (defaut 25) sont ecoulees ; reprise = relancer la meme commande.
//   node lot2.js worker k         : (interne) calcule la tranche k -> res/lot2_slice_<k>.json
// Entrees : melanges.txt (ligne 1 = K4), textes.txt (fenetres), jeux.json (jeu de base). Statistique : voir plan.md.
// Sorties : res/lot2_slice_<k>.json ; avancement_lot2.txt ("<tranches faites> <total> lot2 tranches").
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib14.js'), C2 = require('./cells2.js');
const RES = path.join(__dirname, 'res'); const NSL = 20; const NG = 28, NT = 21;
const wins = X.loadWindows(), nW = wins.length;
const sliceRange = (k) => [Math.floor(k * nW / NSL), Math.floor((k + 1) * nW / NSL)];
const sliceFile = (k) => path.join(RES, 'lot2_slice_' + k + '.json');
const mode = process.argv[2];
function newAgg() { const g = []; for (let i = 0; i < NG; i++) g.push({ cells: 0, test: 0, dead: 0, k4c: 0, k4ct: 0, k4c6: 0, al: 0, cnt: new Array(NT).fill(0), cntT: new Array(NT).fill(0), hist: Array.from({ length: 9 }, () => [0, 0]) }); return g; }

if (mode === 'bench') {
  const texts = X.loadTexts(); const td = C2.prep(texts.slice(1)); const res = new Int8Array(4 * 7 * 4 * 20);
  const t0 = Date.now(); const nb = 300;
  for (let w = 0; w < nb; w++) C2.windowCells(wins[Math.floor(w * nW / nb)], td, res);
  const dt = (Date.now() - t0) / 1000;
  const est = dt / nb * nW * 21 / 20;
  const s = 'bench lot 2 : ' + nb + ' fenetres x 20 melanges en ' + dt.toFixed(2) + ' s ; extrapolation 17430 fenetres x 21 textes : ' + est.toFixed(0) + ' s sur un fil, ' + (est / 3).toFixed(0) + ' s sur 3 fils (K4 non touche)\n';
  fs.writeFileSync(path.join(RES, 'bench_lot2.txt'), s); console.log(s);
} else if (mode === 'worker') {
  try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
  const k = +process.argv[3]; const [a, b] = sliceRange(k); const texts = X.loadTexts(); const td = C2.prep(texts);
  const G = newAgg(); const al = [], k4l = []; const res = new Int8Array(4 * 7 * 4 * NT);
  for (let w = a; w < b; w++) {
    C2.windowCells(wins[w], td, res);
    for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= 7; p++) {
      const g = G[kind * 7 + p - 1];
      for (let q = 0; q < 4; q++) { // q = A*2 + si
        const base = (((kind * 7 + (p - 1)) * 4) + q) * NT; let ns = 0;
        for (let t = 1; t < NT; t++) if (res[base + t] >= 0) ns++;
        const tst = ns <= 1; g.cells++; const r0 = res[base];
        if (tst) { g.test++; if (r0 < 0) g.dead++; }
        for (let t = 0; t < NT; t++) { const r = res[base + t]; if (r >= 0) { g.cnt[t]++; if (tst) g.cntT[t]++; g.hist[Math.min(r, 8)][t === 0 ? 0 : 1]++; } }
        if (r0 >= 0) { g.k4c++; if (tst) g.k4ct++; if (r0 >= 6) g.k4c6++;
          if (ns === 0 && r0 >= 6) { g.al++; al.push({ w, kind, p, A: q >> 1, si: q & 1, checks: r0 }); }
          if (r0 >= 3 && k4l.length < 3000) k4l.push([w, kind, p, q >> 1, q & 1, r0, ns].join('\t')); }
      }
    }
  }
  fs.writeFileSync(sliceFile(k), JSON.stringify({ k, a, b, G, al, k4l }));
} else if (mode === 'run') {
  const maxMin = +(process.argv[3] || 25); const t0 = Date.now();
  const todo = []; for (let k = 0; k < NSL; k++) if (!fs.existsSync(sliceFile(k))) todo.push(k);
  const prog = () => { let d = 0; for (let k = 0; k < NSL; k++) if (fs.existsSync(sliceFile(k))) d++; fs.writeFileSync(path.join(__dirname, 'avancement_lot2.txt'), d + ' ' + NSL + ' lot2 tranches\n'); };
  prog(); let running = 0, idx = 0;
  const next = () => {
    if (idx >= todo.length || (Date.now() - t0) / 60000 > maxMin) { if (running === 0) { prog(); console.log('fini ou temps ecoule ; tranches restantes : ' + todo.filter((k) => !fs.existsSync(sliceFile(k))).length); } return; }
    const k = todo[idx++]; running++;
    const ch = cp.fork(__filename, ['worker', String(k)]); ch.on('exit', () => { running--; prog(); next(); });
  };
  for (let i = 0; i < 3; i++) next();
}
