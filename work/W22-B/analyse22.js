// W22-B analyse22.js : depouille les passes K4 + 20 melanges (k4/) : par lot et par jeu, TSV « texte, verifications, nombre de systemes coherents », liste des systemes testables (v >= 6) de K4 avec g,
//   rangs de K4 contre les melanges a chaque niveau v >= 6, critere ALERTE (K4 a v >= 8 la ou aucun melange n'en a a ce niveau ou au-dessus ; lecture hors mots connus > -5,2 et > meilleur melange + 0,3).
// Usage : node analyse22.js   (depuis la racine du projet) ; ecrit k4/tsv22_<lot>_j<jeu>.tsv, k4/k4_testables22_<lot>_j<jeu>.tsv, k4/analyse22.txt
'use strict';
const fs = require('fs'), path = require('path');
const D = 'work/W22-B/k4/'; const ids = fs.readFileSync('work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')[0]);
const out = []; const P = s => { out.push(s); console.log(s); };
const rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')) : [];
for (const J of [26, 25]) for (const lot of ['B1', 'B2', 'B3', 'B4', 'B5', 'G1', 'G2', 'A1', 'A2']) {
  const cnt = ids.map(() => new Array(26).fill(0)); let hits = [], have = false, nSysTxt = '';
  if (lot[0] === 'A') {
    const c = rd(D + lot + '_j' + J + '_comptes.tsv').slice(1); if (!c.length && !fs.existsSync(D + lot + '_j' + J + '_comptes.tsv')) continue; have = true;
    for (const r of c) cnt[+r[2]][+r[3]] += +r[4];
    hits = rd(D + lot + '_j' + J + '_lectures.tsv').slice(1).map(r => ({ t: +r[2], v: +r[9], s: [lot, 'p' + r[3] + ',' + r[4], r[5], 'g=' + r[6], 'f' + r[7], 'sg' + r[8]].join(' '), m: r[12] === '' ? NaN : +r[12], plain: r[15] }));
    const s = rd(D + lot + '_j' + J + '_systemes.tsv').slice(1); nSysTxt = ' ; systemes testes par texte ' + (s[0] ? s[0][3] : '?');
  } else {
    const files = fs.readdirSync(D).filter(f => new RegExp('^' + lot + '_j' + J + '(_\\d\\d)?_cnt\\.tsv$').test(f)); if (!files.length) continue; have = true;
    for (const f of files) for (const r of rd(D + f)) cnt[ids.indexOf(r[0])].forEach((_, v) => { if (v >= 1 && v <= 24) cnt[ids.indexOf(r[0])][v] += +r[3 + v]; });
    const ntx = files.reduce((a, f) => a + rd(D + f).length, 0); nSysTxt = ' ; textes comptes ' + ntx + '/21';
    for (const f of fs.readdirSync(D).filter(f => new RegExp('^' + lot + '_j' + J + '(_\\d\\d)?_hits\\.tsv$').test(f))) for (const r of rd(D + f)) hits.push({ t: ids.indexOf(r[0]), v: +r[8], s: [lot, r[3], r[4], r[5], r[6], 'p' + r[7], 'g=' + r[17]].join(' '), m: r[13] === '' ? NaN : +r[13], plain: r[16] });
  }
  if (!have) continue;
  P('=== ' + lot + ' jeu ' + J + ' (delta ' + (J === 26 ? '+1' : '-1') + ')' + nSysTxt);
  let tsv = 'texte\tverifications\tsystemes_coherents\n'; ids.forEach((id, t) => { for (let v = 1; v <= 24; v++) if (cnt[t][v]) tsv += id + '\t' + v + '\t' + cnt[t][v] + '\n'; });
  fs.writeFileSync(D + 'tsv22_' + lot + '_j' + J + '.tsv', tsv);
  const k4t = hits.filter(h => h.t === 0 && h.v >= 6).sort((a, b) => b.v - a.v);
  fs.writeFileSync(D + 'k4_testables22_' + lot + '_j' + J + '.tsv', k4t.map(h => h.v + '\t' + h.s + '\t' + (isNaN(h.m) ? '' : h.m) + '\t' + h.plain).join('\n') + '\n');
  for (let v = 6; v <= 24; v++) { const sh = cnt.slice(1).map(c => c[v]), k = cnt[0][v]; if (k === 0 && sh.every(x => x === 0)) continue; const tot = cnt.slice(1).reduce((a, c) => a + c[v], 0); P('  v=' + v + ' : K4 ' + k + ' ; melanges min ' + Math.min(...sh) + ' moy ' + (tot / 20).toFixed(1) + ' max ' + Math.max(...sh) + ' ; melanges avec au moins autant que K4 : ' + sh.filter(x => x >= k).length + '/20'); }
  let alert = false; for (let v = 8; v <= 24; v++) { const k = cnt[0][v]; if (!k) continue; const shAbove = cnt.slice(1).some(c => { for (let u = v; u <= 24; u++) if (c[u] > 0) return true; return false; }); if (!shAbove) { alert = true; P('  ALERTE comptes : K4 a ' + k + ' systeme(s) a v=' + v + ' et aucun melange a v>=' + v); } }
  const best = t => Math.max(-99, ...hits.filter(h => h.t === t && !isNaN(h.m)).map(h => h.m)); const bk = best(0), bs = Math.max(-99, ...Array.from({ length: 20 }, (_, i) => best(i + 1)));
  const lect = bk > -5.2 && bk > bs + 0.3; if (lect) { alert = true; P('  ALERTE lecture : K4 ' + bk + ' contre meilleur melange ' + bs); }
  P('  lecture hors mots connus (hits a v>=6) : meilleur K4 ' + (bk === -99 ? 'aucune lecture >= 30 fenetres' : bk.toFixed(2)) + ' ; meilleur melange ' + (bs === -99 ? 'aucune' : bs.toFixed(2)) + ' ; K4 testables ' + k4t.length + (alert ? ' ; ** ALERTE **' : ' ; pas d\'alerte'));
}
fs.writeFileSync(D + 'analyse22.txt', out.join('\n') + '\n');
