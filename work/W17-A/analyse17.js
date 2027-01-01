// W17-A analyse17.js : DEPOUILLEMENT des passes (res/k4_<lot>_*.tsv). Aucun calcul de cryptanalyse : tableaux, rangs de K4 sur 21, criteres d'alerte du plan.
// Usage : node analyse17.js [prefixe_dossier=res/k4]   Sortie : analyse17.txt
// Pour chaque lot : (a) jeu de base : par niveau de verifications, comptes K4, melanges (min / moyenne / max), rang de K4 (1 + melanges strictement au-dessus ;
//   « ex aequo » = nombre de melanges egaux) ; (b) niveau maximal atteint par K4 et par chaque melange, pour tous les jeux ; (c) criteres : MORT (aucun systeme coherent
//   testable >= 6 pour K4 au jeu de base), ALERTE (K4 >= 8 verifications alors qu'aucun melange n'atteint ce niveau dans le lot ; ou lecture directe hors mots connus
//   >= 30 fenetres, moyenne > -5,2 et >= 0,3 au-dessus du meilleur melange).
'use strict';
const fs = require('fs'), path = require('path');
const d = __dirname, pre = process.argv[2] || 'res/k4';
const lots = ['A1', 'A2', 'A3', 'A4'];
const rd = f => fs.existsSync(path.join(d, f)) ? fs.readFileSync(path.join(d, f), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')) : [];
const out = [];
for (const lot of lots) {
  const comptes = rd(pre + '_' + lot + '_comptes.tsv'), sysT = rd(pre + '_' + lot + '_systemes.tsv'), lect = rd(pre + '_' + lot + '_lectures.tsv');
  if (!comptes.length && !sysT.length) { out.push('== ' + lot + ' : aucune sortie'); continue; }
  const sets = [...new Set(sysT.map(r => +r[1]))].sort((a, b) => a - b);
  const nSys = {}; for (const r of sysT) nSys[r[1]] = +r[3];
  const C = {}; // C[jeu][texte][k]
  for (const r of comptes) { const [, j, t, k, n] = r.map(Number); (C[j] = C[j] || {}); (C[j][t] = C[j][t] || {}); C[j][t][k] = n; }
  const get = (j, t, k) => ((C[j] || {})[t] || {})[k] || 0;
  out.push('== ' + lot + ' : jeux ' + sets.length + ' ; systemes testes par texte et par jeu (base) ' + nSys[0] + ' ; total sur les jeux x 21 textes ' + Object.values(nSys).reduce((a, b) => a + b, 0) * 21);
  out.push('(a) jeu de base, par niveau de verifications k : K4 | melanges min/moy/max | rang K4 (1+nb melanges strictement au-dessus) | melanges egaux a K4');
  for (let k = 1; k <= 14; k++) {
    const k4 = get(0, 0, k), m = []; for (let t = 1; t <= 20; t++) m.push(get(0, t, k));
    if (!k4 && !m.some(x => x)) continue;
    const above = m.filter(x => x > k4).length, egal = m.filter(x => x === k4).length;
    out.push('  k=' + k + ' : K4 ' + k4 + ' | ' + Math.min(...m) + ' / ' + (m.reduce((a, b) => a + b, 0) / 20).toFixed(1) + ' / ' + Math.max(...m) + ' | rang ' + (1 + above) + '/21 | egaux ' + egal);
  }
  // niveau maximal par texte et par jeu
  const maxLvl = (j, t) => { let mx = 0; for (const k of Object.keys((C[j] || {})[t] || {})) mx = Math.max(mx, +k); return mx; };
  out.push('(b) niveau maximal de verifications d\'un systeme coherent : K4 | melanges (max sur 20) | nb de melanges au niveau de K4 ou plus, par jeu');
  const lines = [];
  for (const j of sets) { const k4 = maxLvl(j, 0); let mm = 0, ge = 0; for (let t = 1; t <= 20; t++) { const v = maxLvl(j, t); mm = Math.max(mm, v); if (v >= k4) ge++; } lines.push(j + ':' + k4 + '|' + mm + '|' + ge); }
  out.push('  ' + lines.join('  '));
  const k4base = maxLvl(0, 0); let testable = 0; for (let k = 6; k <= 25; k++) testable += get(0, 0, k);
  let mmBase = 0; for (let t = 1; t <= 20; t++) mmBase = Math.max(mmBase, maxLvl(0, t));
  let testSets = []; for (const j of sets) { let n = 0; for (let k = 6; k <= 25; k++) n += get(j, 0, k); if (n) testSets.push(j + ':' + n); }
  out.push('(c) K4 jeu de base : systemes coherents a >= 6 verifications : ' + testable + ' (niveau max ' + k4base + ', melanges max ' + mmBase + ') -> ' + (testable === 0 ? 'MORT sur le critere de la consigne' : 'PAS mort : voir detail'));
  out.push('    K4, jeux (hors base) avec systemes coherents a >= 6 : ' + (testSets.filter(s => !s.startsWith('0:')).join(' ') || 'aucun'));
  // alerte 8+
  let al8 = []; for (const j of sets) { let k4n = 0; for (let k = 8; k <= 25; k++) k4n += get(j, 0, k); let mel = 0; for (let t = 1; t <= 20; t++) for (let k = 8; k <= 25; k++) mel += get(j, t, k); if (k4n > 0) al8.push('jeu ' + j + ' : K4 ' + k4n + ' systemes a >= 8, melanges ' + mel); }
  out.push('    Critere ALERTE (a) K4 a >= 8 verifications : ' + (al8.length ? al8.join(' ; ') : 'aucun systeme de K4 a >= 8 sur les ' + sets.length + ' jeux'));
  // lectures
  const best = {}; // texte -> meilleur [moy, n, ligne]
  let nLect4 = 0;
  for (const r of lect) {
    const t = +r[2], n = +r[10], moy = r[11] === '' ? null : +r[11]; if (+r[1] !== 0) continue;
    nLect4++;
    if (n >= 30 && moy !== null && (!best[t] || moy > best[t][0])) best[t] = [moy, n, r];
  }
  const b4 = best[0]; let bm = null; for (let t = 1; t <= 20; t++) if (best[t] && (bm === null || best[t][0] > bm)) bm = best[t][0];
  out.push('    Lectures (jeu de base, systemes coherents a >= 4 verifications, au moins 30 fenetres) : K4 ' + (b4 ? b4[0].toFixed(2) + ' (' + b4[1] + ' fenetres, ' + b4[2][3] + ',' + b4[2][4] + ' ' + b4[2][5] + ')' : 'aucune lecture >= 30 fenetres') + ' ; meilleur melange ' + (bm === null ? 'aucune' : bm.toFixed(2)) + ' ; systemes lus (tous textes) ' + nLect4);
  const alert2 = b4 && b4[0] > -5.2 && (bm === null || b4[0] >= bm + 0.3);
  out.push('    Critere ALERTE (b) lecture : ' + (alert2 ? 'DECLENCHE' : 'non declenche'));
  // K4 lectures tous jeux : meilleure
  let bestAll = null; for (const r of lect) { if (+r[2] !== 0) continue; const n = +r[10], moy = r[11] === '' ? null : +r[11]; if (n >= 30 && moy !== null && (!bestAll || moy > bestAll[0])) bestAll = [moy, n, r]; }
  let bmAll = null; for (const r of lect) { if (+r[2] === 0) continue; const n = +r[10], moy = r[11] === '' ? null : +r[11]; if (n >= 30 && moy !== null && (bmAll === null || moy > bmAll)) bmAll = moy; }
  out.push('    Lectures sur les 25 jeux : K4 ' + (bestAll ? bestAll[0].toFixed(2) + ' (jeu ' + bestAll[2][1] + ', ' + bestAll[2][3] + ',' + bestAll[2][4] + ' ' + bestAll[2][5] + ', verifs ' + bestAll[2][8] + ')' : 'aucune') + ' ; meilleur melange ' + (bmAll === null ? 'aucune' : bmAll.toFixed(2)));
  out.push('');
}
fs.writeFileSync(path.join(d, 'analyse17.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
