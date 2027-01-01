// W21-A analyse21.js : DEPOUILLEMENT des passes decalees (aucun calcul de cryptanalyse). Lit res/k4_<lot>*_comptes.tsv (A3, A4 : lot, jeu, texte, verifs, coherents) et res/k4_<lot>_cnt.tsv + _hits.tsv (B6, G3, G4 : id, jeu, lot, essais, v1..v24),
// et ecrit, par lot et par jeu : le TSV « texte, verifications, nombre de systemes coherents » (res/tsv21_<lot>_j<jeu>.tsv), la liste des systemes coherents testables de K4 (res/k4_testables21_<lot>_j<jeu>.tsv),
// et analyse21.txt : (a) par niveau v >= 6 : K4 | melanges min/moy/max | rang | melanges egaux ; (b) criteres MORT / ALERTE (a) K4 >= 8 verifications la ou aucun melange n'atteint ce niveau ; (c) lecture directe (>= 30 fenetres, > -5,2 ET 0,3 au-dessus du meilleur melange).
// Usage : node analyse21.js [prefixe de dossier = res/k4_] [sortie = analyse21.txt]     Un ex aequo compte pour le melange.
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, R = path.join(D, 'res'), PRE = process.argv[2] || 'k4_', OUTN = process.argv[3] || 'analyse21.txt';
const rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')) : null;
const out = [];
const tn = id => id === 'K4' || id === '0' ? 0 : (/^M(\d+)$/.test(id) ? +id.slice(1) : +id);
function analyse(lot, jeu, C, lect, minLect, getLect) {
  // C[t][v] = nb coherents (t = 0 pour K4, 1..20) ; lect : lignes de lecture
  const get = (t, v) => (C[t] || {})[v] || 0;
  let tsv = 'texte\tverifications\tsystemes_coherents\n'; for (let t = 0; t <= 20; t++) for (const v of Object.keys(C[t] || {}).map(Number).sort((a, b) => a - b)) tsv += (t === 0 ? 'K4' : 'M' + String(t).padStart(2, '0')) + '\t' + v + '\t' + C[t][v] + '\n';
  fs.writeFileSync(path.join(R, 'tsv21_' + lot + '_j' + jeu + '.tsv'), tsv);
  out.push('== ' + lot + ' jeu ' + jeu + ' : systemes coherents par niveau v >= 6, K4 | melanges min / moy / max | rang de K4 (1 + melanges strictement au-dessus) | melanges egaux');
  let k4t = 0, alerte8 = [], kmax = 0, mmax = 0, above = 0;
  for (let v = 6; v <= 24; v++) {
    const k4 = get(0, v), m = []; for (let t = 1; t <= 20; t++) m.push(get(t, v));
    k4t += k4; if (k4) kmax = Math.max(kmax, v); if (m.some(x => x)) mmax = Math.max(mmax, v);
    if (!k4 && !m.some(x => x)) continue;
    const ab = m.filter(x => x > k4).length, eg = m.filter(x => x === k4).length, mx = Math.max(...m);
    if (k4 > mx) above++;
    out.push('  v=' + v + ' : K4 ' + k4 + ' | ' + Math.min(...m) + ' / ' + (m.reduce((a, b) => a + b, 0) / 20).toFixed(1) + ' / ' + mx + ' | rang ' + (1 + ab) + '/21 | egaux ' + eg);
  }
  for (let v = 8; v <= 24; v++) { const k4 = get(0, v); if (!k4) continue; let melGe = 0; for (let t = 1; t <= 20; t++) { let s = 0; for (let w = v; w <= 24; w++) s += get(t, w); if (s) melGe++; } if (melGe === 0) alerte8.push('v=' + v + ' (K4 ' + k4 + ')'); }
  out.push('  K4 : systemes coherents testables (v >= 6) ' + k4t + ' ; niveau maximal K4 ' + kmax + ', melanges ' + mmax + ' ; niveaux ou K4 depasse strictement tous les melanges : ' + above);
  out.push('  Critere MORT : ' + (k4t === 0 ? 'K4 sans systeme coherent testable -> MORT' : (above === 0 ? 'K4 a des systemes testables mais jamais plus que le meilleur melange a un niveau -> MORT (pas plus que le hasard)' : 'K4 au-dessus de tous les melanges a ' + above + ' niveau(x) : PAS MORT, voir detail')));
  out.push('  Critere ALERTE (a) K4 >= 8 verifications la ou aucun melange n\'atteint ce niveau ou plus : ' + (alerte8.length ? alerte8.join(' ; ') : 'non'));
  // lecture
  const best = {}; for (const r of lect) { const t = r.t, n = r.n, moy = r.moy; if (r.v < minLect || n < 30 || moy === null) continue; if (best[t] === undefined || moy > best[t].moy) best[t] = r; }
  const b4 = best[0]; let bm = null; for (let t = 1; t <= 20; t++) if (best[t] && (bm === null || best[t].moy > bm)) bm = best[t].moy;
  out.push('  Lecture (systemes coherents a v >= ' + minLect + ', >= 30 fenetres hors mots connus) : K4 ' + (b4 ? b4.moy.toFixed(2) + ' (' + b4.n + ' fenetres, ' + b4.desc + ')' : 'aucune') + ' ; meilleur melange ' + (bm === null ? 'aucune' : bm.toFixed(2)) + ' ; systemes lus (tous textes) ' + lect.filter(r => r.v >= minLect).length);
  out.push('  Critere ALERTE (b) lecture : ' + (b4 && b4.moy > -5.2 && (bm === null || b4.moy >= bm + 0.3) ? 'DECLENCHE' : 'non declenche'));
  out.push('');
  return { k4t, alerte8, kmax, mmax };
}
const verdicts = [];
for (const lot of ['A3', 'A4']) {
  const files = lot === 'A3' ? [PRE + 'A3'] : [PRE + 'A4_j25', PRE + 'A4_j26'];
  const byJeu = {}, lectJ = {};
  for (const f of files) {
    const cc = rd(path.join(R, f + '_comptes.tsv')); if (!cc) { out.push('== ' + lot + ' : sortie absente (' + f + ')'); continue; }
    for (const r of cc.slice(1)) { const j = +r[1], t = +r[2], v = +r[3], n = +r[4]; (byJeu[j] = byJeu[j] || {}); (byJeu[j][t] = byJeu[j][t] || {})[v] = n; }
    const ll = rd(path.join(R, f + '_lectures.tsv')) || [];
    for (const r of ll.slice(1)) { const j = +r[1]; (lectJ[j] = lectJ[j] || []).push({ t: +r[2], v: +r[8], n: +r[10], moy: r[11] === '' ? null : +r[11], desc: 'couple (' + r[3] + ',' + r[4] + ') ' + r[5] + ' flux ' + r[6] + ' sg ' + r[7] }); }
    // systemes coherents testables de K4 (lectures a v >= 6)
    for (const j of Object.keys(lectJ)) { const k4l = lectJ[j].filter(r => r.t === 0 && r.v >= 6); fs.writeFileSync(path.join(R, 'k4_testables21_' + lot + '_j' + j + '.tsv'), 'couple_param_flux\tverifs\tfenetres\tmoyenne\n' + k4l.map(r => r.desc + '\t' + r.v + '\t' + r.n + '\t' + r.moy).join('\n') + '\n'); }
  }
  for (const j of Object.keys(byJeu).map(Number).sort((a, b) => a - b)) verdicts.push([lot, j, analyse(lot, j, byJeu[j], lectJ[j] || [], 4, null)]);
}
for (const lot of ['B6', 'G3', 'G4']) {
  const cnt = rd(path.join(R, PRE + lot + '_cnt.tsv')); if (!cnt) { out.push('== ' + lot + ' : sortie absente'); continue; }
  const byJeu = {}; for (const r of cnt) { const j = +r[1], t = tn(r[0]); (byJeu[j] = byJeu[j] || {}); byJeu[j][t] = {}; for (let v = 1; v <= 24; v++) if (+r[3 + v]) byJeu[j][t][v] = +r[3 + v]; }
  const hits = rd(path.join(R, PRE + lot + '_hits.tsv')) || []; const lectJ = {};
  for (const r of hits) { const j = +r[1]; (lectJ[j] = lectJ[j] || []).push({ t: tn(r[0]), v: +r[8], n: +r[12], moy: r[13] === '' ? null : +r[13], desc: r[3] + ' ' + r[4] + ' ' + r[5] + ' ' + r[6] + ' p' + r[7] + ' fixees ' + r[9] + ' connues justes ' + r[11] + '/' + r[10] }); }
  for (const j of Object.keys(byJeu).map(Number).sort((a, b) => a - b)) {
    const k4l = (lectJ[j] || []).filter(r => r.t === 0); fs.writeFileSync(path.join(R, 'k4_testables21_' + lot + '_j' + j + '.tsv'), 'systeme\tverifs\tfenetres\tmoyenne\n' + k4l.map(r => r.desc + '\t' + r.v + '\t' + r.n + '\t' + r.moy).join('\n') + '\n');
    verdicts.push([lot, j, analyse(lot, j, byJeu[j], lectJ[j] || [], 6, null)]);
  }
}
fs.writeFileSync(path.join(D, OUTN), out.join('\n') + '\n'); console.log(out.join('\n'));
