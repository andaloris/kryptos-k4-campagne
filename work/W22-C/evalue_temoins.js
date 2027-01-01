// work/W22-C/evalue_temoins.js : W22-C. Role : comparer le clair rendu par resout.js au clair plante des temoins.
// Usage  : node work/W22-C/evalue_temoins.js <secrets.json> <sortie.tsv> [<sortie.tsv> ...] > bilan.txt
// Compte : lettres justes hors mots connus dans la zone jugee (delta 0 : 73 positions ; delta +-1 : 0-20 et 74-96, 44
//          positions) ; et, pour delta +-1, 34-62 : meilleure des deux lectures (indice i ou i + delta), sur 29.
// Sortie : une ligne par temoin (id, type, delta, flux, note, justes/zone, justes 34-62) puis un resume.
'use strict';
const fs = require('fs');
const [FS, ...FO] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync(FS, 'utf8'));
const kn = i => (i >= 21 && i <= 33) || (i >= 63 && i <= 73);
let out = 'id\ttype\tdelta\tflux\tnote\tjustes_zone\tzone\tjustes_34_62\n', n = 0, ok = 0, notes = [];
for (const f of FO) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const c = l.split('\t'); const s = S[c[0]]; if (!s) continue;
  const cl = c[12], cl2 = c[13], at = s.attendu; let j = 0, z = 0, m1 = 0, m2 = 0;
  for (let i = 0; i < 97; i++) { if (kn(i)) continue; const juge = s.delta === 0 || i <= 33 || i >= 63; if (juge) { z++; if (cl[i] === at[i]) j++; } else { if (cl[i] === at[i]) m1++; if (cl2[i] === at[i]) m2++; } }
  n++; if (j >= z - 2) ok++; notes.push(+c[10]);
  out += [c[0], s.type, s.delta, s.flux, c[10], j, z, s.delta === 0 ? '-' : Math.max(m1, m2) + '/29'].join('\t') + '\n'; }
notes.sort((a, b) => a - b);
out += '\ntemoins : ' + n + ' ; retrouves (au plus 2 lettres fausses dans la zone jugee) : ' + ok + ' ; notes min ' + notes[0] + ' mediane ' + notes[Math.floor(notes.length / 2)] + ' max ' + notes[notes.length - 1] + '\n';
process.stdout.write(out);
