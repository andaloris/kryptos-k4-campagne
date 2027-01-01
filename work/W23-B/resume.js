// W23-B resume.js : resume les fichiers _cnt.tsv par lot : texte, jeu, cellules testees, testables, coherentes (lineaires), coherentes testables, coherentes inversibles, inv. testables.
// Usage : node resume.js <prefixe sans _cnt.tsv> [...]  -> stdout ; ecrit aussi <prefixe>_resume.tsv (texte TAB jeux TAB cellules TAB testables TAB coherentes TAB coherentes_inv TAB coherentes_inv_testables)
'use strict'; const fs = require('fs');
for (const pref of process.argv.slice(2)) { const rows = fs.readFileSync(pref + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(x => x).map(l => l.split('\t')); const agg = new Map();
  for (const r of rows) { const k = r[0]; const a = agg.get(k) || { sets: new Set(), c: 0, t: 0, co: 0, ci: 0, cit: 0 }; a.sets.add(r[1]); a.c += +r[4]; a.t += +r[5]; a.co += +r[6]; a.ci += +r[8]; a.cit += +r[9]; agg.set(k, a); }
  let out = 'texte\tjeux\tcellules\ttestables\tcoherentes_lin\tcoherentes_inv\tcoherentes_inv_testables\n'; for (const [k, a] of agg) out += [k, a.sets.size, a.c, a.t, a.co, a.ci, a.cit].join('\t') + '\n';
  fs.writeFileSync(pref + '_resume.tsv', out); console.log('== ' + pref + '\n' + out); }
