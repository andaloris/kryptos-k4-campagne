// W18-C analyse_c1.js : analyse des passes du lot C1. Entrees : <prefixe>_cnt.tsv/_hits.tsv/_best.tsv de chaque tranche, tab_c1_struct.txt (attendu par hasard).
// Usage : node analyse_c1.js <sortie.txt> <prefixe1> [prefixe2 ...]     Sortie : tableau par forme et par v (K4, melanges min/moy/max, attendu, rang), systemes de K4 a v >= 6, lectures, alertes.
'use strict';
const fs = require('fs'); const out = process.argv[2], pres = process.argv.slice(3); const L = [];
const cnt = {}, texts = new Set(fs.readFileSync('textes_nul.txt', 'utf8').split(/\r?\n/).filter(x => x).map(l => l.split('\t')[0]));
const att = {}; for (const l of fs.readFileSync('tab_c1_struct.txt', 'utf8').split('\n')) { const c = l.split('\t'); if (/^F\d$/.test(c[0]) && /^\d+$/.test(c[1])) att[c[0] + '|' + c[1]] = +c[4]; }
for (const pre of pres) for (const l of fs.readFileSync(pre + '_cnt.tsv', 'utf8').split('\n').slice(1)) { if (!l) continue; const [t, f, s, p, v, n] = l.split('\t'); const k = f + '|' + v + '|' + t; cnt[k] = (cnt[k] || 0) + +n; }
const shuf = [...texts].filter(t => t !== 'K4'); let alerte = false;
for (const f of [1, 2, 3]) { L.push('== Forme F' + f + ' : systemes coherents par niveau de verification v (K4 ; melanges min/moy/max ; attendu hasard par texte ; rang = melanges >= K4)');
  for (let v = 1; v < 25; v++) { const k4 = cnt[f + '|' + v + '|K4'] || 0; const sh = shuf.map(t => cnt[f + '|' + v + '|' + t] || 0); const sum = sh.reduce((a, b) => a + b, 0); if (!k4 && !sum) continue;
    L.push('v=' + v + '\tK4 ' + k4 + '\tmelanges ' + Math.min(...sh) + '/' + (sum / sh.length).toFixed(2) + '/' + Math.max(...sh) + '\tattendu ' + (att['F' + f + '|' + v] === undefined ? '?' : att['F' + f + '|' + v]) + '\tmelanges >= K4 : ' + sh.filter(x => x >= k4).length + '/20'); }
  for (const vm of [6, 8]) { let k4 = 0; const sh = shuf.map(() => 0); for (let v = vm; v < 25; v++) { k4 += cnt[f + '|' + v + '|K4'] || 0; shuf.forEach((t, i) => sh[i] += cnt[f + '|' + v + '|' + t] || 0); }
    let a = 0; for (let v = vm; v < 25; v++) a += att['F' + f + '|' + v] || 0;
    L.push('cumul v>=' + vm + '\tK4 ' + k4 + '\tmelanges ' + Math.min(...sh) + '/' + (sh.reduce((x, y) => x + y, 0) / 20).toFixed(2) + '/' + Math.max(...sh) + '\tattendu ' + a.toPrecision(4) + '\tmelanges >= K4 : ' + sh.filter(x => x >= k4).length + '/20');
    if (vm === 8 && k4 > 0 && Math.max(...sh) === 0) { alerte = true; L.push('ALERTE : K4 a un systeme coherent a v >= 8 et aucun melange ne fait autant'); } } }
// tout v>=6 par forme, tous textes
L.push(''); L.push('== Systemes coherents a v >= 6 (fichiers hits) : texte, forme, tableau, flux, L, s, p, v, permutation, note, fenetres');
let nh = 0; const hk4 = []; const nhs = {};
for (const pre of pres) { if (!fs.existsSync(pre + '_hits.tsv')) continue; for (const l of fs.readFileSync(pre + '_hits.tsv', 'utf8').split('\n')) { if (!l) continue; const c = l.split('\t'); nh++; nhs[c[0]] = (nhs[c[0]] || 0) + 1; if (c[0] === 'K4') hk4.push(c.slice(0, 11).join('\t') + '\t' + c[11]); } }
L.push('total hits v>=6 : ' + nh + ' ; par texte : ' + JSON.stringify(nhs)); for (const h of hk4) L.push('K4 : ' + h);
// lectures
L.push(''); L.push('== Meilleure lecture directe hors mots connus (>= 30 fenetres) par forme : K4 contre le meilleur melange');
const best = {}; for (const pre of pres) { if (!fs.existsSync(pre + '_best.tsv')) continue; for (const l of fs.readFileSync(pre + '_best.tsv', 'utf8').split('\n')) { if (!l) continue; const c = l.split('\t'); const k = c[0] + '|' + c[1]; if (!best[k] || +c[9] > +best[k][9]) best[k] = c; } }
for (const f of [1, 2, 3]) { const k4 = best['K4|' + f]; let bs = null; for (const t of shuf) { const b = best[t + '|' + f]; if (b && (!bs || +b[9] > +bs[9])) bs = b; }
  L.push('F' + f + '\tK4 ' + (k4 ? k4[9] + ' (fenetres ' + k4[10] + ', v=' + k4[7] + ', L=' + k4[4] + ', p=' + k4[6] + ', ' + k4[8] + ')' : 'aucun systeme lisible (>= 30 fenetres)') + '\tmeilleur melange ' + (bs ? bs[9] + ' (' + bs[0] + ')' : 'aucun'));
  if (k4 && +k4[9] > -5.2 && (!bs || +k4[9] > +bs[9] + 0.3)) { alerte = true; L.push('ALERTE LECTURE F' + f + ' : ' + k4.join(' ')); } }
L.push(''); L.push(alerte ? 'ALERTE : voir ci-dessus' : 'Aucune alerte.');
fs.writeFileSync(out, L.join('\n') + '\n'); console.log(L.join('\n'));
