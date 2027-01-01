// W15-H analyse.js : resume des sorties de h15.exe (K4 contre 20 melanges).
// Usage : node analyse.js <prefixe> <lot>      ex : node analyse.js r_h1 h1     (ecrit analyse_<prefixe>.txt, affiche le meme texte)
// Entrees : <prefixe>_cnt.tsv (texte, jeu, lot, groupe, cellules, testables, coherentes lin., coh. lin. testables, coh. inversibles,
//           coh. inv. testables, coh. inv. v>=8), <prefixe>_cand.tsv (systemes coherents inversibles avec lecture), <prefixe>_cells.tsv.
// Sortie  : par jeu de base et pour l'ensemble des jeux : cellules, testables, coherents (K4, moyenne et etendue des 20 melanges, rang de K4),
//           meilleurs systemes de K4, notes de quadgrammes hors mots connus (K4 contre melanges), critere d'ALERTE.
'use strict';
const fs = require('fs');
const pref = process.argv[2], lot = process.argv[3] || '';
const rows = fs.readFileSync(pref + '_cnt.tsv', 'utf8').split('\n').filter(x => x).map(l => { const f = l.split('\t'); return { t: f[0], s: +f[1], lot: f[2], g: f[3], a: f.slice(4).map(Number) }; });
let cand = []; try { cand = fs.readFileSync(pref + '_cand.tsv', 'utf8').split('\n').filter(x => x).map(l => { const f = l.split('\t'); const get = k => { const x = f.find(y => y.startsWith(k + '=')); return x ? x.slice(k.length + 1) : null; };
  return { t: f[0], s: +f[1], lot: f[2], desc: f[3], v: +get('v'), score: get('score') === 'NA' ? NaN : +get('score'), nwin: +get('nwin'), reading: f[f.length - 1] }; }); } catch (e) { }
const texts = [...new Set(rows.map(r => r.t))], sets = [...new Set(rows.map(r => r.s))].sort((a, b) => a - b);
const out = [];
const P = s => { out.push(s); console.log(s); };
function agg(t, sFilter, gFilter, col) { let s = 0; for (const r of rows) if (r.t === t && sFilter(r.s) && (!gFilter || gFilter(r.g))) s += r.a[col]; return s; }
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
P('== ' + pref + ' (' + lot + ') : textes ' + texts.length + ', jeux ' + sets.length + ' ==');
const COLS = [['cellules', 0], ['testables (v>=6)', 1], ['coherentes lineaires', 2], ['coherentes lin. testables', 3], ['coherentes inversibles', 4], ['coh. inversibles testables', 5], ['coh. inversibles v>=8', 6]];
for (const [name, sf] of [['jeu de base (0)', s => s === 0], ['jeux 1-24 (une lettre retiree)', s => s >= 1 && s <= 24], ['jeux 25-26 (decalage)', s => s >= 25]]) {
  if (!sets.some(sf)) continue;
  P('-- ' + name);
  for (const [cn, ci] of COLS) {
    const k4 = agg('K4', sf, null, ci); const sh = texts.filter(t => t !== 'K4').map(t => agg(t, sf, null, ci));
    const rank = 1 + sh.filter(x => x > k4).length; const ties = sh.filter(x => x === k4).length;
    P('   ' + cn.padEnd(30) + ' K4 = ' + k4 + '   melanges : moyenne ' + mean(sh).toFixed(2) + ' [' + sh.reduce((m, x) => Math.min(m, x), 1e18) + ', ' + sh.reduce((m, x) => Math.max(m, x), -1) + ']   rang K4 ' + rank + '/' + (sh.length + 1) + (ties ? ' (ex aequo avec ' + ties + ')' : ''));
  }
}
// par groupe, jeu de base
P('-- par groupe, jeu de base : cellules / testables / coherentes inversibles (K4) | melanges : somme des coherentes inversibles');
const groups = [...new Set(rows.map(r => r.g))];
for (const g of groups) { const k = rows.filter(r => r.t === 'K4' && r.s === 0 && r.g === g).reduce((a, r) => [a[0] + r.a[0], a[1] + r.a[1], a[2] + r.a[4]], [0, 0, 0]);
  const sh = rows.filter(r => r.t !== 'K4' && r.s === 0 && r.g === g).reduce((a, r) => a + r.a[4], 0); if (groups.length <= 40) P('   ' + g.padEnd(10) + ' ' + k.join(' / ') + ' | ' + sh); }
// candidats
const k4c = cand.filter(c => c.t === 'K4'), shc = cand.filter(c => c.t !== 'K4');
P('-- candidats coherents inversibles : K4 ' + k4c.length + ', melanges ' + shc.length);
const bestV = a => a.length ? a.reduce((m, c) => Math.max(m, c.v), -1e9) : NaN;
P('   v maximal : K4 ' + bestV(k4c).toFixed(2) + ', melanges ' + bestV(shc).toFixed(2) + '   (jeu de base : K4 ' + bestV(k4c.filter(c => c.s === 0)).toFixed(2) + ', melanges ' + bestV(shc.filter(c => c.s === 0)).toFixed(2) + ')');
const sc = a => a.filter(c => c.nwin >= 30 && !isNaN(c.score));
const k4s = sc(k4c), shs = sc(shc); const mx = a => a.length ? a.reduce((m, c) => Math.max(m, c.score), -1e9) : NaN;
P('   lecture (>= 30 fenetres hors mots connus) : K4 ' + k4s.length + ' systemes, meilleure note ' + mx(k4s).toFixed(2) + ' ; melanges ' + shs.length + ', meilleure note ' + mx(shs).toFixed(2));
const topk = k4c.filter(c => c.v >= 6).sort((a, b) => b.v - a.v).slice(0, 8); if (topk.length) { P('   meilleurs systemes K4 (v>=6) :'); for (const c of topk) P('     jeu ' + c.s + ' v=' + c.v + ' ' + c.desc + ' note=' + c.score + ' ' + c.reading); }
// alerte
const k4v8 = k4c.filter(c => c.s === 0 && c.v >= 8), shv8 = shc.filter(c => c.s === 0 && c.v >= 8);
const alerteA = k4v8.length > 0 && shv8.length === 0; const alerteB = k4s.length > 0 && mx(k4s) > -5.2 && mx(k4s) > (shs.length ? mx(shs) : -99) + 0.3;
P('-- ALERTE (a) K4 a v>=8 (jeu de base) : ' + k4v8.length + ' systemes, melanges ' + shv8.length + ' -> ' + (alerteA ? 'OUI' : 'non') + ' ; (b) lecture > -5,2 et > melanges + 0,3 : ' + (alerteB ? 'OUI' : 'non'));
fs.writeFileSync('analyse_' + pref + '.txt', out.join('\n') + '\n');
