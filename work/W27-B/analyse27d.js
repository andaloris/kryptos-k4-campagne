// W27-B analyse27d.js : analyse partie 2 : pour chaque lot, niveaux de verifications (K4 vs 20 melanges), alerte comptes (K4 a un systeme a 6+ la ou aucun melange n'en a a ce niveau), alerte lecture (note > -5.2 ET > meilleur melange + 0,3), liste K4 a 4+.
// Usage : node analyse27d.js <lot...>   Entrees : res2/k4_<lot>_{cnt,systemes,meilleurs,hits}.tsv. Sortie : analyse27d_<lot>.txt (+ stdout)
'use strict';
const fs = require('fs');
for (const lot of process.argv.slice(2)) {
  const cnt = {}; const rd = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
  for (const r of rd('res2/k4_' + lot + '_cnt.tsv')) (cnt[r[0]] = cnt[r[0]] || {})[+r[1]] = +r[2];
  const sys = {}; for (const r of rd('res2/k4_' + lot + '_systemes.tsv')) sys[r[0]] = +r[1];
  const best = {}; for (const r of rd('res2/k4_' + lot + '_meilleurs.tsv')) best[r[0]] = r[1] === '' ? -99 : +r[1];
  const ids = Object.keys(sys), sh = ids.filter(x => x !== 'K4'); const out = []; let maxLv = 0; for (const t of ids) for (const k in (cnt[t] || {})) maxLv = Math.max(maxLv, +k);
  out.push('LOT ' + lot + ' : systemes evalues par texte (v>=4) K4 = ' + sys.K4.toExponential(3) + ' ; niveau max observe ' + maxLv);
  out.push('niveau\tK4\tmelanges(min..max, moyenne)');
  let alerte = false, k4At6 = 0;
  for (let k = 4; k <= maxLv; k++) { const a = (cnt.K4 && cnt.K4[k]) || 0; const v = sh.map(t => (cnt[t] && cnt[t][k]) || 0); const mx = Math.max(...v), mn = Math.min(...v); out.push(k + '\t' + a + '\t' + mn + '..' + mx + ', moy ' + (v.reduce((x, y) => x + y, 0) / v.length).toFixed(1));
    if (k >= 6 && a > 0) { k4At6 += a; if (a > mx) { alerte = true; out.push('  ALERTE comptes au niveau ' + k + ' (K4 ' + a + ' > max melanges ' + mx + ')'); } } }
  const bs = Math.max(...sh.map(t => best[t])); out.push('meilleure lecture K4 ' + best.K4 + ' ; meilleur melange ' + bs.toFixed(3) + (best.K4 > -5.2 && best.K4 > bs + 0.3 ? ' -> ALERTE lecture' : ' -> pas d\'alerte lecture'));
  if (best.K4 > -5.2 && best.K4 > bs + 0.3) alerte = true;
  out.push('systemes K4 a 6+ : ' + k4At6 + ' ; alerte : ' + (alerte ? 'OUI' : 'non'));
  const hits = fs.readFileSync('res2/k4_' + lot + '_hits.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')); const byV = {}; for (const h of hits) byV[h[6]] = (byV[h[6]] || 0) + 1;
  out.push('liste K4 a 4+ (hits.tsv) : ' + hits.length + ' systemes ; par niveau ' + JSON.stringify(byV));
  fs.writeFileSync('analyse27d_' + lot + '.txt', out.join('\n') + '\n'); console.log(out.join('\n') + '\n');
}
