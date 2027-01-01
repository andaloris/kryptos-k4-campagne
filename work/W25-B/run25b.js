// run25b.js (W25-B, derive de run24b.js : jeux decales 25/26 acceptes, lectures delta-aware) : PASSE de la partie 2 sur K4 et les melanges (work/W13-K/textes_nul.txt : K4 puis M01..M20) pour un lot et des jeux de lettres connues.
// Hypotheses : voir plan.md (P2a = deux cles libres + pas d*floor(i/q), q 1..48 hors p1,p2 ; P2a_reg = regression (q dans {p1,p2}, = E57 A3) ; P2b = une cle libre p 1..20 + deux pas).
// Usage : node run25b.js <lot P2a|P2a_reg|P2b> <jeuDe> <jeuA> <texteDe> <texteA> <prefixe> [minRecord=4] [fichier textes]   jeux 0 (base) a 24 ; textes 0 (K4) a 20.
// Sorties : <prefixe>_comptes.tsv (lot, jeu, texte, verifs, coherents) ; _systemes.tsv ; _lectures.tsv (coherents >= minRecord : lecture directe) ; _meilleurs.tsv (meilleur score >= 30 fenetres, par texte, jeu de base) ; avancement_<prefixe>.txt.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(process.pid, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
const S = require('./scan25b.js'), X = S.X, L = S.L;
const [lot, s0, s1, t0, t1, PRE, MR, TF] = process.argv.slice(2);
const minRecord = MR ? +MR : 4;
const all = TF ? fs.readFileSync(TF, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => { const [id, t] = l.split('\t'); return { id, t }; }) : X.loadTextes(); if (all.length !== 21) throw new Error('21 textes attendus');
if (!TF && all[0].t !== X.J.K4) throw new Error('textes_nul.txt');
const tIdx = []; for (let t = +t0; t <= +t1; t++) tIdx.push(t);
const texts = tIdx.map((t) => all[t].t);
fs.writeFileSync(PRE + '_comptes.tsv', 'lot\tjeu\ttexte\tverifs\tcoherents\n'); fs.writeFileSync(PRE + '_systemes.tsv', 'lot\tjeu\ttexte\tsystemes_testes\n');
fs.writeFileSync(PRE + '_lectures.tsv', 'lot\tjeu\ttexte\tp1\tp2\tparam\tflux\tverifs\tfixees\tfen_n\tfen_moy\tfen_strict_n\tfen_strict_moy\tclair\n');
const best = {}, nLu = {}; for (let sid = +s0; sid <= +s1; sid++) tIdx.forEach((t) => { best[sid + '|' + t] = null; nLu[sid + '|' + t] = 0; });
const nS = (+s1) - (+s0) + 1; let done = 0; const t00 = Date.now();
for (let sid = +s0; sid <= +s1; sid++) {
  const set = X.J.sets[sid]; if (false) continue; let l = '';
  const cb = (t, rec) => {
    const rd = lot === 'P2b' ? S.readSys2b(rec, set, texts[t]) : S.readSys2a(rec, set, texts[t]), sc = L.score(rd.plain), T = tIdx[t];
    const desc = lot === 'P2b' ? ('p' + rec.p + ' q' + rec.q1 + 'd' + rec.d1 + ' q' + rec.q2 + 'd' + rec.d2) : rec.param;
    { const kk = sid + '|' + T; nLu[kk]++; if (sc.n >= 30 && sc.mean !== null && (!best[kk] || sc.mean > best[kk][0])) best[kk] = [sc.mean, sc.n, (rec.p1 || rec.p) + ',' + (rec.p2 || '-') + ' ' + desc + ' f' + rec.f + ' v' + rec.checks, rd.plain]; }
    if (T === 0 || (sc.n >= 30 && sc.mean !== null && sc.mean > -6.3)) l += [lot, sid, T, rec.p1 || rec.p, rec.p2 || '-', desc, rec.f, rec.checks, rd.fixes, sc.n, sc.mean === null ? '' : sc.mean.toFixed(3), sc.nStrict, sc.meanStrict === null ? '' : sc.meanStrict.toFixed(3), rd.plain].join('\t') + '\n';
  };
  const res = lot === 'P2b' ? S.scan2b(set, texts, { minRecord }, cb) : S.scan2a(set, texts, { minRecord, qMode: lot === 'P2a_reg' ? 'reg' : 'new' }, cb);
  let c = '', s = '';
  texts.forEach((_, t) => { for (let k = 1; k <= 39; k++) if (res.tally[t][k]) c += [lot, sid, tIdx[t], k, res.tally[t][k]].join('\t') + '\n'; s += [lot, sid, tIdx[t], res.nSys].join('\t') + '\n'; });
  fs.appendFileSync(PRE + '_comptes.tsv', c); fs.appendFileSync(PRE + '_systemes.tsv', s); fs.appendFileSync(PRE + '_lectures.tsv', l);
  done++; fs.writeFileSync(path.join(path.dirname(PRE), 'avancement_' + path.basename(PRE) + '.txt'), done + ' ' + nS + ' ' + lot + ' jeux ' + s0 + '-' + s1 + ' ' + ((Date.now() - t00) / 1000).toFixed(0) + 's\n');
}
let bl = 'jeu\ttexte\tsystemes_lus\tmeilleur_moy\tfenetres\tsysteme\tclair\n';
for (let sid = +s0; sid <= +s1; sid++) for (const T of tIdx) { const kk = sid + '|' + T; bl += [sid, T, nLu[kk], best[kk] ? best[kk][0].toFixed(3) : '', best[kk] ? best[kk][1] : '', best[kk] ? best[kk][2] : '', best[kk] ? best[kk][3] : ''].join('\t') + '\n'; }
fs.writeFileSync(PRE + '_meilleurs.tsv', bl);
console.log('FINI ' + lot + ' ' + PRE + ' ' + ((Date.now() - t00) / 1000).toFixed(0) + ' s');
