// W21-A run21.js : PASSE sur K4 et les melanges (work/W13-K/textes_nul.txt : K4 puis M01..M20) pour les lots A3 et A4 de E57, jeux de lettres connues dont les jeux decales 25 (delta -1) et 26 (delta +1).
// Derive de work/W17-A/run17.js : ne saute plus les jeux delta != 0 ; utilise lib21.js (indice vrai idx = pos + delta pour tout ce qui depend de la position) ; priorite basse.
// Usage : node run21.js <lot A3|A4|A0> <jeux, ex. 0,25,26> <texteDe> <texteA> <prefixe> [minRecord=4] [fichier textes]   (depuis n'importe ou ; textes 0 = K4)
// Entrees : work/W13-K/textes_nul.txt (ou fichier de textes "id<TAB>texte"), work/W6-F/jeux.json (via lib15/W13-S), work/W2-P4/quadgrams.txt.
// Sorties : <prefixe>_comptes.tsv (lot, jeu, texte, verifs, nombre de systemes coherents), <prefixe>_systemes.tsv (systemes testes), <prefixe>_lectures.tsv (coherents a >= minRecord verifs, lecture directe), avancement_<nom>.txt.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
try { os.setPriority(0, os.constants.priority.PRIORITY_LOW); } catch (e) {}
const X = require('./lib21.js');
const [lot, sets, t0, t1, PRE, MR, TF] = process.argv.slice(2);
const minRecord = MR ? +MR : 4;
const all = X.loadTextes(TF);
if (!TF && (all[0].t !== X.J.K4 || all.length !== 21)) throw new Error('textes_nul.txt');
const tIdx = []; for (let t = +t0; t <= +t1; t++) tIdx.push(t);
const texts = tIdx.map(t => all[t].t), ids = tIdx.map(t => all[t].id);
const GR = lot === 'A4' ? X.loadGR() : null;
fs.writeFileSync(PRE + '_comptes.tsv', 'lot\tjeu\ttexte\tverifs\tcoherents\n'); fs.writeFileSync(PRE + '_systemes.tsv', 'lot\tjeu\ttexte\tsystemes_testes\n');
fs.writeFileSync(PRE + '_lectures.tsv', 'lot\tjeu\ttexte\tp1\tp2\tparam\tflux\tsigma\tverifs\tfixees\tfen_n\tfen_moy\tfen_strict_n\tfen_strict_moy\tclair\n');
const list = sets.split(',').map(Number); let done = 0;
for (const sid of list) {
  const set = X.J.sets[sid];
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
  done++; fs.writeFileSync(path.join(path.dirname(path.resolve(PRE)), 'avancement_' + path.basename(PRE) + '.txt'), done + ' ' + list.length + ' ' + (lot + ' jeux ' + sets).slice(0, 30) + '\n');
}
console.log('FINI ' + lot + ' ' + PRE);
