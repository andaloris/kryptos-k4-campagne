// But : lancer les familles a..g sur K4 (ligne 1) et les 200 melanges de W6-F, bloc par bloc. W7-H.
// Entrees : ../W6-F/melanges.txt, h_lib.js. Sorties : h_out.json, h_out.txt, h_progress.txt. Date : 14/12/2026.
'use strict';
const fs = require('fs');
const L = require('./h_lib.js');
const T = fs.readFileSync(__dirname + '/../W6-F/melanges.txt', 'utf8').split(/\r?\n/).filter(x => x);
if (T.length !== 201 || T.some(x => x.length !== 97)) throw new Error('melanges.txt inattendu');
const result = {}, lines = [];
for (const blk of L.BLOCKS) {
  for (const fam of Object.keys(L.FAMS)) {
    const k4 = []; const info = {};
    L.FAMS[fam](T[0], blk, k4, fam === 'e' ? info : undefined);
    const groupCount = {}; let anyAll = 0, anyStrict = 0;
    for (let t = 1; t <= 200; t++) {
      const out = []; L.FAMS[fam](T[t], blk, out);
      const seen = new Set(); let strict = false;
      for (const o of out) { seen.add(o.g); if (o.nc >= 4) strict = true; }
      for (const g of seen) groupCount[g] = (groupCount[g] || 0) + 1;
      if (out.length) anyAll++; if (strict) anyStrict++;
    }
    const k4g = {};
    for (const o of k4) { (k4g[o.g] = k4g[o.g] || { nc: o.nc, details: [] }).details.push(o.d); }
    const rows = Object.keys(k4g).map(g => ({ g, nc: k4g[g].nc, nDetails: k4g[g].details.length, ex: k4g[g].details.slice(0, 8), shuffles: groupCount[g] || 0 }));
    const k4strict = k4.some(o => o.nc >= 4);
    result[`${blk.name}|${fam}`] = { k4Any: k4.length > 0, k4Strict: k4strict, shufAny: anyAll, shufStrict: anyStrict, rows, info };
    fs.appendFileSync(__dirname + '/h_progress.txt', `${blk.name} ${fam} fini\n`);
    lines.push(`${blk.name} ${fam}: K4 coherent=${k4.length > 0} (strict ${k4strict}) ; melanges coherents ${anyAll}/200 (strict ${anyStrict}/200) ; groupes K4 coherents ${rows.length}`);
    for (const r of rows.slice(0, 40)) lines.push(`   ${r.g} nc=${r.nc} details=${r.nDetails} ${r.ex.slice(0, 4).join(',')} melanges ${r.shuffles}/200`);
    if (rows.length > 40) lines.push(`   ... ${rows.length - 40} autres groupes (voir h_out.json)`);
    if (fam === 'e') lines.push('   fenetres K4: ' + JSON.stringify(info));
  }
}
fs.writeFileSync(__dirname + '/h_out.json', JSON.stringify(result));
fs.writeFileSync(__dirname + '/h_out.txt', lines.join('\n') + '\n');
console.log(lines.join('\n'));
