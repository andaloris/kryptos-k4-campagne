// W27-B analyse27b.js : analyse E71 (T1, T3a) sous lettre perdue/ajoutee : niveaux de verifications (effB pour T1, v pour T3a), K4 vs 20 melanges, alerte comptes (K4 a 6+ la ou aucun melange n'en a, egalite = melange), CURIOSITE (K4 > max des melanges), lecture directe.
// Usage : node analyse27b.js <prefixe_sans_suffixe> ... (ex. r71k4_T1_d-1)   Entrees : <prefixe>_cnt.tsv, <prefixe>_hits.tsv. Sortie : analyse27b_<prefixe>.txt + stdout.
'use strict';
const fs = require('fs');
for (const P of process.argv.slice(2)) {
  const rd = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')); const cnt = {}, ids = new Set(); let maxLv = 0;
  for (const r of rd(P + '_cnt.tsv')) { const t = r[0], k = +r[2]; ids.add(t); (cnt[t] = cnt[t] || {})[k] = ((cnt[t] || {})[k] || 0) + +r[3]; maxLv = Math.max(maxLv, k); }
  const hits = rd(P + '_hits.tsv'); const best = {}; for (const h of hits) { const note = +h[h.length - 2]; if (!isNaN(note)) best[h[0]] = Math.max(best[h[0]] === undefined ? -99 : best[h[0]], note); }
  const sh = [...Array(20).keys()].map(i => 'M' + String(i + 1).padStart(2, '0')); const out = ['PASSAGE ' + P + ' : niveau max observe ' + maxLv, 'niveau\tK4\tmelanges min..max, moyenne, nb de melanges >= K4']; let alerte = false, cur = [];
  for (let k = 6; k <= Math.max(maxLv, 6); k++) { const a = (cnt.K4 && cnt.K4[k]) || 0, v = sh.map(t => (cnt[t] && cnt[t][k]) || 0), mx = Math.max(...v), mn = Math.min(...v), ge = v.filter(x => x >= a).length;
    out.push(k + '\t' + a + '\t' + mn + '..' + mx + ', moy ' + (v.reduce((x, y) => x + y, 0) / 20).toFixed(1) + ', ' + ge + '/20 >= K4'); if (a > 0) { if (mx === 0) { alerte = true; out.push('  ALERTE comptes niveau ' + k); } else if (a > mx) cur.push('niveau ' + k + ' : K4 ' + a + ' > max melanges ' + mx); } }
  const bK = best.K4 === undefined ? -99 : best.K4, bs = Math.max(...sh.map(t => best[t] === undefined ? -99 : best[t])); const al2 = bK > -5.2 && bK > bs + 0.3; if (al2) alerte = true;
  out.push('meilleure lecture K4 ' + bK + ' ; meilleur melange ' + bs.toFixed(3) + (al2 ? ' -> ALERTE lecture' : ' -> pas d\'alerte lecture')); out.push('verdict comptes : ' + (alerte ? 'ALERTE' : cur.length ? 'CURIOSITE (' + cur.join(' ; ') + ')' : 'pas d\'alerte'));
  const kh = hits.filter(h => h[0] === 'K4'); out.push('lignes K4 (coherents a niveau >= seuil, avec lecture) : ' + kh.length); for (const h of kh.slice(0, 40)) out.push('  ' + h.slice(0, 9).join(' | ') + ' | ' + (h[h.length - 1] || '').slice(0, 97));
  fs.writeFileSync('analyse27b_' + P + '.txt', out.join('\n') + '\n'); console.log(out.join('\n') + '\n'); }
