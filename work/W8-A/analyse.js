// W8-A : synthese de la passe principale (res/*). Pour chaque sous-test : coincidences distinctes (toutes, testables
// lfp >= 4, lfp >= 9) sur K4 et les 20 melanges, rang de K4 sur 21 (1 = K4 a le plus), meilleure note de quadgrammes d'un clair
// fixe, alertes >= -5,2.  Totaux par test A1-A7.  Entrees : res/<T>_ct<i>_cnt.tsv, _hits.tsv, _essais.txt.  Sortie : analyse.txt.
// Date : 14/12/2026.  Lancer : node analyse.js
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, 'res');
const lines = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')) : [];
const T = { A1: ['A1'], A2: ['A2'], A3: ['A3'], A4: ['A4'], A5: ['A5'], A6: ['A6'], A7: ['A7RK', 'A7GR'] };
let out = '';
const rows = {}; // test -> sous-test -> ct -> {tot, base, t4, t9, best, sys}
const alerts = {}, bestK = {};
for (const [test, files] of Object.entries(T)) {
  rows[test] = {}; alerts[test] = [];
  for (const F of files) for (let i = 0; i <= 20; i++) {
    for (const c of lines(path.join(R, F + '_ct' + i + '_cnt.tsv'))) {
      const sub = c[1]; rows[test][sub] = rows[test][sub] || {};
      rows[test][sub][i] = { tot: +c[2], base: +c[3], t4: +c[6], t9: +c[8], best: +c[9], bestK: c[10], sys: +c[11] };
    }
    for (const h of lines(path.join(R, F + '_ct' + i + '_hits.tsv'))) {
      const sc = h.length >= 10 ? +h[8] : NaN; if (!isNaN(sc) && sc >= -5.2) alerts[test].push([i, ...h.slice(1, 5), sc.toFixed(3)].join(' | '));
    }
  }
}
// meilleures notes de clair fixe : A2, A3 (passe de notation res/A2s_*, res/A3s_*, n_eq >= 3) ; A5, A6 (res/A5_*, res/A6_*)
const BEST = {}; // test -> sous-test -> ct -> {sc, par, neff}
for (const [test, F] of [['A2', 'A2s'], ['A3', 'A3s'], ['A5', 'A5'], ['A6', 'A6']]) { BEST[test] = {};
  for (let i = 0; i <= 20; i++) for (const h of lines(path.join(R, F + '_ct' + i + '_hits.tsv'))) { const sub = h[1], sc = +h[8]; if (isNaN(sc)) continue;
    BEST[test][sub] = BEST[test][sub] || {}; const b = BEST[test][sub][i]; if (!b || sc > b.sc) BEST[test][sub][i] = { sc, par: h[2], neff: h[5] }; } }
const stat = (a) => 'moy ' + (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) + ' min ' + Math.min(...a) + ' max ' + Math.max(...a);
const rank = (k4, mel) => 1 + mel.filter(v => v > k4).length + ' (ex aequo ' + mel.filter(v => v === k4).length + ')';
const total = {};
for (const [test, subs] of Object.entries(rows)) {
  out += '== ' + test + '\n';
  const agg = { tot: Array(21).fill(0), t4: Array(21).fill(0), t9: Array(21).fill(0), base: Array(21).fill(0), sys: 0 };
  for (const [sub, byct] of Object.entries(subs)) {
    const done = Object.keys(byct).length; if (done < 21) { out += '  ' + sub + ' : seulement ' + done + '/21 chiffres finis\n'; continue; }
    const g = (f) => Array.from({ length: 21 }, (_, i) => byct[i][f]);
    const k = (f) => g(f)[0], m = (f) => g(f).slice(1);
    out += '  ' + sub + ' : systemes balayes par chiffre ' + byct[0].sys.toExponential(2) + '\n';
    for (const [lab, f] of [['coherents distincts', 'tot'], ['dont base', 'base'], ['testables lfp>=4', 't4'], ['testables lfp>=9', 't9']])
      out += '    ' + lab + ' : K4 ' + k(f) + ' ; melanges ' + stat(m(f)) + ' ; rang K4 ' + rank(k(f), m(f)) + '\n';
    const bb = (BEST[test] || {})[sub]; if (bb) { const v = Array.from({ length: 21 }, (_, i) => bb[i] ? bb[i].sc : null); const mv = v.slice(1).filter(x => x !== null);
      out += '    meilleure note (clair fixe, systemes coherents n_eq>=3) : K4 ' + (v[0] === null ? 'aucun systeme' : v[0].toFixed(3) + ' [' + bb[0].par + ' neff=' + bb[0].neff + ']') + ' ; melanges (' + mv.length + ' avec un systeme) ' + (mv.length ? 'de ' + Math.min(...mv).toFixed(2) + ' a ' + Math.max(...mv).toFixed(2) : '-') + '\n'; }
    agg.sys += byct[0].sys; for (let i = 0; i < 21; i++) { agg.tot[i] += byct[i].tot; agg.t4[i] += byct[i].t4; agg.t9[i] += byct[i].t9; agg.base[i] += byct[i].base; }
  }
  total[test] = agg;
  out += '  TOTAL ' + test + ' : systemes par chiffre ' + agg.sys.toExponential(2) + '\n';
  for (const [lab, f] of [['coherents distincts', 'tot'], ['dont base', 'base'], ['testables lfp>=4', 't4'], ['testables lfp>=9', 't9']])
    out += '    ' + lab + ' : K4 ' + agg[f][0] + ' ; melanges ' + stat(agg[f].slice(1)) + ' ; rang K4 ' + rank(agg[f][0], agg[f].slice(1)) + '\n';
  out += '  ALERTES (note >= -5,2) : ' + alerts[test].length + '\n'; for (const a of alerts[test].slice(0, 8)) out += '    ' + a + '\n';
}
fs.writeFileSync(path.join(__dirname, 'analyse.txt'), out); console.log(out);
