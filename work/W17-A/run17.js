// W17-A run17.js : PASSE sur K4 et les melanges (work/W13-K/textes_nul.txt : K4 puis M01..M20) pour un lot et des jeux de lettres connues.
// Hypothese : voir plan.md (lots A0 regression s=0, A1 autocle chiffre, A2 autocle clair, A3 cle progressive, A4 Gromark).
// Usage : node run17.js <lot> <jeuDe> <jeuA> <texteDe> <texteA> <prefixe> [minRecord]
//   jeux = indices 0 (base) a 24 (sans la lettre 23) de W6-F/jeux.json ; textes = indices 0 (K4) a 20.
// Sorties : <prefixe>_comptes.tsv (lot, jeu, texte, verifications, nombre de systemes coherents) + <prefixe>_systemes.tsv (nombre de systemes testes par jeu et texte)
//   + <prefixe>_lectures.tsv (systemes coherents a >= minRecord verifications [defaut 4] : lecture directe, quadgrammes) + <prefixe>_avancement.txt (<fait> <total> <libelle>).
'use strict';
const fs = require('fs');
const X = require('./lib17.js');
const [lot, s0, s1, t0, t1, PRE, MR] = process.argv.slice(2);
const minRecord = MR ? +MR : 4;
const all = X.loadTextes();
if (all[0].t !== X.J.K4 || all.length !== 21) throw new Error('textes_nul.txt');
const tIdx = []; for (let t = +t0; t <= +t1; t++) tIdx.push(t);
const texts = tIdx.map(t => all[t].t);
const GR = lot === 'A4' ? X.loadGR() : null;
const cnt = [], sys = [], lect = [];
fs.writeFileSync(PRE + '_comptes.tsv', 'lot\tjeu\ttexte\tverifs\tcoherents\n'); fs.writeFileSync(PRE + '_systemes.tsv', 'lot\tjeu\ttexte\tsystemes_testes\n');
fs.writeFileSync(PRE + '_lectures.tsv', 'lot\tjeu\ttexte\tp1\tp2\tparam\tflux\tsigma\tverifs\tfixees\tfen_n\tfen_moy\tfen_strict_n\tfen_strict_moy\tclair\n');
const nS = (+s1) - (+s0) + 1; let done = 0;
for (let sid = +s0; sid <= +s1; sid++) {
  const set = X.J.sets[sid]; if (set.delta !== 0) continue;
  const hits = [];
  const res = X.scanLot(lot, set, texts, { minRecord, GR }, (t, rec) => hits.push([t, rec]));
  let c = '', s = '', l = '';
  texts.forEach((_, t) => {
    for (let k = 1; k <= 25; k++) if (res.tally[t][k]) c += [lot, sid, tIdx[t], k, res.tally[t][k]].join('\t') + '\n';
    s += [lot, sid, tIdx[t], res.nSys / texts.length].join('\t') + '\n';
  });
  for (const [t, rec] of hits) {
    const rd = X.readSys(rec, set, texts[t], GR), sc = X.L.score(rd.plain);
    l += [lot, sid, tIdx[t], rec.p1, rec.p2, rec.param, rec.f, rec.sg, rec.checks, rd.fixes, sc.n, sc.mean === null ? '' : sc.mean.toFixed(3), sc.nStrict, sc.meanStrict === null ? '' : sc.meanStrict.toFixed(3), rd.plain].join('\t') + '\n';
  }
  fs.appendFileSync(PRE + '_comptes.tsv', c); fs.appendFileSync(PRE + '_systemes.tsv', s); fs.appendFileSync(PRE + '_lectures.tsv', l);
  done++; fs.writeFileSync(require('path').join(require('path').dirname(PRE), 'avancement_' + require('path').basename(PRE) + '.txt'), done + ' ' + nS + ' ' + (lot + ' jeux ' + s0 + '-' + s1 + ' txt ' + t0 + '-' + t1).slice(0, 30) + '\n');
}
console.log('FINI ' + lot + ' ' + PRE);
