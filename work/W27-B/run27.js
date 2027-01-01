// W27-B run27.js : PASSE E75 (lots C1-C5) sur K4 et les melanges (work/W13-K/textes_nul.txt : K4 puis M01..M20) pour un jeu donne (0 = base/regression, 25 = delta -1, 26 = delta +1).
// Hypothese : voir plan.md (E75 sous lettre perdue ou ajoutee, indice vrai, g enumere pour C1).
// Usage : node run27.js <lot> <jeu> <texteDe> <texteA> <prefixe> [minRecord=4] [minChecks]   textes 0 (K4) a 20.
// Sorties : <prefixe>_comptes.tsv (lot, jeu, texte, verifs, coherents) ; _systemes.tsv (systemes testes par texte) ; _lectures.tsv (coherents >= minRecord verifications : lecture directe) ;
//   _meilleurs.tsv (meilleur score de lecture >= 30 fenetres par texte) ; avancement_<prefixe>.txt.
'use strict';
const fs = require('fs'), path = require('path');
const Z = require('./lib27.js'), X = Z.X;
const [lot, sidS, t0, t1, PRE, MR, MC] = process.argv.slice(2);
const sid = +sidS, minRecord = MR ? +MR : 4, minChecks = MC ? +MC : ((lot === 'C4' || lot === 'C5') ? 2 : 1);
const all = X.loadTextes(); if (all[0].t !== X.J.K4 || all.length !== 21) throw new Error('textes_nul.txt');
const tIdx = []; for (let t = +t0; t <= +t1; t++) tIdx.push(t);
const texts = tIdx.map(t => all[t].t);
const GR = lot === 'C5' ? X.loadGR() : null;
const set = X.J.sets[sid];
fs.writeFileSync(PRE + '_comptes.tsv', 'lot\tjeu\ttexte\tverifs\tcoherents\n'); fs.writeFileSync(PRE + '_systemes.tsv', 'lot\tjeu\ttexte\tsystemes_testes\tconfigurations_L\n');
fs.writeFileSync(PRE + '_lectures.tsv', 'lot\tjeu\ttexte\tp1\tp2\tparam\tflux\tsigma\tverifs\tfixees\tfen_n\tfen_moy\tclair\n');
const best = {}, nLu = {}; tIdx.forEach(t => { best[t] = null; nLu[t] = 0; });
let l = '';
const t00 = Date.now();
const res = Z.scanLot27(lot, set, texts, { minRecord, minChecks, GR }, (t, rec) => {
  const T = tIdx[t];
  if (rec.checks < minRecord) return;
  const rd = Z.readSys27(rec, set, texts[t], { GR }), sc = Z.score27(rd.plain, set);
  nLu[T]++; if (sc.n >= 30 && sc.mean !== null && (!best[T] || sc.mean > best[T][0])) best[T] = [sc.mean, sc.n, rec.p1 + ',' + rec.p2 + ' ' + rec.param + ' f' + rec.f + ' s' + rec.sg + ' v' + rec.checks, rd.plain];
  if (T === 0 || (sc.n >= 30 && sc.mean !== null && sc.mean > -6.3)) l += [lot, sid, T, rec.p1, rec.p2, rec.param, rec.f, rec.sg, rec.checks, rd.fixes, sc.n, sc.mean === null ? '' : sc.mean.toFixed(3), rd.plain].join('\t') + '\n';
});
let c = '', s = '';
texts.forEach((_, t) => { for (let k = 1; k <= 29; k++) if (res.tally[t][k]) c += [lot, sid, tIdx[t], k, res.tally[t][k]].join('\t') + '\n'; s += [lot, sid, tIdx[t], res.nSys, res.nCfg].join('\t') + '\n'; });
fs.appendFileSync(PRE + '_comptes.tsv', c); fs.appendFileSync(PRE + '_systemes.tsv', s); fs.appendFileSync(PRE + '_lectures.tsv', l);
let bl = 'texte\tsystemes_lus\tmeilleur_moy\tfenetres\tsysteme\tclair\n';
for (const T of tIdx) bl += [T, nLu[T], best[T] ? best[T][0].toFixed(3) : '', best[T] ? best[T][1] : '', best[T] ? best[T][2] : '', best[T] ? best[T][3] : ''].join('\t') + '\n';
fs.writeFileSync(PRE + '_meilleurs.tsv', bl);
fs.writeFileSync(path.join(path.dirname(PRE), 'avancement_' + path.basename(PRE) + '.txt'), 'fini ' + lot + ' jeu ' + sid + ' t=' + ((Date.now() - t00) / 1000).toFixed(0) + ' s\n');
console.log('FINI ' + lot + ' jeu ' + sid + ' ' + PRE + ' ' + ((Date.now() - t00) / 1000).toFixed(0) + ' s');
