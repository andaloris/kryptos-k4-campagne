// W18-C ana_cnt.js : resume d'un ou plusieurs fichiers de comptes <prefixe>_cnt.tsv (texte, forme, flux, p, v, n) : par forme et par v >= vmin : K4, melanges min/moy/max, rang.
// Usage : node ana_cnt.js <vmin> [options] fichier1_cnt.tsv [fichier2 ...]   options : forme=N  pmax=N  pmin=N
'use strict';
const fs = require('fs'); const args = process.argv.slice(2); const vmin = +args.shift(); let fo = null, pmax = 99, pmin = 1; const files = [];
for (const a of args) { if (a.startsWith('forme=')) fo = +a.slice(6); else if (a.startsWith('pmax=')) pmax = +a.slice(5); else if (a.startsWith('pmin=')) pmin = +a.slice(5); else files.push(a); }
const cnt = {}, texts = new Set(fs.readFileSync('textes_nul.txt', 'utf8').split(/\r?\n/).filter(x => x).map(l => l.split('\t')[0]));
for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split('\n').slice(1)) { if (!l) continue; const [t, fm, s, p, v, n] = l.split('\t'); if (fo && +fm !== fo) continue; if (+p > pmax || +p < pmin) continue; texts.add(t); const k = fm + '|' + v + '|' + t; cnt[k] = (cnt[k] || 0) + +n; }
const T = [...texts]; const shuf = T.filter(t => t !== 'K4');
for (const fm of [1, 2, 3]) { if (fo && fm !== fo) continue; let any = false; const lines = [];
  for (let v = vmin; v < 25; v++) { const k4 = cnt[fm + '|' + v + '|K4'] || 0; const sh = shuf.map(t => cnt[fm + '|' + v + '|' + t] || 0); const sum = sh.reduce((a, b) => a + b, 0); if (k4 === 0 && sum === 0) continue; any = true; const ge = sh.filter(x => x >= k4).length;
    lines.push('F' + fm + '\tv=' + v + '\tK4 ' + k4 + '\tmelanges min/moy/max ' + Math.min(...sh) + '/' + (sum / sh.length).toFixed(2) + '/' + Math.max(...sh) + '\tmelanges >= K4 : ' + ge + ' sur ' + sh.length); }
  if (!any) lines.push('F' + fm + '\tv>=' + vmin + '\taucun systeme coherent (K4 ni melanges)'); console.log(lines.join('\n')); }
