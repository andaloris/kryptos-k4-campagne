// W9-C : synthese par modele de la passe K4 + 20 melanges (res/*_cnt.tsv, res/*_hits.tsv, res/*_info.txt).
// Pour chaque modele : coincidences testables de K4 (base / retrait / decalage), des melanges (moyenne [min-max], nombre avec >= 1), rang de K4 sur 21,
//   compte au seuil corrige (colonne "fort"), taux de coherence des structures non testables (echantillon), meilleur clair fixe (quadgrammes), lignes K4 les mieux notees.
// Lancer : node analyse9c.js [dossier=res] > analyse.txt     Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, process.argv[2] || 'res');
const MODELS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9'];
const LAB = { B1: '{G,GR}', B2: '{G,RK}', B3: '{AP,GR}', B4: '{AP,RK}', B5: '{GR,GR}', B6: '{GR,W}', B7: '{GR,GRID}', B8: '{RK,W}', B9: '{RK,GRID}' };
const rd = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean) : [];
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
let out = '';
for (const M of MODELS) {
  const cnt = {};  // ct -> somme sur fragments
  for (const f of fs.readdirSync(dir).filter(f => f.startsWith(M + '_s') && f.endsWith('_cnt.tsv'))) for (const l of rd(path.join(dir, f))) {
    const x = l.split('\t'); const c = cnt[x[0]] || (cnt[x[0]] = { base: 0, retrait: 0, delta: 0, samp: 0, sampCoh: 0, nfixed: 0, best: -99, bestK: '', strong: 0 });
    c.base += +x[3]; c.retrait += +x[4]; c.delta += +x[5]; c.samp += +x[6]; c.sampCoh += +x[7]; c.nfixed += +x[8]; c.strong += +(x[11] || 0);
    if (+x[9] > c.best) { c.best = +x[9]; c.bestK = x[10]; }
  }
  const names = Object.keys(cnt); if (!names.length) { out += M + ' ' + LAB[M] + ' : pas de resultat\n'; continue; }
  const k4 = cnt.K4, sh = names.filter(n => n !== 'K4').map(n => cnt[n]);
  const tot = (c) => c.base + c.retrait + c.delta;
  const rank = (fn) => { const v = fn(k4); return [1 + sh.filter(c => fn(c) > v).length, 1 + sh.filter(c => fn(c) >= v).length]; };
  const stat = (fn) => { const a = sh.map(fn); return mean(a).toFixed(1) + ' [' + Math.min(...a) + '-' + Math.max(...a) + '] ; >=1 : ' + a.filter(v => v > 0).length + '/' + a.length; };
  out += '== ' + M + ' ' + LAB[M] + ' ==\n';
  out += 'K4 : base ' + k4.base + ' retrait ' + k4.retrait + ' delta ' + k4.delta + ' (total ' + tot(k4) + ', fort ' + k4.strong + ')\n';
  out += 'melanges base : ' + stat(c => c.base) + '\n';
  out += 'melanges retrait : ' + stat(c => c.retrait) + '\n';
  out += 'melanges total : ' + stat(tot) + ' ; fort : ' + stat(c => c.strong) + '\n';
  out += 'rang K4 /21 (total) : ' + rank(tot).join(' (ex ') + ')' + '  base : ' + rank(c => c.base).join(' (ex ') + ')\n';
  if (k4.samp) out += 'non testables (echantillon) coherents : K4 ' + k4.sampCoh + '/' + k4.samp + ' (' + (100 * k4.sampCoh / k4.samp).toFixed(1) + ' %) ; melanges ' + (100 * mean(sh.map(c => c.sampCoh)) / mean(sh.map(c => c.samp) || [1])).toFixed(1) + ' %\n';
  out += 'clairs fixes : K4 ' + k4.nfixed + ' (meilleur ' + k4.best.toFixed(3) + ' ' + k4.bestK + ') ; melanges meilleur ' + Math.max(...sh.map(c => c.best)).toFixed(3) + '\n';
  const hits = []; for (const f of fs.readdirSync(dir).filter(f => f.startsWith(M + '_s') && f.endsWith('_hits.tsv'))) for (const l of rd(path.join(dir, f))) { const x = l.split('\t'); if (x[0] === 'K4') hits.push(x); }
  const isB5 = M === 'B5';
  const scoreOf = (x) => isB5 ? +x[8] : (x[8] === '' ? -99 : +x[8]);
  hits.sort((a, b) => scoreOf(b) - scoreOf(a));
  out += 'lignes K4 (' + hits.length + ') ; meilleures notes de clair : ' + hits.slice(0, 3).map(x => (x[8] || '-') + ' [' + x[2].slice(0, 40) + ' ' + x[3] + ' ' + x[5] + ']').join(' ; ') + '\n';
  const fixed = hits.filter(x => (isB5 ? true : x[9] && x[9].length === 97) && scoreOf(x) > -5.2);
  out += 'ALERTE (note > -5,2) : ' + fixed.length + (fixed.length ? ' -> ' + fixed.slice(0, 3).map(x => x.join(' ')).join(' / ') : '') + '\n';
  const info = rd(path.join(dir, M + '_s0_info.txt'))[0]; if (info) out += 'info : ' + info.slice(0, 400) + '\n';
  out += '\n';
}
console.log(out);
