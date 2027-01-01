// comparer_regression.js -- W20-B : compare les comptes de cles coherentes de w20b (mode q3 keys:p aggr=1) a ceux de W19-A (res_A2a.tsv, res_A3a.tsv, res_A2b_*.tsv, res_A3b_*.tsv).
// Usage  : node comparer_regression.js <fichier_w20b.cells.tsv> <p> <colonnes_textes_utilisees (ex. 0,13)> <res_w19a1.tsv> [res_w19a2.tsv ...]
// Sortie : nombre de cellules comparees, ecarts. Cellules absentes d'un cote = 0.
const fs = require('fs');
const [mine, pS, colsS, ...refs] = process.argv.slice(2); const p = +pS; const cols = colsS.split(',').map(Number);
const M = new Map(); const ml = fs.readFileSync(mine, 'utf8').split('\n').filter(x => x); const mh = ml[0].split('\t'); const tid = mh.slice(2, mh.length - 1);
for (const l of ml.slice(1)) { const f = l.split('\t'); const lab = f[0]; if (!lab.endsWith('|p' + p)) continue; M.set(lab, f.slice(2, 2 + tid.length).map(Number)); }
const W = new Map(); let wtexts = null;
for (const r of refs) { const rl = fs.readFileSync(r, 'utf8').split('\n').filter(x => x); wtexts = rl[0].split('\t').slice(3, 24);
  for (const l of rl.slice(1)) { const f = l.split('\t'); if (!f[0].endsWith('|p' + p)) continue; W.set(f[0], f.slice(3, 24).map(Number)); } }
let comp = 0, ecarts = 0, nonzero = 0; const labs = new Set([...M.keys(), ...W.keys()]);
for (const lab of labs) {
  const a = M.get(lab) || new Array(tid.length).fill(0), b = W.get(lab) || new Array(21).fill(0);
  for (let i = 0; i < tid.length; i++) { const j = wtexts.indexOf(tid[i]); comp++; if (a[i] !== b[j]) { ecarts++; console.log('ECART', lab, tid[i], 'w20b=' + a[i], 'w19a=' + b[j]); } if (a[i] || b[j]) nonzero++; }
}
console.log('textes comparees=' + tid.join(',') + ' | valeurs comparees (cellule x texte) lignes non vides=' + labs.size + ' valeurs non nulles=' + nonzero + ' ECARTS=' + ecarts);
