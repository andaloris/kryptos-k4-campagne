// W25-B resume25p1.js : resume de la partie 2(b) (cles a retroaction F1..F5, R0) : K4 contre les 20 melanges, par forme, a partir de res/<tag>_p1_cnt.tsv.
// Colonnes du fichier : texte, forme, cellules enumerees (v>=4), testables (v>=6), attendu hasard (v>=6), coherentes non degenerees par v=4..23 (20 valeurs), coherentes degenerees seules par v.
// Sortie : par forme : K4 non deg v>=4, v>=6 ; melanges v>=6 (min/med/max) ; v>=4 ; rang ; niveaux ou K4 a une cellule coherente et aucun melange ; verdict (MORT si K4 sans cellule coherente non degeneree a v>=6 ;
//   ALERTE si K4 a, a un niveau v>=6, une cellule non degeneree que nul melange n'a). + res/<tag>_p1_texte_forme.tsv (texte, forme, v, cellules).
// Usage : node work/W25-B/resume25p1.js <tag> <sortie>
'use strict'; const fs = require('fs'), path = require('path'); const D = __dirname; const tag = process.argv[2], outf = process.argv[3];
const rows = fs.readFileSync(path.join(D, 'res', tag + '_p1_cnt.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
const forms = [...new Set(rows.map(r => r[1]))]; const out = ['# resume25p1 ' + tag + ' : forme, cellules enumerees (K4), testables (K4), attendu hasard, K4 nondeg v>=4, K4 v>=6, melanges v>=6 (min/med/max), melanges v>=4 (min/med/max), rang K4, niveaux K4 sans melange (v>=4), verdict'];
const tsv = ['texte\tforme\tverifications\tcellules_coherentes_nondeg']; const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const f of forms) { const R = rows.filter(r => r[1] === f); const vec = r => r[5].split(' ').map(Number); const sum = (a, v0) => a.reduce((s, n, i) => s + (i + 4 >= v0 ? n : 0), 0);
  const k = R.find(r => r[0] === 'K4'), M = R.filter(r => r[0] !== 'K4'); const kv = vec(k); const k4 = sum(kv, 4), k6 = sum(kv, 6); const m6 = M.map(r => sum(vec(r), 6)), m4 = M.map(r => sum(vec(r), 4));
  const rang = 1 + M.filter(r => sum(vec(r), 6) > k6).length; const lev = []; kv.forEach((n, i) => { if (n > 0 && !M.some(r => vec(r)[i] > 0)) lev.push('v' + (i + 4) + ':' + n); });
  const al = lev.filter(s => +s.slice(1, s.indexOf(':')) >= 6);
  out.push([f, k[2], k[3], k[4], k4, k6, Math.min(...m6) + '/' + med(m6) + '/' + Math.max(...m6), Math.min(...m4) + '/' + med(m4) + '/' + Math.max(...m4), rang + '/21', lev.join(' ') || '-', k6 === 0 ? 'MORT (K4 sans cellule coherente non degeneree a v>=6)' : (al.length ? 'ALERTE' : 'NON DISCRIMINANT')].join('\t'));
  for (const r of R) vec(r).forEach((n, i) => { if (n > 0) tsv.push(r[0] + '\t' + f + '\t' + (i + 4) + '\t' + n); }); }
fs.writeFileSync(outf, out.join('\n') + '\n'); fs.writeFileSync(path.join(D, 'res', tag + '_p1_texte_forme.tsv'), tsv.join('\n') + '\n'); console.log(out.join('\n'));
