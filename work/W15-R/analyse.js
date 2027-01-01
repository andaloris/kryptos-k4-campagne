// W15-R analyse.js (copie de work/W13-K/analyse.js ; seul changement : avec plusieurs prefixes, la meilleure lecture est le MAXIMUM, pas la derniere). Original : W13-K analyse.js : tableaux de comptes et de rangs a partir des sorties de w13k.exe.
// Role    : pour chaque jeu, comptes de systemes coherents par nombre de verifications h (tous flux), pour K4 et etendue des
//           melanges, rang de K4 (1 = le plus grand compte) parmi 21 textes, par h exact et cumule (h >= k) ; meilleures lectures.
// Usage   : node analyse.js <prefixe1[,prefixe2,...]> <sortie.txt> [jeux: ex 0 ou 0-26]
// Entrees : <prefixe>_cnt.tsv, <prefixe>_best.tsv, <prefixe>_lect.tsv (plusieurs prefixes : tranches de jeux), K4 = texte "K4".
'use strict';
const fs = require('fs'), path = require('path');
const pres = process.argv[2].split(','); const outf = process.argv[3]; let s0 = 0, s1 = 26;
if (process.argv[4]) { const a = process.argv[4].split('-').map(Number); s0 = a[0]; s1 = a.length > 1 ? a[1] : a[0]; }
const rd = f => fs.existsSync(path.join(__dirname, f)) ? fs.readFileSync(path.join(__dirname, f), 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t')) : [];
const cnt = {}; // cnt[set][text][h]
const texts = new Set();
for (const p of pres) for (const r of rd(p + '_cnt.tsv')) { const [t, s, f, h, n] = r; const set = +s; texts.add(t); ((cnt[set] = cnt[set] || {})[t] = cnt[set][t] || new Array(26).fill(0))[+h] += +n; }
const out = [];
const T = Array.from(texts); const others = T.filter(t => t !== 'K4');
out.push('Textes : ' + T.length + ' (K4 + ' + others.length + ' melanges). Comptes de systemes coherents (tous flux, tous couples de periodes, toutes transpositions).');
for (let set = s0; set <= s1; set++) {
  if (!cnt[set]) continue;
  out.push('\n== jeu ' + set + ' ==');
  out.push('h\tK4\tmelanges min..max (moyenne)\trang K4 (h exact)\tcumul h>=k : K4\tmelanges min..max\trang K4 (cumul)');
  for (let h = 1; h <= 25; h++) {
    const v = t => (cnt[set][t] || [])[h] || 0; const cum = t => { let s = 0; for (let q = h; q < 26; q++) s += (cnt[set][t] || [])[q] || 0; return s; };
    const k = v('K4'), arr = others.map(v), ck = cum('K4'), carr = others.map(cum);
    if (k === 0 && Math.max(...arr) === 0) continue;
    const rank = a => 1 + others.filter(t => a(t) > a('K4')).length; // 1 = K4 le plus haut (ex aequo : favorable aux melanges)
    out.push(h + '\t' + k + '\t' + Math.min(...arr) + '..' + Math.max(...arr) + ' (' + (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) + ')\t' + rank(v) + '/21\t' + ck + '\t' + Math.min(...carr) + '..' + Math.max(...carr) + '\t' + rank(cum) + '/21');
  }
  const trivial = (cnt[set]['K4'] || [])[0]; out.push('h=0 (toujours coherent, non informatif) : ' + trivial);
}
// resume compact par jeu
out.push("\n== RESUME par jeu : K4 / melanges (min..max) ; cumul h>=6 et h>=5 ; rang cumul h>=3 ==");
for (let set = s0; set <= s1; set++) { if (!cnt[set]) continue; const cum = (t, k) => { let q = 0; for (let h = k; h < 26; h++) q += (cnt[set][t] || [])[h] || 0; return q; }; const f = k => { const a = others.map(t => cum(t, k)); return cum("K4", k) + " / " + Math.min(...a) + ".." + Math.max(...a); }; const r3 = 1 + others.filter(t => cum(t, 3) > cum("K4", 3)).length; out.push("jeu " + set + " : h>=6 " + f(6) + " ; h>=5 " + f(5) + " ; h>=4 " + f(4) + " ; h>=3 " + f(3) + " (rang " + r3 + "/21)"); }
// meilleures lectures
for (const p of pres) { }
const best = {}; for (const p of pres) for (const r of rd(p + '_best.tsv')) { const [t, s, bp, dp, bs, ds] = r; const set = +s; best[set] = best[set] || {}; const pv = best[set][t]; if (!pv) best[set][t] = { bp: +bp, dp, bs: +bs, ds }; else { if (+bp > pv.bp) { pv.bp = +bp; pv.dp = dp; } if (+bs > pv.bs) { pv.bs = +bs; pv.ds = ds; } } }
const lect = {}; for (const p of pres) for (const r of rd(p + '_lect.tsv')) { const [t, s, f, n, hi] = r; const set = +s; ((lect[set] = lect[set] || {})[t] = lect[set][t] || [0, 0]); lect[set][t][0] += +n; lect[set][t][1] += +hi; }
out.push('\n== lectures directes hors mots connus (note moyenne des fenetres avec au moins une lettre non connue ; -99 = aucun systeme avec >= 30 fenetres) ==');
let alertes = [];
for (let set = s0; set <= s1; set++) {
  if (!best[set]) continue; const b = best[set];
  const mel = others.map(t => b[t] ? b[t].bp : -99); const mx = Math.max(...mel); const mxs = Math.max(...others.map(t => b[t] ? b[t].bs : -99));
  const k = b['K4'];
  out.push('jeu ' + set + ' : K4 meilleure ' + k.bp.toFixed(3) + ' [' + k.dp + '] ; stricte ' + k.bs.toFixed(3) + ' ; melanges : meilleure ' + mx.toFixed(3) + ' (stricte ' + mxs.toFixed(3) + ') ; K4 - meilleur melange = ' + (k.bp - mx).toFixed(3) + ' ; systemes lus K4 ' + (lect[set] ? lect[set]['K4'][0] : '?') + ' dont >= -5.2 : ' + (lect[set] ? lect[set]['K4'][1] : '?') + ' ; melanges lus (min..max) ' + (lect[set] ? Math.min(...others.map(t => lect[set][t][0])) + '..' + Math.max(...others.map(t => lect[set][t][0])) : '?'));
  if (k.bp > -5.2 && k.bp > mx + 0.3) alertes.push('ALERTE jeu ' + set + ' : ' + k.dp + ' note ' + k.bp.toFixed(3));
}
out.push(alertes.length ? alertes.join('\n') : 'Aucune alerte (critere : K4 > -5,2 ET K4 > meilleur melange + 0,3).');
fs.writeFileSync(path.join(__dirname, outf), out.join('\n') + '\n'); console.log(out.join('\n'));
