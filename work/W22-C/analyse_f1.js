// work/W22-C/analyse_f1.js : W22-C. Role : distribution des meilleures notes des cellules fausses F1 par regime
// (delta 0 ; delta +-1), et, si les sorties K4 existent, comparaison de chaque cellule de K4 au seuil du plan.
// Usage  : node work/W22-C/analyse_f1.js > work/W22-C/analyse_f1.txt
// Entrees: work/W22-C/fausses/res_*.tsv, work/W22-C/temoins/res_*.tsv, work/W22-C/k4/res_*.tsv (si presents).
'use strict';
const fs = require('fs'), D = 'work/W22-C/';
const lit = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t')) : [];
const reg = g => (g.endsWith('_0') || g.startsWith('GR_0_')) ? 'delta0' : 'delta+-1';
const stat = a => { const s = a.slice().sort((x, y) => x - y), q = f => s[Math.min(s.length - 1, Math.floor(f * (s.length - 1) + 0.5))]; return { n: s.length, min: s[0], med: q(0.5), p99: q(0.99), max: s[s.length - 1] }; };
let out = 'analyse_f1.js ' + new Date().toLocaleString('fr-FR') + '\n';
const F = { delta0: [], 'delta+-1': [] }, Fl = { delta0: [], 'delta+-1': [] };
for (const g of ['GR_0_a', 'GR_0_b', 'RK_0', 'GR_1', 'GR_-1', 'RK_1', 'RK_-1']) for (const c of lit(D + 'fausses/res_' + g + '.tsv')) { if (c[6] !== '1') throw new Error('fausse incoherente ' + c.join(' ')); F[reg(g)].push(+c[10]); Fl[reg(g)].push(c); }
const S = {}; for (const r of Object.keys(F)) { S[r] = stat(F[r]); out += 'fausses ' + r + ' : ' + JSON.stringify(S[r]) + '\n'; const top = Fl[r].slice().sort((a, b) => +b[10] - +a[10])[0]; out += '  meilleure fausse : ' + top.slice(0, 6).join(' ') + ' note ' + top[10] + ' : ' + top[12] + '\n'; }
const T = []; for (const g of ['GR_0', 'RK_0', 'GR_1', 'RK_1', 'GR_-1', 'RK_-1']) for (const c of lit(D + 'temoins/res_' + g + '.tsv')) T.push(+c[10]);
if (T.length) { const st = stat(T); out += 'temoins vrais : ' + JSON.stringify(st) + '\n'; }
const zone = -4.25;
let K = []; for (const g of ['GR_0', 'GR_1', 'GR_-1', 'RK_0', 'RK_1', 'RK_-1']) for (const c of lit(D + 'k4/res_' + g + '.tsv')) K.push({ g, c, r: reg(g) });
if (K.length) { out += '\nK4 : ' + K.length + ' cellules\n';
  for (const r of Object.keys(F)) { const kk = K.filter(x => x.r === r).sort((a, b) => +b.c[10] - +a.c[10]); if (!kk.length) continue; const st = stat(kk.map(x => +x.c[10]));
    out += 'K4 ' + r + ' : ' + JSON.stringify(st) + ' ; au-dessus du 99e centile des fausses (' + S[r].p99 + ') : ' + kk.filter(x => +x.c[10] > S[r].p99).length + ' ; au-dessus du max des fausses (' + S[r].max + ') : ' + kk.filter(x => +x.c[10] > S[r].max).length + '\n';
    const al = kk.filter(x => +x.c[10] > S[r].max + 0.3 && +x.c[10] >= zone); out += '  ALERTES (max fausses + 0,3 ET >= ' + zone + ') : ' + al.length + '\n';
    for (const x of kk.slice(0, 5)) out += '  ' + x.g + ' ' + x.c.slice(1, 6).join(' ') + ' note ' + x.c[10] + ' : ' + x.c[12] + (x.r !== 'delta0' ? ' | bis ' + x.c[13] : '') + '\n'; } }
process.stdout.write(out);
