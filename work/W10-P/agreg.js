// W10-P agreg.js : K4 contre les 20 melanges, par case (partie, groupe, construction, p ou L).
// Lancer : node agreg.js [tag=k4]     Lit : cases_<tag>.tsv     Ecrit : agreg_<tag>.txt (tableau complet), agreg_<tag>_resume.txt
'use strict';
const fs = require('fs'); const tag = process.argv[2] || 'k4';
const rows = fs.readFileSync(__dirname + '/cases_' + tag + '.tsv', 'utf8').trim().split('\n').map(l => l.split('\t'));
const cells = {};
for (const r of rows) { const key = [r[1], r[2], r[3], r[4]].join('|'); (cells[key] = cells[key] || {})[r[0]] = r; }
const gn = ['std', 'KRY', 'BIG'], fn = ['A', 'B'];
const lines = ['# fam grp constr p/L | K4: teste coh note best nq alph f k jeu | melanges: max note, moy teste/coh/note, nb notes | marge'];
const alerts = [], seulK4 = [], nonTest = [], tops = [];
let nCell = 0, nK4 = 0, nTopRank = 0;
const per = {}; // par (fam,grp,constr) meilleure K4 et meilleur melange sur toutes periodes
for (const key of Object.keys(cells).sort((a, b) => { const x = a.split('|'), y = b.split('|'); return x[0] - y[0] || x[1] - y[1] || x[2].localeCompare(y[2]) || x[3] - y[3]; })) {
  const c = cells[key]; const k = c['K4']; if (!k) continue; nCell++;
  const [fam, g, con, p] = key.split('|'); const name = fn[fam] + ' ' + gn[g] + ' ' + con + ' ' + p;
  const sh = Object.keys(c).filter(x => x !== 'K4').map(x => c[x]);
  const shScores = sh.map(r => +r[8]).filter(x => x > -90); const shMax = shScores.length ? Math.max(...shScores) : -99;
  const kS = +k[8], marge = (kS > -90 && shMax > -90) ? kS - shMax : null;
  const avg = f => sh.reduce((a, r) => a + (+r[f]), 0) / Math.max(1, sh.length);
  const rank = kS > -90 ? 1 + shScores.filter(x => x > kS).length : null;
  lines.push([name, 'K4:', k[5], k[6], k[7], k[8], k[9], k[10], k[11] + k[12], k[13], '|', 'sh:', shMax.toFixed(3), avg(5).toExponential(2), avg(6).toFixed(1), avg(7).toFixed(1), shScores.length, '| marge', marge === null ? '-' : marge.toFixed(3), 'rang', rank === null ? '-' : rank + '/' + (shScores.length + 1)].join(' '));
  if (kS > -90) { nK4++; tops.push({ name, r: k, kS }); if (rank === 1 && shScores.length > 0) nTopRank++; }
  if (kS > -5.0 && kS > -90) alerts.push(name + ' : K4 ' + kS + ' (> -5,0)');
  if (marge !== null && marge >= 0.3) alerts.push(name + ' : K4 ' + kS.toFixed(3) + ' contre meilleur melange ' + shMax.toFixed(3) + ' (marge ' + marge.toFixed(3) + ')');
  if (kS > -90 && shScores.length === 0) seulK4.push(name + ' : K4 ' + kS + ' (aucun melange note)');
  if (kS <= -90) nonTest.push(name + ' : K4 non note (teste ' + k[5] + ', coherents ' + k[6] + ', notes ' + k[7] + ' ; melanges notes ' + shScores.length + '/20)');
  const pk = [fam, g, con].join('|'); const o = per[pk] = per[pk] || { k: -99, kp: '', s: -99, sp: '' };
  if (kS > o.k) { o.k = kS; o.kp = p; } if (shMax > o.s) { o.s = shMax; o.sp = p; }
}
fs.writeFileSync(__dirname + '/agreg_' + tag + '.txt', lines.join('\n') + '\n');
tops.sort((a, b) => b.kS - a.kS);
const res = ['# resume ' + tag, 'cases : ' + nCell + ', cases ou K4 est note : ' + nK4 + ', cases ou K4 est premier (avec au moins un melange note) : ' + nTopRank, '', 'ALERTES (K4 > -5,0 ou marge >= 0,3) : ' + alerts.length];
res.push(...alerts.slice(0, 80)); res.push('', 'K4 seul note : ' + seulK4.length); res.push(...seulK4.slice(0, 40));
res.push('', 'NON TESTABLES (K4 non note) : ' + nonTest.length); res.push(...nonTest.slice(0, 150));
res.push('', 'Meilleur par (fam, grp, constr) sur toutes periodes : K4 | meilleur melange'); res.push(...Object.keys(per).map(k => k + ' : K4 ' + per[k].k.toFixed(3) + ' (p ' + per[k].kp + ') | melange ' + per[k].s.toFixed(3) + ' (p ' + per[k].sp + ')'));
res.push('', '10 meilleurs systemes de K4 (meilleur par case)');
for (const t of tops.slice(0, 10)) res.push(t.name + ' note ' + t.kS + ' nq ' + t.r[9] + ' alph ' + t.r[10] + ' ' + t.r[11] + t.r[12] + ' jeu ' + t.r[13] + '\n   clair ' + t.r[14] + '\n   cle   ' + t.r[15]);
fs.writeFileSync(__dirname + '/agreg_' + tag + '_resume.txt', res.join('\n') + '\n'); console.log(res.slice(0, 12).join('\n'));
