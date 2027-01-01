// W6-G verif_temoins_B.js : verifie que chaque temoin B plante est dans les feuilles retrouvees (res_B_temoins*_hits.txt).
// Lit verite.txt et res_B_temoins*_hits.txt ; ecrit verif_temoins_B.txt. Lancer : node verif_temoins_B.js
const fs = require('fs'), path = require('path'), D = __dirname;
const truth = fs.readFileSync(path.join(D, 'verite.txt'), 'utf8').split(/\r?\n/).filter(l => l.startsWith('tB'));
let hits = []; for (const f of fs.readdirSync(D)) if (/^res_B_(temoins.*|extT)_hits\.txt$/.test(f)) hits = hits.concat(fs.readFileSync(path.join(D, f), 'utf8').split(/\r?\n/));
const out = [];
for (const t of truth) {
  const m = t.match(/^(tB\d) : test B w=(\d+) ordre=\[([\d,]+)\] L=(\d+) trunc=(\d) basEnHaut=(\d) flux (p\dc\d[+-])/);
  const [, name, w, ord, L, tr, up, fl] = m;
  const want = `${name}\tbase0\tw=${w} L=${L} trunc=${tr} basEnHaut=${up} flux=${fl}\t`;
  const hit = hits.filter(h => h.startsWith(want) && h.endsWith(`ordre=[${ord}]`));
  out.push(`${name} w=${w} L=${L} ordre=[${ord}] : ${hit.length ? 'RETROUVE (' + hit[0].split('\t')[3] + ')' : 'MANQUE'}`);
}
fs.writeFileSync(path.join(D, 'verif_temoins_B.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
