// W25-B resume25.js : RESUME par lot des comptes de la partie 2 (K4 contre les 20 melanges), selon les criteres du plan (regle 7 de la consigne).
// Role : lit res/<tag>_<lot>_cnt.tsv (texte, v, systemes coherents) ; v = verifications ; testable = v >= 6. Pour chaque lot : K4 (coherents a v>=6, a v>=4), melanges (min/mediane/max a v>=6 et v>=4),
//   rang de K4, plus haut v de K4 et des melanges ; verdict mecanique : MORT si K4 n'a aucun systeme coherent a v>=6 ; ALERTE si K4 en a un a un niveau v ou aucun melange n'en a (egalite = melange gagnant).
//   Ecrit aussi, par lot, le TSV "texte, verifications, systemes coherents" (res/<tag>_<lot>_texte_v.tsv) et la liste des systemes coherents de K4 a v>=4 (res/<tag>_<lot>_k4_v4.tsv deja produit par le solveur : nombre de lignes rapporte).
// Usage : node work/W25-B/resume25.js <tag reg0|dp1|dm1> <sortie> [lots...]
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname; const tag = process.argv[2], outf = process.argv[3];
const lots = process.argv.length > 4 ? process.argv.slice(4) : ['AAA', 'AAR', 'AAG', 'ARR', 'ARG', 'AGG', 'RRR', 'RRG'];
const out = ['# resume25 ' + tag + ' : par lot ; colonnes : lot, K4 v>=4, K4 v>=6, melanges v>=6 (min/med/max), melanges v>=4 (min/med/max), v_max K4, v_max melanges, rang K4 (v>=6, 1 = le plus eleve de 21), niveaux ou K4 a un systeme et aucun melange, verdict'];
const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
for (const lot of lots) {
  const f = path.join(D, 'res', tag + '_' + lot + '_cnt.tsv'); if (!fs.existsSync(f)) { out.push(lot + '\t(absent)'); continue; }
  const rows = fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split('\t'));
  const byT = new Map(); for (const [t, v, n] of rows) { if (v.startsWith('total')) continue; if (!byT.has(t)) byT.set(t, {}); byT.get(t)[+v] = +n; }
  const ids = []; for (const l of fs.readFileSync(path.join(D, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) ids.push(l.split('\t')[0]);
  const sum = (o, v0) => { let s = 0; for (const [v, n] of Object.entries(o || {})) if (+v >= v0) s += n; return s; };
  const vmax = o => { let m = 0; for (const [v, n] of Object.entries(o || {})) if (n > 0 && +v > m) m = +v; return m; };
  const k4 = byT.get('K4') || {}; const mel = ids.filter(t => t !== 'K4'); const m6 = mel.map(t => sum(byT.get(t), 6)), m4 = mel.map(t => sum(byT.get(t), 4));
  const k46 = sum(k4, 6), k44 = sum(k4, 4); const rang = 1 + ids.filter(t => t !== 'K4' && sum(byT.get(t), 6) > k46).length;
  const lev = []; for (let v = 4; v < 24; v++) if ((k4[v] || 0) > 0 && !mel.some(t => ((byT.get(t) || {})[v] || 0) > 0)) lev.push('v' + v + ':' + k4[v]);
  const alert = lev.filter(s => +s.slice(1, s.indexOf(':')) >= 6);
  const verdict = k46 === 0 ? 'MORT (aucun systeme coherent de K4 a v>=6)' : (alert.length ? 'ALERTE' : 'K4 a des systemes a v>=6 mais chaque niveau a aussi un melange : NON DISCRIMINANT');
  out.push([lot, k44, k46, Math.min(...m6) + '/' + med(m6) + '/' + Math.max(...m6), Math.min(...m4) + '/' + med(m4) + '/' + Math.max(...m4), vmax(k4), Math.max(...mel.map(t => vmax(byT.get(t)))), rang + '/21', lev.join(' ') || '-', verdict].join('\t'));
  const tsv = ['texte\tverifications\tsystemes_coherents']; for (const t of ids) { const o = byT.get(t) || {}; for (const v of Object.keys(o).map(Number).sort((a, b) => a - b)) tsv.push(t + '\t' + v + '\t' + o[v]); }
  fs.writeFileSync(path.join(D, 'res', tag + '_' + lot + '_texte_v.tsv'), tsv.join('\n') + '\n');
}
fs.writeFileSync(outf, out.join('\n') + '\n'); console.log(out.join('\n'));
