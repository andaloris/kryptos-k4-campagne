// W13-K analyse_B.js : comptes du lot B (K4 contre 20 melanges) et attendu par hasard. Usage : node analyse_B.js kb analyse_kb.txt
'use strict';
const fs = require('fs'); const pre = process.argv[2], outf = process.argv[3];
const rd = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(l => l.split('\t'));
const cnt = {}; const texts = new Set();
for (const [t, v, h, n] of rd(pre + '_cnt.tsv')) { texts.add(t); (cnt[t] = cnt[t] || {})[+h] = (cnt[t][+h] || 0) + +n; }
const ids = fs.readFileSync('textes_nul.txt', 'utf8').split(/\r?\n/).filter(x => x).map(l => l.split('\t')[0]);
const st = rd(pre + '_struct.tsv').map(r => [+r[0], +r[1]]); let exp = 0, ns = 0; for (const [h, n] of st) if (h >= 6) { exp += n * 8 * Math.pow(26, -h); ns += n; }
const out = ['Lot B (tableaux differents), jeu de base, structures effB >= 6 : ' + ns + ' ; systemes coherents attendus par hasard et par texte (8 variantes) : ' + exp.toFixed(4)];
const tot = t => Object.values(cnt[t] || {}).reduce((a, b) => a + b, 0);
out.push('K4 : ' + tot('K4') + ' systeme(s) coherent(s) a effB >= 6 ; par effB : ' + JSON.stringify(cnt['K4'] || {}));
const mel = ids.filter(t => t !== 'K4'); out.push('Melanges (20) : total ' + mel.reduce((a, t) => a + tot(t), 0) + ' ; min..max par texte ' + Math.min(...mel.map(tot)) + '..' + Math.max(...mel.map(tot)));
out.push('Rang de K4 (1 + nombre de melanges strictement au-dessus) : ' + (1 + mel.filter(t => tot(t) > tot('K4')).length) + '/21');
const best = rd(pre + '_best.tsv'); out.push('Meilleure lecture hors mots connus (solutions uniques) : ' + best.filter(r => +r[1] > -99).map(r => r[0] + ' ' + r[1] + ' [' + r[2] + ']').join(' ; '));
fs.writeFileSync(outf, out.join('\n') + '\n'); console.log(out.join('\n'));
