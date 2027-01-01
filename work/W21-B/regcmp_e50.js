'use strict';
// regcmp_e50.js (W21-B) : compare res/reg_rk_types.tsv (programme W21-B, fenetres, textes W6-F) aux comptes d'origine work/W14-M/res/lot2_resume.tsv et lot2_hist.tsv. Usage : node regcmp_e50.js > regcmp_e50_out.txt
const fs = require('fs');
const o = fs.readFileSync('../W14-M/res/lot2_resume.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map((l) => l.split('\t'));
const n = fs.readFileSync('res/reg_rk_types.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map((l) => l.split('\t'));
let bad = 0, tot = 0;
for (let i = 0; i < o.length; i++) {
  const a = o[i], b = n[i]; const ka = a[0][0], kb = b[0];
  // origine : type, p, cellules, testables, mortes, K4coh, K4coh_test, K4>=6, alertes, rangs(2), min, moy, max
  const A = [ka, a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[11], a[12], a[13]], B = [kb, b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], String(Math.round(+b[10])), b[11]];
  tot++; if (A.join('|') !== B.join('|')) { bad++; console.log('ECART ligne ' + i + ' origine ' + A.join(',') + ' nouveau ' + B.join(',')); }
}
console.log('lignes comparees ' + tot + ' ; ecarts ' + bad);
// histogrammes : somme des verifications par texte sur les 28 (type, p) de lot2_hist.tsv (K4 ; somme des 20 melanges) contre res/reg_rk_textes.tsv
const h = fs.readFileSync('../W14-M/res/lot2_hist.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map((l) => l.split('\t'));
const hk = new Array(9).fill(0), hs = new Array(9).fill(0); for (const r of h) { hk[+r[2]] += +r[3]; hs[+r[2]] += +r[4]; }
const t = fs.readFileSync('res/reg_rk_textes.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map((l) => l.split('\t'));
const nk = new Array(9).fill(0), ns = new Array(9).fill(0);
t.forEach((r, i) => { for (let b = 0; b < 9; b++) { const v = b < 8 ? +r[2 + b] : r.slice(2 + 8, 2 + 14).reduce((a, x) => a + (+x), 0); if (i === 0) nk[b] += v; else ns[b] += v; } });
const ok = hk.join() === nk.join() && hs.join() === ns.join();
console.log('histogramme K4 origine ' + hk.join(' ') + ' | nouveau ' + nk.join(' ') + '\nhistogramme melanges (somme) origine ' + hs.join(' ') + ' | nouveau ' + ns.join(' ') + ' => ' + (ok ? 'IDENTIQUE' : 'ECART'));
