// W27-B analyse27d2.js : analyse partie 2 (2e passage) : par lot, niveaux (K4 vs 20 melanges) ; ALERTE comptes = K4 a un systeme a 6+ a un niveau ou aucun melange n'en a (egalite = melange) ; CURIOSITE si K4 depasse le maximum des melanges a un niveau 6+ ou des melanges en ont ;
//   ALERTE lecture = meilleure lecture K4 (>= 30 fenetres hors mots connus) > -5.2 ET > meilleur melange + 0,3 ; cellules distinctes (flux A, flux B, p) a 6+ pour K4 et melanges (fichier <pre>_h6_hits.tsv si present).
// Usage : node analyse27d2.js <lot...>   Entrees : res2b/k4_<lot>_{cnt,systemes,meilleurs}.tsv, res2b/k4_<lot>_h6_hits.tsv (optionnel). Sortie : analyse27d2_<lot>.txt + stdout.
'use strict';
const fs = require('fs');
for (const lot of process.argv.slice(2)) {
  const rd = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')); const P = 'res2b/k4_' + lot;
  const cnt = {}; for (const r of rd(P + '_cnt.tsv')) (cnt[r[0]] = cnt[r[0]] || {})[+r[1]] = +r[2];
  const sys = {}; for (const r of rd(P + '_systemes.tsv')) sys[r[0]] = +r[1]; const best = {}; for (const r of rd(P + '_meilleurs.tsv')) best[r[0]] = r[1] === '' ? -99 : +r[1];
  const ids = Object.keys(sys), sh = ids.filter(x => x !== 'K4'); let maxLv = 0; for (const t of ids) for (const k in (cnt[t] || {})) maxLv = Math.max(maxLv, +k);
  const out = ['LOT ' + lot + ' : systemes evalues par texte (v>=4) K4 = ' + sys.K4.toExponential(3) + ' ; niveau max observe ' + maxLv, 'niveau\tK4\tmelanges min..max, moyenne, nb de melanges >= K4']; let alerte = false, cur = [];
  for (let k = 4; k <= maxLv; k++) { const a = (cnt.K4 && cnt.K4[k]) || 0, v = sh.map(t => (cnt[t] && cnt[t][k]) || 0), mx = Math.max(...v), mn = Math.min(...v), ge = v.filter(x => x >= a).length;
    out.push(k + '\t' + a + '\t' + mn + '..' + mx + ', moy ' + (v.reduce((x, y) => x + y, 0) / v.length).toFixed(1) + ', ' + ge + '/20 >= K4');
    if (k >= 6 && a > 0) { if (mx === 0) { alerte = true; out.push('  ALERTE comptes niveau ' + k); } else if (a > mx) cur.push('niveau ' + k + ' : K4 ' + a + ' > max melanges ' + mx); } }
  const bs = Math.max(...sh.map(t => best[t])); const al2 = best.K4 > -5.2 && best.K4 > bs + 0.3; if (al2) alerte = true;
  out.push('meilleure lecture K4 ' + best.K4 + ' ; meilleur melange ' + bs.toFixed(3) + (al2 ? ' -> ALERTE lecture' : ' -> pas d\'alerte lecture'));
  if (fs.existsSync(P + '_h6_hits.tsv')) { const cells = {}; for (const r of rd(P + '_h6_hits.tsv')) { const t = r[0]; (cells[t] = cells[t] || new Set()).add(r[2] + '|' + r[3] + '|' + r[4] + '|' + r[5]); }
    const nK = cells.K4 ? cells.K4.size : 0, vs = sh.map(t => cells[t] ? cells[t].size : 0); out.push('cellules distinctes (arr, flux A, flux B, p) a 6+ : K4 ' + nK + ' ; melanges ' + Math.min(...vs) + '..' + Math.max(...vs) + ', moy ' + (vs.reduce((x, y) => x + y, 0) / vs.length).toFixed(1) + ', ' + vs.filter(x => x >= nK).length + '/20 >= K4'); }
  out.push('verdict comptes : ' + (alerte ? 'ALERTE' : cur.length ? 'CURIOSITE (' + cur.join(' ; ') + ')' : 'pas d\'alerte, K4 dans la plage des melanges'));
  const hits = fs.readFileSync(P + '_hits.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')); const byV = {}; for (const h of hits) byV[h[6]] = (byV[h[6]] || 0) + 1; out.push('liste K4 a 4+ : ' + hits.length + ' systemes ; par niveau ' + JSON.stringify(byV));
  fs.writeFileSync('analyse27d2_' + lot + '.txt', out.join('\n') + '\n'); console.log(out.join('\n') + '\n'); }
