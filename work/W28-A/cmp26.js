'use strict';
// cmp26.js (W28-A, reprise 26/12) : compare des sorties recalculees le 26/12 a des sorties anterieures.
// Usage : node cmp26.js w17 <c3|c5> <dossier 26> : sommes des tranches (cells, tst, cnt, cntT, cntL, histSh ; textes M01-M20 seulement) contre work/W17-C/res/<lot>_slice_*.json
//         node cmp26.js files <dossierA> <dossierB> <nom...> : egalite ligne a ligne des fichiers, hors premiere ligne des *_resume.txt (date) ; sortie : stdout
const fs = require('fs'), path = require('path');
const [mode, ...a] = process.argv.slice(2);
const sum = (dir, lot) => { const r = {}; for (const f of fs.readdirSync(dir).filter((x) => new RegExp('^' + lot + '_slice_\\d+\\.json$').test(x))) { const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const k of ['cells', 'tst', 'cnt', 'cntT', 'cntL', 'histSh']) { const v = j[k]; if (Array.isArray(v)) { if (k === 'cells' || k === 'tst') r[k] = (r[k] || 0) + v.reduce((s, x) => s + x, 0); else r[k] = v.map((x, i) => x + (r[k] ? r[k][i] : 0)); } else r[k] = (r[k] || 0) + v; } } return r; };
if (mode === 'w17') { const [lot, d] = a; const n = sum(d, lot), o = sum(path.join(__dirname, '..', 'W17-C', 'res'), lot); let bad = 0, cmp = 0;
  for (const k of ['cells', 'tst']) { cmp++; if (n[k] !== o[k]) { bad++; console.log('ECART', k, n[k], o[k]); } }
  for (const k of ['cnt', 'cntT', 'cntL']) for (let t = 1; t < 21; t++) { cmp++; if (n[k][t] !== o[k][t]) { bad++; console.log('ECART', k, t, n[k][t], o[k][t]); } }
  for (let v = 0; v < 26; v++) { cmp++; if ((n.histSh[v] || 0) !== (o.histSh[v] || 0)) { bad++; console.log('ECART histSh', v, n.histSh[v], o.histSh[v]); } }
  console.log(lot + ' contre W17-C : ' + cmp + ' nombres compares (cellules, testables, coherents par melange, histogramme) ; ecarts ' + bad); }
else { const [A, B, ...names] = a; let bad = 0; for (const nm of names) { const rd = (d) => { let l = fs.readFileSync(path.join(d, nm), 'utf8').split(/\r?\n/); if (/resume\.txt$/.test(nm)) l = l.filter((x) => !/(19|26) 2026|Dec (19|26)/.test(x)); return l.join('\n'); };
    const s = rd(A) === rd(B); if (!s) bad++; console.log((s ? 'identique ' : 'DIFFERENT ') + nm); } console.log(names.length + ' fichiers compares ; differents ' + bad); }
