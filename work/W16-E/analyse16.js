// W16-E analyse16.js : comptes NOUVEAUX (couples avec une periode > 26) = passe 2-52 (rb_<fam>_cnt.tsv) moins passe 2-26 (ra_<fam>_cnt.tsv), jeu de base, K4 contre 20 melanges ;
//   lectures des couples nouveaux d'apres rb_<fam>_cand.tsv (lignes ecrites si h >= 4 ou note >= -5.8) ; liste des systemes de K4 a h >= 5 (rk_<fam>_cand.tsv, option tout).
// Usage : node analyse16.js > analyse16.txt
'use strict';
const fs = require('fs'); const W5 = process.argv[2] === 'w5c'; const fams = W5 ? ['w5c'] : ['route', 'rail', 'rot']; // argument w5c : famille W5-C, passe 2-26 = ../W15-R/reg_cnt.tsv, sortie analyse16_w5c.txt, sans liste rk
const rd = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'));
const cnt = { all: {}, old: {} };
function acc(file, dst) { for (const [t, , , h, n] of rd(file)) { dst[t] = dst[t] || new Array(26).fill(0); dst[t][+h] += +n; } }
const nw = {}; const out = [];
for (const f of fams) { const A = {}, B = {}; acc(W5 ? '../W15-R/reg_cnt.tsv' : 'ra_' + f + '_cnt.tsv', A); acc('rb_' + f + '_cnt.tsv', B); nw[f] = {}; for (const t in B) { nw[f][t] = B[t].map((x, h) => h === 0 ? 0 : x - (A[t] || [])[h]); } }
nw.tout = {}; for (const f of fams) for (const t in nw[f]) { nw.tout[t] = nw.tout[t] || new Array(26).fill(0); nw[f][t].forEach((x, h) => nw.tout[t][h] += x); }
for (const f of [...fams, 'tout']) {
  const T = Object.keys(nw[f]); const o = T.filter(t => t !== 'K4'); out.push('\n== ' + f + ' : couples NOUVEAUX, jeu de base, tous flux ==');
  out.push('h\tK4\tmelanges min..max (moyenne)\trang K4 (1 = plus haut)\tcumul h>=k : K4\tmelanges min..max\tnb melanges >= K4\trang cumul');
  for (let h = 1; h <= 25; h++) { const v = t => nw[f][t][h]; const cu = t => nw[f][t].slice(h).reduce((a, b) => a + b, 0); const a = o.map(v), c = o.map(cu); if (v('K4') === 0 && Math.max(...a) === 0 && cu('K4') === 0 && Math.max(...c) === 0) continue;
    out.push(h + '\t' + v('K4') + '\t' + Math.min(...a) + '..' + Math.max(...a) + ' (' + (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) + ')\t' + (1 + o.filter(t => v(t) > v('K4')).length) + '/21\t' + cu('K4') + '\t' + Math.min(...c) + '..' + Math.max(...c) + '\t' + c.filter(x => x >= cu('K4')).length + '\t' + (1 + o.filter(t => cu(t) > cu('K4')).length) + '/21'); }
}
// lectures des couples nouveaux
out.push('\n== lectures directes hors mots connus, couples NOUVEAUX (lignes ecrites : h>=4 ou note >= -5.8 ; note -99 = < 30 fenetres) ==');
const best = {}; let nal = 0;
for (const f of fams) for (const c of rd('rb_' + f + '_cand.tsv')) { if (+c[3] <= 26 && +c[4] <= 26) continue; const t = c[0], note = +c[7]; if (!best[t] || note > best[t].n) best[t] = { n: note, d: f + ' ' + c[2] + ' p1=' + c[3] + ' p2=' + c[4] + ' h=' + c[5] + ' ' + c[13] }; }
const mel = Object.keys(best).filter(t => t !== 'K4').map(t => best[t].n); const mx = mel.length ? Math.max(...mel) : -99;
out.push('K4 meilleure note ecrite : ' + (best.K4 ? best.K4.n.toFixed(3) + ' [' + best.K4.d + ']' : 'aucune >= -5.8 ni a h>=4 avec >= 30 fenetres') + ' ; meilleur melange : ' + mx.toFixed(3) + ' ; (seuil alerte -5,2 et +0,3 sur le meilleur melange)');
out.push(best.K4 && best.K4.n > -5.2 && best.K4.n > mx + 0.3 ? 'ALERTE' : 'Aucune alerte.');
// systemes K4 a h >= 5
out.push('\n== systemes de K4 a h >= 5 (couples nouveaux ET anciens, marques) ==');
for (const f of W5 ? [] : fams) for (const c of rd('rk_' + f + '_cand.tsv')) { if (+c[5] < 5) continue; const nouveau = +c[3] > 26 || +c[4] > 26; const mem = (c[15] || '').split(' ; ').filter(x => x).map(e => e.split('|')); const pl = mem.length ? mem[0][1] : '';
  out.push((nouveau ? 'NOUVEAU' : 'ancien ') + '\t' + f + '\t' + c[2] + '\tp1=' + c[3] + ' p2=' + c[4] + '\th=' + c[5] + '\tfixees=' + c[10] + '\tfenetres=' + c[6] + '\tnote=' + c[7] + '\t' + c[13] + '\t' + pl); }
fs.writeFileSync(W5 ? 'analyse16_w5c.txt' : 'analyse16.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
