// W11-V e32/run_h.js -- lance les familles a..g de work/W7-H/h_lib.js (NON modifie, charge en place) sur les temoins
// de l'audit E32 (../temoins_E32.txt), bloc par bloc, a la place de K4. Lancer : node e32/run_h.js (depuis work/W11-V).
// Lit : ../temoins_E32.txt (et ce que lit h_lib.js). Ecrit : e32/h_temoins_audit.txt.
'use strict';
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', '..', 'W7-H', 'h_lib.js'));
const out = [];
for (const line of fs.readFileSync(path.join(__dirname, '..', 'temoins_E32.txt'), 'utf8').split(/\r?\n/).filter(x => x)) {
  const [name, C] = line.split('\t');
  for (const blk of L.BLOCKS) for (const fam of Object.keys(L.FAMS)) {
    const o = []; L.FAMS[fam](C, blk, o);
    const g = {}; for (const x of o) (g[x.g] = g[x.g] || { nc: x.nc, d: [] }).d.push(x.d);
    for (const k of Object.keys(g)) out.push(`${name}\t${blk.name}\t${fam}\t${k}\tnc=${g[k].nc}\tn=${g[k].d.length}\t${g[k].d.slice(0, 6).join(' ; ')}`);
    if (!o.length) out.push(`${name}\t${blk.name}\t${fam}\t(aucun)`);
  }
}
fs.writeFileSync(path.join(__dirname, 'h_temoins_audit.txt'), out.join('\n') + '\n');
console.log(out.length + ' lignes');
