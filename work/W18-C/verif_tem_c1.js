// W18-C verif_tem_c1.js : verifie les temoins plantes du lot C1 contre la sortie de c1.exe (fichier hits).
// Usage : node verif_tem_c1.js <prefixe_hits (sans _hits.tsv)> [seuil_hitv=5] > fichier
// Entrees : temoins_c1_secrets.json, <prefixe>_hits.tsv, fichiers de permutations (pour retrouver le nom de la 1re occurrence). Sortie : une ligne par temoin.
'use strict';
const fs = require('fs');
const pre = process.argv[2], seuil = +(process.argv[3] || 5);
const sec = JSON.parse(fs.readFileSync('temoins_c1_secrets.json', 'utf8'));
const first = new Map(); for (const f of ['w5c', 'route', 'rail', 'rot']) for (const ln of fs.readFileSync('../W15-R/' + f + '.txt', 'utf8').split(/\r?\n/)) { if (!ln) continue; const c = ln.split('\t'); if (!first.has(c[2])) first.set(c[2], c[0]); }
const FORME = { VAT: 1, ACVT: 1, TVAC: 2, TACV: 2, VTAC: 3, ACTV: 4 };
const POS = [...Array(13).keys()].map(i => 21 + i).concat([...Array(11).keys()].map(i => 63 + i));
function vCalc(w) { const f = FORME[w.ordre]; const seen = new Set(); let use = 0; const ranks = new Set();
  for (const i of POS) { const j = w.T[i]; let th, idx; if (f === 1) { th = i; idx = i; } else if (f === 2) { th = j; idx = j; } else { th = j; idx = i; } if (th >= w.L) { use++; ranks.add(idx % w.p); } } return use - ranks.size; }
const hits = fs.existsSync(pre + '_hits.tsv') ? fs.readFileSync(pre + '_hits.tsv', 'utf8').split('\n').filter(x => x).map(l => l.split('\t')) : [];
let ok = 0, test = 0, testOk = 0;
for (const w of sec) {
  const f = FORME[w.ordre]; if (f === 4) { console.log(w.id + '\tF4\tnon traite par c1.exe'); continue; }
  const v = vCalc(w), nm = first.get(w.T.join(' ')); const H = hits.filter(h => h[0] === w.id && +h[1] === f && +h[2] === w.a && +h[4] === w.L && +h[5] === w.s && +h[6] === w.p && h[8] === nm);
  let relu = '', trouve = H.length > 0;
  if (trouve) { const h = H[0]; let bad = 0, fixed = 0; for (let i = 0; i < 97; i++) if (h[11][i] !== '.') { fixed++; if (h[11][i] !== w.plaintext[i]) bad++; } relu = 'v=' + h[7] + ' lettres fixees ' + fixed + ' fausses ' + bad; if (bad) trouve = false; }
  const testable = v >= 6; if (testable) test++; if (trouve) ok++; if (testable && trouve) testOk++;
  console.log(w.id + '\t' + w.ordre + '\tforme F' + f + '\tp=' + w.p + ' L=' + w.L + ' s=' + w.s + ' tableau ' + w.a + '\tperm ' + nm + '\tv(calc. independant)=' + v + (testable ? ' TESTABLE' : (v >= seuil ? ' non testable (v<6) mais vu au seuil' : ' sous le seuil de lecture ' + seuil)) + '\t' + (trouve ? 'RETROUVE ' + relu : 'non retrouve'));
}
console.log('bilan : retrouves ' + ok + ' ; testables ' + test + ' dont retrouves ' + testOk);
