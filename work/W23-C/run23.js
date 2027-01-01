// W23-C run23.js : PASSE sur K4 et les melanges (work/W13-K/textes_nul.txt : K4 puis M01..M20) pour un lot et des jeux de lettres connues.
// Hypothese : voir plan.md (lots C1 autocle chiffre, C2 autocle clair, C3 deux pas, C4 fenetre sculpture, C5 Gromark, chacun + cles k1 k2 libres + pas progressif d*floor(i/q)).
// Usage : node run23.js <lot> <jeuDe> <jeuA> <texteDe> <texteA> <prefixe> [minRecord=4] [minChecks]   jeux 0 (base) a 24 ; textes 0 (K4) a 20.
// Sorties : <prefixe>_comptes.tsv (lot, jeu, texte, verifs, coherents) ; _systemes.tsv (systemes testes par texte) ; _lectures.tsv (systemes coherents >= minRecord verifications : lecture directe) ;
//   _meilleurs.tsv (meilleur score de lecture >= 30 fenetres par texte) ; avancement_<prefixe>.txt (<fait> <total>).
'use strict';
const fs = require('fs'), path = require('path');
const Z = require('./lib23.js'), X = Z.X;
const [lot, s0, s1, t0, t1, PRE, MR, MC] = process.argv.slice(2);
const minRecord = MR ? +MR : 4, minChecks = MC ? +MC : ((lot === 'C4' || lot === 'C5') ? 2 : 1);
const all = X.loadTextes(); if (all[0].t !== X.J.K4 || all.length !== 21) throw new Error('textes_nul.txt');
const tIdx = []; for (let t = +t0; t <= +t1; t++) tIdx.push(t);
const texts = tIdx.map(t => all[t].t);
const GR = lot === 'C5' ? X.loadGR() : null;
fs.writeFileSync(PRE + '_comptes.tsv', 'lot\tjeu\ttexte\tverifs\tcoherents\n'); fs.writeFileSync(PRE + '_systemes.tsv', 'lot\tjeu\ttexte\tsystemes_testes\n');
fs.writeFileSync(PRE + '_lectures.tsv', 'lot\tjeu\ttexte\tp1\tp2\tparam\tflux\tsigma\tverifs\tfixees\tfen_n\tfen_moy\tfen_strict_n\tfen_strict_moy\tclair\n');
const best = {}, nLu = {}; tIdx.forEach(t => { best[t] = null; nLu[t] = 0; });
const nS = (+s1) - (+s0) + 1; let done = 0;
for (let sid = +s0; sid <= +s1; sid++) {
  const set = X.J.sets[sid]; if (set.delta !== 0) continue;
  let l = '';
  const res = Z.scanLot23(lot, set, texts, { minRecord, minChecks, GR }, (t, rec) => {
    const rd = Z.readSys23(rec, set, texts[t], { GR }), sc = X.L.score(rd.plain), T = tIdx[t];
    if (sid === 0) { nLu[T]++; if (sc.n >= 30 && sc.mean !== null && (!best[T] || sc.mean > best[T][0])) best[T] = [sc.mean, sc.n, rec.p1 + ',' + rec.p2 + ' ' + rec.param + ' f' + rec.f + ' s' + rec.sg + ' v' + rec.checks, rd.plain]; }
    if (T === 0 || (sc.n >= 30 && sc.mean !== null && sc.mean > -6.3)) l += [lot, sid, T, rec.p1, rec.p2, rec.param, rec.f, rec.sg, rec.checks, rd.fixes, sc.n, sc.mean === null ? '' : sc.mean.toFixed(3), sc.nStrict, sc.meanStrict === null ? '' : sc.meanStrict.toFixed(3), rd.plain].join('\t') + '\n';
  });
  let c = '', s = '';
  texts.forEach((_, t) => { for (let k = 1; k <= 29; k++) if (res.tally[t][k]) c += [lot, sid, tIdx[t], k, res.tally[t][k]].join('\t') + '\n'; s += [lot, sid, tIdx[t], res.nSys].join('\t') + '\n'; });
  fs.appendFileSync(PRE + '_comptes.tsv', c); fs.appendFileSync(PRE + '_systemes.tsv', s); fs.appendFileSync(PRE + '_lectures.tsv', l);
  done++; fs.writeFileSync(path.join(path.dirname(PRE), 'avancement_' + path.basename(PRE) + '.txt'), done + ' ' + nS + ' ' + lot + ' jeux ' + s0 + '-' + s1 + '\n');
}
let bl = 'texte\tsystemes_lus_base\tmeilleur_moy\tfenetres\tsysteme\tclair\n';
for (const T of tIdx) bl += [T, nLu[T], best[T] ? best[T][0].toFixed(3) : '', best[T] ? best[T][1] : '', best[T] ? best[T][2] : '', best[T] ? best[T][3] : ''].join('\t') + '\n';
fs.writeFileSync(PRE + '_meilleurs.tsv', bl);
console.log('FINI ' + lot + ' ' + PRE);
