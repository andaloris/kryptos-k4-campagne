// W18-B comparer_regA.js : regression (a) : compare k4_regA_B6_cnt.tsv (solveur18, moteur generique) a work/W17-B/k4_B6_cnt.tsv (jeu 0, comptes par v et colonne essais).
// Usage : node work/W18-B/comparer_regA.js   Sortie : ecran et regA_comparaison.txt
const fs = require('fs'), path = require('path');
const rd = f => new Map(fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')).filter(r => r[1] === '0').map(r => [r[0], r.slice(3).join(',')]));
const A = rd(path.join(__dirname, 'k4_regA_B6_cnt.tsv')), B = rd(path.join(__dirname, '..', 'W17-B', 'k4_B6_cnt.tsv'));
let ok = 0, bad = 0, tot = 0; const out = [];
for (const [k, v] of B) { if (A.get(k) === v) ok++; else { bad++; out.push('ECART ' + k + ' W18 ' + A.get(k) + ' W17 ' + v); } }
for (const [k, v] of A) if (k !== 'K4' && !k.startsWith('M')) out.push('texte inattendu ' + k);
for (const [k, v] of A) if (k !== 'K4') tot += v.split(',').slice(1).reduce((s, x) => s + +x, 0);
out.unshift('textes identiques (essais + comptes v=1..24) : ' + ok + ' sur ' + B.size + ', ecarts ' + bad + ' ; K4 : ' + (A.get('K4') || '').split(',').slice(1).join(' ').replace(/ 0/g, '') + ' (tous zeros si vide) ; total des systemes coherents sur les melanges : ' + tot);
fs.writeFileSync(path.join(__dirname, 'regA_comparaison.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
