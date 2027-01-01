// W7-C : synthese de la passe principale (res/*). Pour chaque test : coincidences distinctes (toutes, testables
// log10(1/FP) >= 4) sur K4 et les 20 melanges, rang de K4, meilleure note quadgrammes des clairs fixes, alertes >= -5,2.
// Entrees : res/<T>_ct<i>_cnt.tsv, res/<T>_ct<i>_hits.tsv, res/<T>_ct<i>_essais.txt.  Sortie : analyse.txt.
// Date : 14/12/2026.  Lancer : node analyse.js
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, 'res');
const lines = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')) : [];
let out = '';
const NAMES = { T1: '{V,RK}', T2: '{V|G,AC}', T3: '{M,RK}', T4: '{V,AP}', T5: '{V,GR}', T6: '{M,GRID} (mesure de testabilite, melanges seulement)', T7: '{AC,AC}' };
for (const T of ['T1', 'T2', 'T3', 'T4', 'T5', 'T7', 'T6']) {
  const rows = []; let trials = '';
  for (let i = 0; i <= 20; i++) {
    const cnt = lines(path.join(R, T + '_ct' + i + '_cnt.tsv')); if (!cnt.length) { rows.push(null); continue; }
    const hits = lines(path.join(R, T + '_ct' + i + '_hits.tsv'));
    const ess = fs.existsSync(path.join(R, T + '_ct' + i + '_essais.txt')) ? fs.readFileSync(path.join(R, T + '_ct' + i + '_essais.txt'), 'utf8').trim() : '';
    if (i === 0) trials = ess;
    let tot = 0, testable = 0, base = 0, best = -99, bestL = null;
    const stream = (T === 'T1' || T === 'T3' || T === 'T5');
    if (stream) { for (const c of cnt) { if (+c[2] <= 24) { tot += +c[3]; base += +c[4]; testable += +c[7]; } }
      for (const h of hits) if (h[11] !== '' && +h[11] > best) { best = +h[11]; bestL = h; } }
    else { const c = cnt[0]; tot = +c[2]; base = +c[3]; testable = +c[6] + +c[7] + +c[8]; best = +c[9];
      for (const h of hits) if (h[7] !== '' && +h[7] === best) { bestL = h; break; } }
    const alerts = hits.filter(h => { const sc = stream ? h[11] : h[7]; return sc !== '' && +sc >= -5.2; });
    rows.push({ i, tot, base, testable, best, bestL, alerts, ntest: hits.filter(h => +(stream ? h[9] : h[4]) >= 4).length });
  }
  out += '== ' + T + ' ' + NAMES[T] + ' : ' + trials + '\n';
  const k4 = rows[0], mel = rows.slice(1).filter(Boolean);
  if (!k4) { const v = mel.map(m => m.tot), t = mel.map(m => m.testable); out += '  K4 non lance ; melanges (' + mel.length + ') coherents distincts moy ' + (v.reduce((a, b) => a + b, 0) / (v.length || 1)).toFixed(0) + ' sur ' + (T === 'T6' ? '4 700' : '?') + ' systemes ; testables max ' + Math.max(...t) + '\n'; continue; }
  const rk = (f) => 1 + mel.filter(m => f(m) > f(k4)).length + ' (ex aequo ' + mel.filter(m => f(m) === f(k4)).length + ')';
  const st = (f) => { const v = mel.map(f); return 'moy ' + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + ', min ' + Math.min(...v) + ', max ' + Math.max(...v); };
  out += '  coherents distincts (p <= 24 pour les flux) : K4 ' + k4.tot + ' ; melanges (' + mel.length + ') ' + st(m => m.tot) + ' ; rang K4 ' + rk(m => m.tot) + '\n';
  out += '  dont coherents au jeu de base : K4 ' + k4.base + ' ; melanges ' + st(m => m.base) + '\n';
  out += '  testables (log10(1/FP) >= 4) : K4 ' + k4.testable + ' ; melanges ' + st(m => m.testable) + ' ; rang K4 ' + rk(m => m.testable) + '\n';
  out += '  meilleure note (clair fixe) : K4 ' + k4.best.toFixed(3) + ' ; melanges ' + mel.map(m => m.best.toFixed(2)).join(' ') + '\n';
  if (k4.bestL) out += '  meilleur K4 : ' + k4.bestL.slice(2).join(' | ') + '\n';
  const al = k4.alerts; out += '  ALERTES K4 (note >= -5,2) : ' + al.length + '\n';
  for (const a of al.slice(0, 10)) out += '    ' + a.slice(2).join(' | ') + '\n';
  out += '  alertes sur melanges : ' + mel.map(m => m.alerts.length).join(' ') + '\n';
}
fs.writeFileSync(path.join(__dirname, 'analyse.txt'), out); console.log(out);
