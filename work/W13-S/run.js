// W13-S run.js : campagne principale. Pour chaque jeu de periodes non equivalent (m=3 : 2<=p1<p2<p3<=26 ; m=4 : p<=16),
// chaque jeu de lettres connues (27), chaque texte (K4 + 200 melanges) et chaque flux (4) : coherence mod 2 et mod 13 ;
// puis lecture directe (positions fixees, fenetres de 4, quadgrammes) des systemes coherents (jeux 0-24, force > 0).
// Les temoins doivent avoir ete passes AVANT (temoins.js). Lit : lib.js, ../W6-F/{jeux.json,melanges.txt}.
// Ecrit : partial_<part>.json, k4_coherents_<part>.txt, avancement_p<part>.txt.
// Lancer : node run.js <part> <nparts> [fichier_textes] [prefixe_sortie]   (ex. 3 fils : node run.js 0 3 ; node run.js 1 3 ; node run.js 2 3)
// Avec fichier_textes (ex. temoins_ct.txt) : verification du chemin de campagne sur les temoins (texte 0 joue le role de K4).
'use strict';
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const part = +(process.argv[2] || 0), nparts = +(process.argv[3] || 1);
const TF = process.argv[4] || path.join(__dirname, '..', 'W6-F', 'melanges.txt'), PFX = process.argv[5] || '';
const texts = L.readTexts(TF, 201);
const NT = texts.length, NS = L.J.sets.length;
const EDGES = [0, 1, 2, 3, 4, 6, 8, 12]; // classes de force : [0,1) [1,2) [2,3) [3,4) [4,6) [6,8) [8,12) [12,inf)
const binOf = f => { let b = 0; for (let k = 0; k < EDGES.length; k++) if (f >= EDGES[k]) b = k; return b; };
const cribsS = L.J.sets.map(s => L.cribs(s));
const B = []; // B[set][text][flux]
for (let s = 0; s < NS; s++) { B.push(texts.map(ct => [0, 1, 2, 3].map(f => L.rhs(ct, cribsS[s], f)))); }
const ALL = L.triplets().concat(L.quads()).map((ps, i) => ({ ps, i })).filter(o => !L.equivalent(o.ps));
const mine = ALL.filter((o, k) => k % nparts === part);
const cnt = []; for (let s = 0; s < NS; s++) { const a = []; for (let b = 0; b < EDGES.length; b++) a.push(new Int32Array(NT)); cnt.push(a); }
const nTest = new Int32Array(NS * 8); // nombre de jeux de periodes testables par jeu de lettres et classe
const best = texts.map(() => ({ hors: -99, all: -99 })); // meilleure lecture par texte
const k4lines = []; const k4reads = [];
let nScored = 0, nSystemsConsistent = 0, nTrials = 0, nZero = 0;
const t0 = Date.now(); let done = 0;
function prog() { fs.writeFileSync(path.join(__dirname, 'avancement_' + PFX + 'p' + part + '.txt'), done + ' ' + mine.length + ' W13-S campagne part ' + part + '\n'); }
prog();
for (const o of mine) {
  for (let s = 0; s < NS; s++) {
    const P = L.prepare(o.ps, cribsS[s]);
    if (P.force <= 0) { nZero++; continue; }
    const bin = binOf(P.force); nTest[s * 8 + bin]++;
    nTrials += NT * 4;
    let fi = null, win = null; // lecture directe paresseuse
    for (let t = 0; t < NT; t++) for (let f = 0; f < 4; f++) {
      const b = B[s][t][f];
      if (!L.consistent(P, b)) continue;
      cnt[s][bin][t]++; nSystemsConsistent++;
      if (t === 0 && P.force >= 4) k4lines.push('set ' + s + ' periodes ' + o.ps.join(',') + ' flux ' + L.FLUX[f][2] + ' force ' + P.force.toFixed(3));
      if (s > 24) continue;
      if (!fi) { fi = L.fixedInfo(P, x => x); win = L.windows(fi.map(z => z !== null)); }
      if (win.all.length < 30 || win.hors.length < 10) continue;
      // lecture
      const pl = new Array(97).fill('.');
      for (let x = 0; x < 97; x++) if (fi[x]) pl[x] = L.plainAt(texts[t], x, L.dval(fi[x], b), f);
      let sh = 0, sa = 0;
      for (const st of win.hors) sh += L.qscore(pl.slice(st, st + 4).join(''));
      for (const st of win.all) sa += L.qscore(pl.slice(st, st + 4).join(''));
      sh /= win.hors.length; sa /= win.all.length; nScored++;
      if (sh > best[t].hors) best[t].hors = sh, best[t].horsInfo = { set: s, ps: o.ps, flux: f, force: P.force, nAll: win.all.length, nHors: win.hors.length, moyAll: sa, txt: pl.join('') };
      if (sa > best[t].all) best[t].all = sa;
      if (t === 0) k4reads.push({ set: s, ps: o.ps, flux: f, force: +P.force.toFixed(3), nAll: win.all.length, nHors: win.hors.length, moyHors: +sh.toFixed(3), moyAll: +sa.toFixed(3), txt: pl.join('') });
    }
  }
  done++; if (done % 20 === 0) prog();
}
prog();
fs.writeFileSync(path.join(__dirname, PFX + 'partial_' + part + '.json'), JSON.stringify({ part, nparts, EDGES, cnt: cnt.map(a => a.map(x => Array.from(x))), nTest: Array.from(nTest), best, k4reads, nScored, nSystemsConsistent, nTrials, nZero, njeux: mine.length, secs: (Date.now() - t0) / 1000 }));
fs.writeFileSync(path.join(__dirname, PFX + 'k4_coherents_' + part + '.txt'), k4lines.join('\n') + (k4lines.length ? '\n' : ''));
console.log('part ' + part + ' fini : ' + mine.length + ' jeux, ' + nTrials + ' essais, ' + nSystemsConsistent + ' coherents, ' + nScored + ' lectures, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
