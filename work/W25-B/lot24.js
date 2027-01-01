'use strict';
// lot24.js (W24-B, derive de lot21.js par patch_lot.js : PMAX parametrable, flux progressifs pg / pgp)
// lot21.js (W21-B) : passe complete "masque libre + cle periodique p 1..7 + flux" (flux = Gromark 221 082 OU fenetres de la sculpture 17 430) sur un jeu de cribs
//   (0 = base, 25 = delta -1, 26 = delta +1) et 21 textes (texte 0 = K4 ou un temoin ; 1..20 = melanges). 4 types x 7 periodes x 2 tableaux x 2 signes par flux.
// Usage  : node lot21.js run  <tag> <src gr|rk> <jeu 0|25|26> <fichier textes> [minutes=15] [slices=N]   lance les tranches manquantes (3 fils, priorite basse)
//          node lot21.js merge <tag> <src> <jeu> <fichier textes>                                         fusionne -> res/<tag>_resume.txt, _types.tsv, _textes.tsv, _k4cells.tsv
//          node lot21.js worker <tag> <src> <jeu> <fichier textes> <k> <nslices>                          (interne)
//          node lot21.js bench <src> <jeu> <fichier textes>                                              duree sur 300 flux et les melanges seuls (sans K4)
// Entrees : lib21.js, cells21.js, texte(s) : fichier 'id TAB texte' (K4 d'abord) ou une colonne (melanges.txt de W6-F) ; fenetres work/W6-R/textes.txt.
// Sorties : res/<tag>/slice_<k>.json ; res/<tag>_resume.txt ; res/<tag>_types.tsv (par type, p) ; res/<tag>_textes.tsv (texte, verifications, nombre de cellules coherentes) ;
//           res/<tag>_k4cells.tsv (cellules coherentes du texte 0) ; avancement_<tag>.txt.
// Statistique (plan.md) : cellule TESTABLE = au plus 1 des 20 melanges y est coherent ; MORTE = testable et texte 0 incoherent ; ALERTE = texte 0 coherent a >= 6 verifications, aucun melange.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const X = require('./lib21.js'), C = require('./cells24.js');
const NT = 21, HB = 14; const PMAX = (() => { const a = process.argv.find((x) => x.startsWith('pmax=')); return a ? +a.slice(5) : 12; })(); const NG = 4 * PMAX; // HB : histogramme des verifications 0..12, 13 = >=13
const mode = process.argv[2];
function pgFlux(q, d) { const v = new Int32Array(97); for (let i = 0; i < 97; i++) v[i] = (d * Math.floor(i / q)) % 26; return [v, v]; }
function streams(src) {
  if (src === 'pg') { const ids = []; for (let q = 1; q <= 26; q++) for (let d = 1; d <= 25; d++) ids.push('q' + q + 'd' + d); return { n: 650, ids, get: (i) => pgFlux(Math.floor(i / 25) + 1, (i % 25) + 1) }; }
  if (src === 'pgp') { const ids = []; for (let d = 1; d <= 25; d++) ids.push('qpd' + d); return { n: 25, ids, perP: true, get: (i, p) => pgFlux(p, i + 1) }; }
  if (src === 'gr') { const g = X.loadGromark(); return { n: g.n, ids: g.ids, get: (i) => { const v = Int32Array.from(g.rows[i]); return [v, v]; } }; }
  const w = X.loadWindows(); return { n: w.length, ids: w.map((_, i) => 'W' + i), get: (i) => [X.idxText(w[i], 0), X.idxText(w[i], 1)] };
}
function newAgg() { const g = []; for (let i = 0; i < NG; i++) g.push({ cells: 0, test: 0, dead: 0, k4c: 0, k4ct: 0, k4c6: 0, al: 0, cnt: new Array(NT).fill(0), cntT: new Array(NT).fill(0), hist: Array.from({ length: NT }, () => new Array(HB).fill(0)) }); return g; }
if (mode === 'bench') {
  const [src, js, tf] = process.argv.slice(3); const ctx = C.mkCtx(+js, PMAX), T = X.loadTextsFile(tf), S = streams(src), td = C.prep(ctx, T.txt.slice(1)); const res = new Int8Array(4 * PMAX * 4 * 20);
  const t0 = Date.now(), nb = 300; for (let w = 0; w < nb; w++) C.streamCells(ctx, td, S.get(Math.floor(w * S.n / nb), 1), res, 1, PMAX);
  const dt = (Date.now() - t0) / 1000; console.log('bench ' + src + ' jeu ' + js + ' : ' + nb + ' flux x 20 melanges en ' + dt.toFixed(2) + ' s ; extrapolation ' + S.n + ' flux x 21 textes : ' + (dt / nb * S.n * 21 / 20).toFixed(0) + ' s sur un fil');
} else if (mode === 'worker') {
  try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
  const [tag, src, js, tf, ks, nss] = process.argv.slice(3); const k = +ks, nsl = +nss; const ctx = C.mkCtx(+js, PMAX), T = X.loadTextsFile(tf), S = streams(src), td = C.prep(ctx, T.txt);
  const a = Math.floor(k * S.n / nsl), b = Math.floor((k + 1) * S.n / nsl); const G = newAgg(); const k4l = []; const reads = []; const res = new Int8Array(4 * PMAX * 4 * NT);
  const bestRead = new Array(NT).fill(-99), bestN = new Array(NT).fill(0), nRead = new Array(NT).fill(0), capR = new Array(NT).fill(0); const ALRT = [];
  for (let w = a; w < b; w++) {
    let tv = null; const tvs = []; if (S.perP) { for (let p = 1; p <= PMAX; p++) { tvs[p] = S.get(w, p); C.streamCells(ctx, td, tvs[p], res, p, p); } } else { tv = S.get(w); C.streamCells(ctx, td, tv, res, 1, PMAX); }
    for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= PMAX; p++) {
      if (S.perP) tv = tvs[p];
      const g = G[kind * PMAX + p - 1];
      for (let q = 0; q < 4; q++) { // q = A*2 + si
        const base = (((kind * PMAX + (p - 1)) * 4) + q) * NT; let ns = 0;
        for (let t = 1; t < NT; t++) if (res[base + t] >= 0) ns++;
        const tst = ns <= 1; g.cells++; const r0 = res[base];
        if (tst) { g.test++; if (r0 < 0) g.dead++; }
        for (let t = 0; t < NT; t++) { const r = res[base + t]; if (r >= 0) { g.cnt[t]++; if (tst) g.cntT[t]++; g.hist[t][Math.min(r, HB - 1)]++;
            // lecture directe : texte t coherent et testable pour lui (au plus 1 AUTRE melange coherent) ; plafond par texte et par tranche
            const others = t === 0 ? ns : ns - 1; if (others <= 1 && capR[t] < 1500) { capR[t]++; const det = {}; const A = q >> 1, si = q & 1;
              if (C.oneCell(ctx, td[t], tv, kind, p, A, si, det) >= 0) { const rd = C.readCell(ctx, T.txt[t], tv[A], kind, p, A, si, det); const sc = C.scoreRead(rd);
                if (sc.n >= 30) { nRead[t]++; if (sc.mean > bestRead[t]) { bestRead[t] = sc.mean; bestN[t] = sc.n; if (t === 0) reads.push(S.ids[w] + '\t' + kind + '\t' + p + '\t' + A + '\t' + si + '\t' + r + '\t' + sc.n + '\t' + sc.mean.toFixed(2) + '\t' + rd); } } } } } }
        if (r0 >= 0) { g.k4c++; if (tst) g.k4ct++; if (r0 >= 6) g.k4c6++;
          if (ns === 0 && r0 >= 6) { g.al++; ALRT.push([S.ids[w], kind, p, q >> 1, q & 1, r0].join('\t')); }
          if (k4l.length < 400000) k4l.push([S.ids[w], kind, p, q >> 1, q & 1, r0, ns].join('\t')); }
      }
    }
  }
  fs.mkdirSync(path.join(__dirname, 'res', tag), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'res', tag, 'slice_' + k + '.json'), JSON.stringify({ k, a, b, G, k4l, reads, ALRT, bestRead, bestN, nRead, capR }));
} else if (mode === 'run') {
  const [tag, src, js, tf] = process.argv.slice(3); let maxMin = 15, nsl = src === 'gr' ? 24 : src === 'pg' ? 6 : src === 'pgp' ? 3 : 20;
  for (const x of process.argv.slice(7)) { if (x.startsWith('minutes=')) maxMin = +x.slice(8); if (x.startsWith('slices=')) nsl = +x.slice(7); }
  const sf = (k) => path.join(__dirname, 'res', tag, 'slice_' + k + '.json'); const t0 = Date.now();
  fs.mkdirSync(path.join(__dirname, 'res', tag), { recursive: true });
  const todo = []; for (let k = 0; k < nsl; k++) if (!fs.existsSync(sf(k))) todo.push(k);
  const prog = () => { let d = 0; for (let k = 0; k < nsl; k++) if (fs.existsSync(sf(k))) d++; fs.writeFileSync(path.join(__dirname, 'avancement_' + tag + '.txt'), d + ' ' + nsl + ' ' + tag + ' tranches\n'); };
  prog(); let running = 0, idx = 0;
  const next = () => {
    if (idx >= todo.length || (Date.now() - t0) / 60000 > maxMin) { if (running === 0) { prog(); console.log('fini ou temps ecoule ; tranches restantes : ' + todo.filter((k) => !fs.existsSync(sf(k))).length); } return; }
    const k = todo[idx++]; running++;
    const ch = cp.fork(__filename, ['worker', tag, src, js, tf, String(k), String(nsl), 'pmax=' + PMAX]); ch.on('exit', () => { running--; prog(); next(); });
  };
  for (let i = 0; i < 3; i++) next();
} else if (mode === 'merge') {
  const [tag, src, js, tf] = process.argv.slice(3); const dir = path.join(__dirname, 'res', tag), files = fs.readdirSync(dir).filter((f) => /^slice_\d+\.json$/.test(f));
  const T = X.loadTextsFile(tf), S = streams(src);
  const Tt = newAgg(); let k4l = [], reads = [], alr = []; const bestRead = new Array(NT).fill(-99), bestN = new Array(NT).fill(0), nRead = new Array(NT).fill(0); let capHit = 0;
  for (const f of files) { const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (let g = 0; g < NG; g++) { const s = j.G[g], t = Tt[g]; for (const x of ['cells', 'test', 'dead', 'k4c', 'k4ct', 'k4c6', 'al']) t[x] += s[x]; for (let i = 0; i < NT; i++) { t.cnt[i] += s.cnt[i]; t.cntT[i] += s.cntT[i]; for (let b = 0; b < HB; b++) t.hist[i][b] += s.hist[i][b]; } }
    k4l = k4l.concat(j.k4l); reads = reads.concat(j.reads); alr = alr.concat(j.ALRT);
    for (let t = 0; t < NT; t++) { nRead[t] += j.nRead[t]; if (j.bestRead[t] > bestRead[t]) { bestRead[t] = j.bestRead[t]; bestN[t] = j.bestN[t]; } if (j.capR[t] >= 1500) capHit++; } }
  const KN = ['a', 'b', 'c', 'd'], sum = (f) => Tt.reduce((s, g) => s + f(g), 0);
  const cnt = new Array(NT).fill(0), hist = Array.from({ length: NT }, () => new Array(HB).fill(0)); let cells = 0, test = 0, dead = 0, k4ct = 0, k4c6 = 0, al = 0;
  for (const g of Tt) { cells += g.cells; test += g.test; dead += g.dead; k4ct += g.k4ct; k4c6 += g.k4c6; al += g.al; for (let t = 0; t < NT; t++) { cnt[t] += g.cnt[t]; for (let b = 0; b < HB; b++) hist[t][b] += g.hist[t][b]; } }
  const sh = cnt.slice(1), rank = 1 + sh.filter((v) => v > cnt[0]).length; const shBestRead = Math.max(...bestRead.slice(1));
  let ty = 'type\tp\tcellules\ttestables\tmortes\tK4_coherentes\tK4_coh_testables\tK4_checks>=6\talertes\tmelanges_min\tmelanges_moy\tmelanges_max\n';
  for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= PMAX; p++) { const g = Tt[kind * PMAX + p - 1], m = g.cnt.slice(1); ty += [KN[kind], p, g.cells, g.test, g.dead, g.cnt[0], g.k4ct, g.k4c6, g.al, Math.min(...m), (m.reduce((a, b) => a + b, 0) / 20).toFixed(1), Math.max(...m)].join('\t') + '\n'; }
  fs.writeFileSync(path.join(__dirname, 'res', tag + '_types.tsv'), ty);
  let tx = 'texte\tcellules_coherentes\t' + Array.from({ length: HB }, (_, b) => 'v' + (b === HB - 1 ? '>=' + b : b)).join('\t') + '\tlectures>=30fen\tmeilleure_lecture\n';
  for (let t = 0; t < NT; t++) tx += [T.ids[t], cnt[t]].concat(hist[t]).concat([nRead[t], bestRead[t] > -90 ? bestRead[t].toFixed(2) + ' (' + bestN[t] + ')' : '-']).join('\t') + '\n';
  fs.writeFileSync(path.join(__dirname, 'res', tag + '_textes.tsv'), tx);
  fs.writeFileSync(path.join(__dirname, 'res', tag + '_k4cells.tsv'), 'flux\ttype\tp\ttableau\tsigne\tverifs\tmelanges_coherents\n' + k4l.join('\n') + '\n');
  const h = hist[0].map((v, b) => (v ? 'v' + b + ':' + v : '')).filter((x) => x).join(' '), hs = hist.slice(1).reduce((a, r) => a.map((v, b) => v + r[b]), new Array(HB).fill(0)).map((v, b) => (v ? 'v' + b + ':' + v : '')).filter((x) => x).join(' ');
  const out = 'resume ' + tag + ' (' + new Date().toString() + ')\nflux ' + S.n + ' (' + src + '), jeu ' + js + ', textes ' + tf + '\ncellules par texte ' + cells + ' ; testables ' + test + ' ; mortes ' + dead + ' ; K4 coherent ' + cnt[0] + ' (testables ' + k4ct + ', v>=6 : ' + k4c6 + ')\n'
    + 'cellules coherentes : K4 ' + cnt[0] + ', melanges min-moy-max ' + Math.min(...sh) + '-' + (sh.reduce((a, b) => a + b, 0) / 20).toFixed(1) + '-' + Math.max(...sh) + ' ; rang K4 ' + rank + '/21 (1 + nb de melanges strictement plus coherents)\n'
    + 'histogramme v, K4 : ' + h + '\nhistogramme v, melanges (somme) : ' + hs + '\nALERTES (K4 coherent v>=6, aucun melange) : ' + al + (al ? ' : ' + alr.slice(0, 10).join(' | ') : '') + '\n'
    + 'lecture directe (>=30 fenetres) : K4 ' + nRead[0] + ' lectures, meilleure ' + (bestRead[0] > -90 ? bestRead[0].toFixed(2) + ' (' + bestN[0] + ' fenetres)' : 'aucune') + ' ; meilleur melange ' + (shBestRead > -90 ? shBestRead.toFixed(2) : 'aucune') + ' ; tranches ou le plafond de lectures a ete atteint : ' + capHit + '\n';
  fs.writeFileSync(path.join(__dirname, 'res', tag + '_resume.txt'), out); console.log(out);
}
