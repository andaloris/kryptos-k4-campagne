'use strict';
// synth28.js (W28-A) : synthese par jeu des lots lot21 (gr, rk) a partir de res/<tag>_j<jeu>_resume.txt, _textes.tsv, _k4cells.tsv (K4 non relu ailleurs).
// Usage : node synth28.js <gr|rk> > res/synth_<gr|rk>.tsv      ; sortie TSV par jeu : K4 coherent, v max K4, v>=6 K4, melanges (min-moy-max), v max des melanges, cellules K4 absentes du jeu 0, ALERTE, verdict.
const fs = require('fs'), path = require('path');
const src = process.argv[2]; const R = path.join(__dirname, 'res');
const rd = (f) => fs.readFileSync(path.join(R, f), 'utf8');
const cellsOf = (j) => new Set(rd(src + '_j' + j + '_k4cells.tsv').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t').slice(0, 5).join('|')));
const base = cellsOf(0);
console.log(['jeu', 'K4_coherentes', 'K4_vmax', 'K4_v>=6', 'melanges_min', 'melanges_moy', 'melanges_max', 'melanges_vmax', 'K4_cellules_absentes_du_jeu0', 'K4_lecture_directe_max', 'ALERTE', 'verdict'].join('\t'));
let alerts = 0, newTot = 0, lectAl = 0;
for (let j = 0; j <= 24; j++) {
  const tx = rd(src + '_j' + j + '_textes.tsv').split('\n').filter(Boolean).slice(1).map((l) => l.split('\t')); const vmaxOf = (r) => { let m = -1; for (let v = 0; v <= 13; v++) if (+r[2 + v] > 0) m = v; return m; };
  const k4 = tx[0], ms = tx.slice(1, 21); const coh = ms.map((r) => +r[1]); const vK = vmaxOf(k4), vS = Math.max(...ms.map(vmaxOf)); const v6 = k4.slice(8, 16).reduce((a, b) => a + (+b), 0);
  const res = rd(src + '_j' + j + '_resume.txt'); const al = /ALERTES[^:]*: (\d+)/.exec(res); const nal = al ? +al[1] : 0; const cs = cellsOf(j); let nn = 0; for (const c of cs) if (!base.has(c)) nn++; newTot += j > 0 ? nn : 0;
  const lec = /K4 (\d+) lectures, meilleure ([-\d.]+)/.exec(res); const bestMel = /meilleur melange ([-\d.]+)/.exec(res); const lectAlerte = lec && bestMel && +lec[2] > -5.2 && +lec[2] > +bestMel[1] + 0.3;
  const alerte = nal > 0 || lectAlerte; if (alerte) alerts++; const verdict = alerte ? 'ALERTE' : (vK >= 6 ? 'CURIOSITE (un melange fait autant ?)' : (k4[1] === '0' ? 'MORT' : 'NON DISCRIMINANT (K4 coherent seulement a v < 6)'));
  console.log([j, k4[1], vK, v6, Math.min(...coh), (coh.reduce((a, b) => a + b, 0) / 20).toFixed(1), Math.max(...coh), vS, j === 0 ? 0 : nn, lec ? lec[2] : '-', alerte ? 'OUI' : 'non', verdict].join('\t'));
}
console.error(src + ' : jeux en ALERTE ' + alerts + ' ; cellules K4 nouvelles (absentes du jeu 0) cumulees sur les 24 jeux ' + newTot);
