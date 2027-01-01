// W9-B : synthese de la passe principale (res/*) : pour chaque sous-test (groupe) et chaque valeur de parametre (p ou L), systemes coherents distincts
// de K4 contre les 20 melanges (total, dont testables lfp >= 4 et lfp >= 9), taux de faux positifs mesure sur les melanges (coherents / systemes),
// plage « testable » (taux <= 1e-4), rang de K4 sur 21, meilleure note de clair fixe, alertes (note >= -5,2 a la classe base).
// Entrees : res/<T>_ct<i>_cnt.tsv, res/<T>_ct<i>_hits.tsv.  Sortie : analyse.txt, analyse.json.  Date : 16/12/2026.  Lancer : node analyse.js
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, 'res');
const lines = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')) : [];
const TESTS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B11', 'B12a', 'B12b', 'B13', 'B14', 'B15'];
const NCT = 21;
let out = '', J = {};
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const rank = (k4, mel) => 1 + mel.filter(v => v > k4).length;
const tie = (k4, mel) => mel.filter(v => v === k4).length;
for (const T of TESTS) {
  const M = {}; // sous-test (bin) -> ct -> row ; groupe = nom sans la derniere valeur
  let done = 0;
  for (let i = 0; i < NCT; i++) { const rows = lines(path.join(R, T + '_ct' + i + '_cnt.tsv')); if (rows.length) done++;
    for (const c of rows) { M[c[1]] = M[c[1]] || {}; M[c[1]][i] = { tot: +c[2], base: +c[3], t4: +c[6], t9: +c[8], sys: +c[11] }; } }
  out += '== ' + T + ' : ' + done + '/' + NCT + ' chiffres finis\n';
  if (done < NCT) { out += '  (incomplet)\n'; continue; }
  const groups = {};
  for (const name of Object.keys(M)) { const g = name.replace(/ (p|L)=\d+$/, ''); (groups[g] = groups[g] || []).push(name); }
  J[T] = {};
  for (const [g, names] of Object.entries(groups)) {
    names.sort((a, b) => (+a.match(/=(\d+)$/)[1]) - (+b.match(/=(\d+)$/)[1]));
    out += ' ' + g + '\n';
    const tot = Array(NCT).fill(0), t4 = Array(NCT).fill(0), t9 = Array(NCT).fill(0), tb = Array(NCT).fill(0); let sysSum = 0; const testableBins = [], notTestable = [];
    for (const name of names) {
      const byct = M[name]; const g2 = (f) => Array.from({ length: NCT }, (_, i) => byct[i] ? byct[i][f] : 0);
      const a = g2('tot'), b = g2('t4'), c9 = g2('t9'), bs = g2('base'); const sys = Object.values(byct)[0].sys;
      for (let i = 0; i < NCT; i++) { tot[i] += a[i]; t4[i] += b[i]; t9[i] += c9[i]; tb[i] += bs[i]; } sysSum += sys;
      const melTot = a.slice(1), rate = mean(melTot) / sys; const bound = 1 / (20 * sys);
      const testable = rate <= 1e-4 && (rate > 0 || bound <= 1e-4);
      (testable ? testableBins : notTestable).push(name.match(/=(\d+)$/)[1]);
      out += '   ' + name.padEnd(22) + ' sys ' + String(sys).padStart(9) + ' | K4 coh ' + String(a[0]).padStart(6) + ' (testables ' + b[0] + ') | melanges coh moy ' + mean(melTot).toFixed(1) + ' max ' + Math.max(...melTot) + ' (testables moy ' + mean(b.slice(1)).toFixed(2) + ' max ' + Math.max(...b.slice(1)) + ') | taux FP ' + (rate > 0 ? rate.toExponential(1) : '<' + bound.toExponential(1)) + ' ' + (testable ? 'TESTABLE' : 'non testable') + '\n';
    }
    out += '   TOTAL ' + g + ' : K4 coherents ' + tot[0] + ' base ' + tb[0] + ' testables(lfp>=4) ' + t4[0] + ' (lfp>=9) ' + t9[0] + ' ; melanges coherents moy ' + mean(tot.slice(1)).toFixed(1) + ' [' + Math.min(...tot.slice(1)) + '-' + Math.max(...tot.slice(1)) + '], testables moy ' + mean(t4.slice(1)).toFixed(2) + ' [' + Math.min(...t4.slice(1)) + '-' + Math.max(...t4.slice(1)) + '] ; rang K4 testables ' + rank(t4[0], t4.slice(1)) + '/21 (ex aequo ' + tie(t4[0], t4.slice(1)) + ') ; rang coherents ' + rank(tot[0], tot.slice(1)) + '/21\n';
    out += '   parametres TESTABLES : ' + (testableBins.join(',') || 'aucun') + ' ; non testables : ' + (notTestable.join(',') || 'aucun') + '\n';
    J[T][g] = { k4: { tot: tot[0], base: tb[0], t4: t4[0], t9: t9[0] }, mel: { tot: mean(tot.slice(1)), t4: mean(t4.slice(1)), t4max: Math.max(...t4.slice(1)), totmax: Math.max(...tot.slice(1)) }, rank_t4: rank(t4[0], t4.slice(1)), rank_tot: rank(tot[0], tot.slice(1)), testable: testableBins, nontestable: notTestable };
  }
  // meilleures notes de clair fixe + alertes
  let best = { 0: null }, bestMel = [], alerts = [];
  for (let i = 0; i < NCT; i++) for (const h of lines(path.join(R, T + '_ct' + i + '_hits.tsv'))) { const sc = h.length >= 8 && h[6] !== '' ? +h[6] : NaN; if (isNaN(sc)) continue;
    if (i === 0) { if (!best[0] || sc > best[0].sc) best[0] = { sc, par: h[2], cls: h[4], lfp: h[5] }; } else if (!bestMel[i] || sc > bestMel[i]) bestMel[i] = sc;
    if (sc >= -5.2 && h[3] === 'base') alerts.push(i + ' | ' + h.slice(1, 7).join(' | ')); }
  const bm = bestMel.filter(x => x !== undefined);
  out += ' meilleure note de clair fixe : K4 ' + (best[0] ? best[0].sc.toFixed(3) + ' [' + best[0].par + ' ' + best[0].cls + ' lfp ' + best[0].lfp + ']' : 'aucun systeme note') + ' ; melanges (' + bm.length + ' notes) ' + (bm.length ? Math.min(...bm).toFixed(2) + ' a ' + Math.max(...bm).toFixed(2) : '-') + ' ; ALERTES (note >= -5,2, classe base) : ' + alerts.length + '\n';
  for (const a of alerts.slice(0, 10)) out += '    ' + a + '\n';
  const ess = lines(path.join(R, T + '_ct0_essais.txt'))[0]; if (ess) out += ' essais : ' + ess.join(' ') + '\n';
}
fs.writeFileSync(path.join(__dirname, 'analyse.txt'), out); fs.writeFileSync(path.join(__dirname, 'analyse.json'), JSON.stringify(J, null, 1)); console.log(out);
