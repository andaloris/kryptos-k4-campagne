// W15-H attendu.js : nombre attendu de systemes coherents par hasard dans les cellules testables (K4, jeu de base) = somme de 26^-v
// (borne haute : ignore la condition D inversible). Usage : node attendu.js r_h1_cells.tsv ...  Sortie : une ligne par fichier.
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const L = fs.readFileSync(f, 'utf8').split('\n').filter(x => x).map(l => l.split('\t'));
  let n = 0, nt = 0, e = 0, vmin = 99, vmax = 0;
  for (const c of L) { if (c[0] === 'h2p' || c[0] === 'h2c') continue; const v = +c[5]; n++; if (v >= 6) { nt++; e += Math.pow(26, -v); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v); } }
  console.log(f + '\tcellules ' + n + '\ttestables ' + nt + '\tattendu (somme 26^-v) ' + e.toExponential(2) + '\tv testable min/max ' + vmin + '/' + vmax);
}
