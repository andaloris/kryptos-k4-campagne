// W27-B regr27d.js : REGRESSION partie 2 : compare les comptes de w27d.exe (tableaux identiques t=0 et 7, 8 variantes representatives par tableau, reg=kp:K) aux comptes de l'entree d'origine
//   (work/W17-B/k4_<lot>_cnt.tsv pour B1/B3/B4/B5, work/W18-B/k4_<lot>_cnt.tsv pour G1/G2/G3/G4 : colonnes texte, jeu, lot, essais, comptes v = 1, 2, ...).
// Usage : node regr27d.js <lot> <prefixeCommun> <textes separes par ,> <kp liste> [arr liste]   Lit <prefixe>_kp<k>[_arr<a>]_cnt.tsv et _systemes.tsv. Sortie : regression27d_out.txt (ajout)
'use strict';
const fs = require('fs');
const [lot, pre, tx, kps, arrs] = process.argv.slice(2); const texts = tx.split(','), out = [];
const refDir = lot.startsWith('G') ? '../W18-B/' : '../W17-B/';
const ref = new Map(); fs.readFileSync(refDir + 'k4_' + lot + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(Boolean).forEach(l => { const r = l.split('\t'); if (r[1] === '0') ref.set(r[0], r.slice(3).map(Number)); });
for (const kp of kps.split(',')) for (const arr of (arrs ? arrs.split(',') : [''])) {
  const f = pre + '_kp' + kp + (arr !== '' ? '_arr' + arr : ''); const cnt = {}, sys = {};
  fs.readFileSync(f + '_cnt.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).forEach(l => { const r = l.split('\t'); (cnt[r[0]] = cnt[r[0]] || {})[+r[1]] = +r[2]; });
  fs.readFileSync(f + '_systemes.tsv', 'utf8').split(/\r?\n/).slice(1).filter(Boolean).forEach(l => { const r = l.split('\t'); sys[r[0]] = +r[1]; });
  let diff = 0, nCmp = 0, tot = 0;
  for (const t of texts) { const rr = ref.get(t); if (!rr) { out.push('  texte absent de la reference : ' + t); continue; }
    if (rr[0] !== sys[t]) { diff++; out.push('  ECART systemes ' + lot + ' kp' + kp + ' arr' + arr + ' ' + t + ' : W27 ' + sys[t] + ' vs ref ' + rr[0]); }
    for (let k = 1; k < rr.length; k++) { const a = (cnt[t] && cnt[t][k]) || 0, b = rr[k]; nCmp++; tot += b; if (a !== b) { diff++; if (diff <= 6) out.push('  ECART ' + lot + ' kp' + kp + ' arr' + arr + ' ' + t + ' v' + k + ' : W27 ' + a + ' vs ref ' + b); } } }
  out.push(lot + ' kp' + kp + (arr !== '' ? ' arr' + arr : '') + ' : ' + texts.length + ' textes, ' + nCmp + ' comptes (+ nombres de systemes), ' + tot + ' coherents (reference), ecarts ' + diff + ' -> ' + (diff === 0 ? 'IDENTIQUE' : 'ECART'));
}
fs.appendFileSync('regression27d_out.txt', new Date().toISOString() + '\n' + out.join('\n') + '\n'); console.log(out.join('\n'));
