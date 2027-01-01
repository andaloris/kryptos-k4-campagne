// W7-C : verifie que chaque temoin plante est retrouve avec ses parametres, au bon jeu, et (si le clair est fixe) dechiffre.
// Entrees : tem/<temoin>_hits.tsv.  Sortie : tem/verif.txt.  Date : 14/12/2026.  Lancer : node verif_temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const { CTRL } = require('./enc.js');
const D = path.join(__dirname, 'tem');
const same = (a, from = 0) => { let n = 0; for (let i = from; i < 97; i++) if (a[i] === CTRL[i]) n++; return n; };
// flux (streams.js) : ct TEST id ord ax fx bv fv p lfp cat score plain ; lineaire : ct TEST cle info lfp cat jeux score plain
const W = [
  ['T1a', 's', f => f[2] === 'pt:K2cor@50' && f[3] === 'X>V' && f[4] === 'KA' && f[5] === 'Beau' && f[6] === 'std' && f[7] === 'Vig' && f[8] === '9', f => f[10] === 'base' && same(f[12]) === 97],
  ['T1b', 's', f => f[2] === 'ct:K3|rev@20' && f[3] === 'V>X' && f[4] === 'std' && f[5] === 'Var' && f[6] === 'KA' && f[7] === 'Beau' && f[8] === '11', f => /^retrait:(.*,)?16(,|$)/.test(f[10]) && same(f[12]) >= 95],
  ['T1c', 's', f => f[2] === 'tab:rows_full@400' && f[3] === 'X>V' && f[4] === 'std' && f[5] === 'Vig' && f[6] === 'KA' && f[7] === 'Vig' && f[8] === '7', f => f[10] === 'delta:+1' && same(f[12]) === 97],
  ['T3a', 's', f => f[2] === 'tab:rows_full@300' && f[3] === 'M>X' && f[4] === 'KA' && f[5] === 'Var', f => f[10] === 'base'],
  ['T3b', 's', f => f[2] === 'pt:K3@100' && f[3] === 'X>M' && f[4] === 'std' && f[5] === 'Vig', f => /^retrait:(.*,)?1(,|$)/.test(f[10])],
  ['T5a', 's', f => f[2] === 'GR31415' && f[3] === 'X>V' && f[4] === 'std' && f[5] === 'Vig' && f[6] === 'KA' && f[7] === 'Vig' && f[8] === '7', f => f[10] === 'base' && same(f[12]) === 97],
  ['T5b', 's', f => f[2] === 'GR271' && f[3] === 'V>X' && f[4] === 'KA' && f[5] === 'Var' && f[6] === 'std' && f[7] === 'Beau' && f[8] === '12', f => /^retrait:(.*,)?9(,|$)/.test(f[10]) && same(f[12]) >= 95],
  ['T2a', 'l', f => f[2] === 'V>AC std KA Vig Beau 13 8 per', f => f[5] === 'base' && same(f[8], 13) === 84],
  ['T2b', 'l', f => f[2] === 'AC>V KA KA b=-1 h=1 5 6', f => f[5] !== 'base' && f[6].split(',').includes('21') && same(f[8], 5) >= 88],
  ['T4a', 'l', f => f[2] === 'AP>V std s=-1 h=-1 4 5', f => f[5] === 'base' && same(f[8]) === 97],
  ['T4b', 'l', f => f[2] === 'V>AP KA s=1 h=-1 7 6', f => f[5] !== 'base' && f[6].split(',').includes('10') && same(f[8]) >= 85],
  ['T6a', 'l', f => f[2] === 'M>GRID std 9 4', f => f[5] === 'base'],
  ['T6b', 'l', f => f[2] === 'GRID>M KA 17 0', f => f[5] !== 'base' && f[6].split(',').includes('15')],
  ['T6c', 'l', f => f[2] === 'M>GRID KA 6 2', f => f[5] === 'delta' && f[6].split(',').includes('25')],
  ['T7a', 'l', f => f[2] === 'std Vig 3 KA Beau 11', f => f[5] === 'base' && same(f[8], 14) === 83],
  ['T7b', 'l', f => f[2] === 'KA Var 20 std Vig 7', f => f[5] !== 'base' && f[6].split(',').includes('23') && same(f[8], 27) >= 66],
];
let out = '', ok = 0;
for (const [w, kind, sel, chk] of W) {
  const fn = path.join(D, w + '_hits.tsv');
  if (!fs.existsSync(fn)) { out += w + ' : PAS DE SORTIE\n'; continue; }
  const L = fs.readFileSync(fn, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t')).filter(sel);
  const good = L.filter(chk);
  const tot = fs.readFileSync(fn, 'utf8').split('\n').filter(Boolean).length;
  out += w + ' : ' + (good.length ? 'RETROUVE' : 'ECHEC') + ' (' + L.length + ' lignes aux parametres plantes ; ' + tot + ' systemes coherents en tout sur ce chiffre)' + (L.length ? ' ex : ' + L[0].slice(2, kind === 's' ? 12 : 8).join(' ') : '') + '\n';
  if (good.length) ok++;
}
out += 'TEMOINS RETROUVES : ' + ok + '/' + W.length + '\n';
fs.writeFileSync(path.join(D, 'verif.txt'), out); console.log(out);
