// W23-C analyse23.js : DEPOUILLEMENT des passes (res/k4_<lot>_*.tsv). Aucun calcul de cryptanalyse : tableaux, rangs de K4 sur 21, criteres du plan.
// Usage : node analyse23.js   Sorties : analyse23.txt, k4_systemes_ge4.tsv (systemes coherents de K4 a >= 4 verifications, tous lots), tsv_<lot>.tsv (texte, verifs, systemes coherents : jeu de base)
'use strict';
const fs = require('fs'), path = require('path');
const d = __dirname, lots = ['C1', 'C2', 'C3', 'C4', 'C5'];
const rd = f => fs.existsSync(path.join(d, f)) ? fs.readFileSync(path.join(d, f), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t')) : [];
const out = [], k4list = ['lot\tjeu\tp1\tp2\tparam\tflux\tsigma\tverifs\tfixees\tfen_n\tfen_moy\tclair'];
for (const lot of lots) {
  const comptes = rd('res/k4_' + lot + '_comptes.tsv'), sysT = rd('res/k4_' + lot + '_systemes.tsv'), lect = rd('res/k4_' + lot + '_lectures.tsv'), mei = rd('res/k4_' + lot + '_meilleurs.tsv');
  if (!sysT.length) { out.push('== ' + lot + ' : aucune sortie'); continue; }
  const sets = [...new Set(sysT.map(r => +r[1]))].sort((a, b) => a - b), nSys = {}; for (const r of sysT) nSys[r[1]] = +r[3];
  const C = {}; for (const r of comptes) { const [, j, t, k, n] = r.map(Number); (C[j] = C[j] || {}); (C[j][t] = C[j][t] || {}); C[j][t][k] = n; }
  const get = (j, t, k) => ((C[j] || {})[t] || {})[k] || 0;
  out.push('== ' + lot + ' : jeux ' + sets.length + ' ; systemes testes par texte, jeu de base ' + nSys[0] + ' ; total sur les jeux x 21 textes ' + Object.values(nSys).reduce((a, b) => a + b, 0) * 21);
  out.push('(a) jeu de base, par niveau k de verifications : K4 | melanges min / moyenne / max | rang de K4 (1 + melanges strictement au-dessus) | melanges egaux a K4');
  const tsv = ['texte\tverifs\tcoherents'];
  for (let t = 0; t <= 20; t++) for (let k = 1; k <= 29; k++) if (get(0, t, k)) tsv.push([t, k, get(0, t, k)].join('\t'));
  fs.writeFileSync(path.join(d, 'res', 'tsv_' + lot + '.tsv'), tsv.join('\n') + '\n');
  for (let k = 1; k <= 20; k++) {
    const k4 = get(0, 0, k), m = []; for (let t = 1; t <= 20; t++) m.push(get(0, t, k));
    if (!k4 && !m.some(x => x)) continue;
    out.push('  k=' + k + ' : K4 ' + k4 + ' | ' + Math.min(...m) + ' / ' + (m.reduce((a, b) => a + b, 0) / 20).toFixed(1) + ' / ' + Math.max(...m) + ' | rang ' + (1 + m.filter(x => x > k4).length) + '/21 | egaux ' + m.filter(x => x === k4).length);
  }
  const maxLvl = (j, t) => { let mx = 0; for (const k of Object.keys((C[j] || {})[t] || {})) mx = Math.max(mx, +k); return mx; };
  out.push('(b) niveau maximal d\'un systeme coherent, par jeu : K4 | max des melanges | nb de melanges au niveau de K4 ou plus');
  out.push('  ' + sets.map(j => { const k4 = maxLvl(j, 0); let mm = 0, ge = 0; for (let t = 1; t <= 20; t++) { const v = maxLvl(j, t); mm = Math.max(mm, v); if (v >= k4) ge++; } return j + ':' + k4 + '|' + mm + '|' + ge; }).join('  '));
  let testable = 0; for (let k = 6; k <= 29; k++) testable += get(0, 0, k);
  const melT = []; for (let t = 1; t <= 20; t++) { let n = 0; for (let k = 6; k <= 29; k++) n += get(0, t, k); melT.push(n); }
  out.push('(c) jeu de base, systemes coherents a >= 6 verifications : K4 ' + testable + ' ; melanges min/moy/max ' + Math.min(...melT) + '/' + (melT.reduce((a, b) => a + b, 0) / 20).toFixed(2) + '/' + Math.max(...melT) + ' -> ' + (testable === 0 ? 'MORT (criterion de la consigne)' : 'PAS mort : voir detail'));
  const others = []; for (const j of sets) if (j !== 0) { let n = 0; for (let k = 6; k <= 29; k++) n += get(j, 0, k); if (n) others.push(j + ':' + n); }
  out.push('    K4, autres jeux (lettre retiree) avec systemes coherents a >= 6 : ' + (others.join(' ') || 'aucun'));
  { const mx = t => Math.max(...sets.map(j => maxLvl(j, t))), mxs = []; for (let t = 1; t <= 20; t++) mxs.push(mx(t)); const k4m = mx(0); out.push('(d) niveau maximal sur les ' + sets.length + ' jeux, par texte : K4 ' + k4m + ' | melanges ' + mxs.join(' ') + ' | melanges au niveau de K4 ou plus : ' + mxs.filter(v => v >= k4m).length + '/20'); let np = 0, nq = 0; for (const j of sets) for (let t = 1; t <= 20; t++) { if (maxLvl(j, t) >= 7) np++; } for (const j of sets) if (maxLvl(j, 0) >= 7) nq++; out.push('    couples (jeu, melange) a un systeme coherent >= 7 verifications : ' + np + '/' + 20 * sets.length + ' ; jeux ou K4 en a un : ' + nq + '/' + sets.length); }
  { const alb = []; for (let k = 6; k <= 29; k++) { const k4n = get(0, 0, k); let mel = 0; for (let t = 1; t <= 20; t++) mel += get(0, t, k); if (k4n > 0 && mel === 0) alb.push(k); } out.push('    ALERTE (a) jeu de base (K4 a un systeme coherent a un niveau >= 6 ou aucun melange n\'en a) : ' + (alb.length ? 'DECLENCHE niveaux ' + alb.join(',') : 'non')); }
  const al = []; for (const j of sets) for (let k = 6; k <= 29; k++) { const k4n = get(j, 0, k); let mel = 0; for (let t = 1; t <= 20; t++) mel += get(j, t, k); if (k4n > 0 && mel === 0) al.push('jeu ' + j + ' k=' + k + ' : K4 ' + k4n + ', melanges 0'); }
  out.push('    NOTE autres jeux (lettre retiree), hors critere de la consigne, voir (d) : ' + (al.length ? al.join(' ; ') : 'non'));
  const m0 = mei.find(r => +r[0] === 0); let bm = null, bmt = null; for (const r of mei) if (+r[0] > 0 && r[2] !== '' && (bm === null || +r[2] > bm)) { bm = +r[2]; bmt = r[0]; }
  out.push('    Lectures (jeu de base, systemes coherents a >= 4 verifications, >= 30 fenetres) : K4 ' + (m0 && m0[2] !== '' ? m0[2] + ' (' + m0[3] + ' fen., ' + m0[4] + ') sur ' + m0[1] + ' systemes lus' : 'aucune lecture >= 30 fenetres (' + (m0 ? m0[1] : 0) + ' systemes lus)') + ' ; meilleur melange ' + (bm === null ? 'aucune' : bm.toFixed(3) + ' (M' + bmt + ')'));
  const alB = m0 && m0[2] !== '' && +m0[2] > -5.2 && (bm === null || +m0[2] >= bm + 0.3);
  out.push('    ALERTE (b) (lecture > -5,2 et >= meilleur melange + 0,3) : ' + (alB ? 'DECLENCHE' : 'non'));
  const k4lines = lect.filter(r => +r[2] === 0 && +r[8] >= 4); let nk = 0; for (const r of k4lines) { k4list.push([r[0], r[1], r[3], r[4], r[5], 'f' + r[6], r[7], r[8], r[9], r[10], r[11], r[14]].join('\t')); nk++; }
  out.push('    Systemes coherents de K4 a >= 4 verifications (tous jeux) : ' + nk + ' (liste dans k4_systemes_ge4.tsv)');
  out.push('');
}
fs.writeFileSync(path.join(d, 'analyse23.txt'), out.join('\n') + '\n'); fs.writeFileSync(path.join(d, 'k4_systemes_ge4.tsv'), k4list.join('\n') + '\n'); console.log(out.join('\n'));
