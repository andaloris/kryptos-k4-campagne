// W9-A : synthese de la passe K4 + 20 melanges (res/). Par modele : structures, structures testables (lfp >= 4), coincidences
//   distinctes testables de K4 et des melanges (base / retrait / delta), rang de K4 sur 21, taux de melanges ayant au moins une
//   coincidence, taux de coherence des systemes non testables (echantillon), meilleure note de clair fixe, alertes (note >= -5,2).
// Entrees : res/<M>_s<k>_{cnt,info,hits}.tsv, tem/verif.txt.  Sorties : analyse.txt, resultats.md (tableau).  Date : 16/12/2026.
// Lancer : node analyse9.js
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, 'res');
const LABEL = { M1: '{V,G}', M2: '{V,W}', M3: '{V,GRID}', M4: '{V,N}', M5: '{G,G}', M6: '{G,W}', M7: '{G,N}', M8: '{G,AP}', M9: '{AP,AP}', M10: '{AP,W}', M11: '{AP,GRID}', M12: '{AP,N}', M13: '{AC,W}', M14: '{AC,GRID}' };
const lines = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')) : [];
const ver = fs.existsSync(path.join(__dirname, 'tem', 'verif.txt')) ? fs.readFileSync(path.join(__dirname, 'tem', 'verif.txt'), 'utf8') : '';
const stat = (a) => 'moy ' + (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) + ' [' + Math.min(...a) + '-' + Math.max(...a) + ']';
let out = '', md = '| modele | structures (testables) | essais (struct x 4 alph x 27 jeux) | K4 coincidences (base/retr/delta) | melanges moy [min-max] | rang K4 /21 | melanges avec >=1 | non testables : K4 / melanges coherents | meilleur clair fixe K4 / melanges | temoins | etat |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
const summary = {}; const alerts = [];
for (const M of Object.keys(LABEL)) {
  const files = fs.readdirSync(R).filter(f => f.startsWith(M + '_s') && f.endsWith('_cnt.tsv'));
  if (!files.length) { out += M + ' : pas de resultat\n'; continue; }
  const per = Array.from({ length: 21 }, () => ({ b: 0, r: 0, d: 0, samp: 0, coh: 0, best: -99, bestK: '' }));
  for (const f of files) for (const c of lines(path.join(R, f))) { const i = c[0] === 'K4' ? 0 : +c[0].slice(3); const p = per[i]; p.b += +c[3]; p.r += +c[4]; p.d += +c[5]; p.samp += +c[6]; p.coh += +c[7]; if (+c[9] > p.best) { p.best = +c[9]; p.bestK = c[10]; } }
  let ntot = 0, nfr = 0, ntest0 = 0, ntestAny = 0, nsamp = '';
  for (const f of fs.readdirSync(R).filter(f => f.startsWith(M + '_s') && f.endsWith('_info.txt'))) for (const l of fs.readFileSync(path.join(R, f), 'utf8').split('\n').filter(Boolean)) {
    const g = (k) => +(new RegExp(k + ' (\\d+)').exec(l) || [0, 0])[1]; ntot = g('structures_total'); nfr += g('structures_du_fragment'); ntest0 += g('testables_base'); ntestAny += g('testables_base_ou_delta'); }
  const tot = per.map(p => p.b + p.r + p.d);
  const k4 = tot[0], mel = tot.slice(1), rank = 1 + mel.filter(v => v > k4).length, ties = mel.filter(v => v === k4).length;
  const nz = mel.filter(v => v > 0).length;
  const cohK = per[0].samp ? per[0].coh / per[0].samp : NaN, cohM = per.slice(1).map(p => p.samp ? p.coh / p.samp : NaN);
  const cohMm = cohM.reduce((x, y) => x + y, 0) / cohM.length;
  const bests = per.slice(1).map(p => p.best).filter(v => v > -90);
  out += '== ' + M + ' ' + LABEL[M] + ' : structures ' + ntot + ' (balayees ' + nfr + '), testables lfp>=4 : base ' + ntest0 + ', base ou delta ' + ntestAny + '\n';
  out += '   coincidences distinctes testables : K4 ' + k4 + ' (base ' + per[0].b + ', retrait ' + per[0].r + ', delta ' + per[0].d + ') ; melanges ' + stat(mel) + ' ; rang K4 ' + rank + ' (ex aequo ' + ties + ') ; melanges avec au moins une : ' + nz + '/20\n';
  out += '   (base seule) K4 ' + per[0].b + ' ; melanges ' + stat(per.slice(1).map(p => p.b)) + '\n';
  out += '   non testables (evaluations) : coherents K4 ' + (per[0].coh) + '/' + per[0].samp + ' = ' + (100 * cohK).toFixed(1) + ' % ; melanges ' + (100 * cohMm).toFixed(1) + ' % en moyenne\n';
  out += '   meilleur clair fixe : K4 ' + (per[0].best > -90 ? per[0].best.toFixed(2) + ' [' + per[0].bestK + ']' : 'aucun') + ' ; melanges ' + (bests.length ? Math.min(...bests).toFixed(2) + ' a ' + Math.max(...bests).toFixed(2) + ' (' + bests.length + ' avec un clair fixe)' : 'aucun') + '\n';
  for (const f of fs.readdirSync(R).filter(f => f.startsWith(M + '_s') && f.endsWith('_hits.tsv'))) for (const h of lines(path.join(R, f))) if (h[0] === 'K4' && h[7] && +h[7] >= -5.2) alerts.push(h.join(' | '));
  const tm = ver.split('\n').filter(l => l.includes('(' + M + ')')); const tmOk = tm.filter(l => l.includes('RETROUVE')).length;
  summary[M] = { ntot, ntestAny, k4, mel, rank, nz, cohK, cohMm, tm: tmOk + '/' + tm.length, b4: per[0].b, bestK4: per[0].best, bests };
  md += `| ${M} ${LABEL[M]} | ${ntot} (${ntestAny}) | ${(ntot * 4 * 27).toExponential(2)} | ${k4} (${per[0].b}/${per[0].r}/${per[0].d}) | ${stat(mel)} | ${rank} (=${ties}) | ${nz}/20 | ${(100 * cohK).toFixed(0)} % / ${(100 * cohMm).toFixed(0)} % | ${per[0].best > -90 ? per[0].best.toFixed(2) : '-'} / ${bests.length ? Math.max(...bests).toFixed(2) : '-'} | ${tmOk}/${tm.length} | A_REMPLIR |\n`;
}
out += '\nALERTES K4 (clair fixe, note >= -5,2) : ' + alerts.length + '\n' + alerts.slice(0, 10).join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'analyse.txt'), out); fs.writeFileSync(path.join(__dirname, 'resultats_brut.md'), md); console.log(out);
