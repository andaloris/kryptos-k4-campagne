// W9-B : verifie que chaque temoin plante est retrouve avec ses parametres, a la bonne classe (base / retrait / delta), et que le clair
// decrypte (quand le solveur le fixe) est le clair plante. Entrees : tem/liste.tsv, tem/<id>_hits.tsv. Sortie : tem/verif.txt.
// Lancer : node verif_temoins.js   Date : 16/12/2026
'use strict';
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, 'tem');
const lst = fs.readFileSync(path.join(D, 'liste.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
let out = '', ok = 0;
for (const [id, test, sub, frag, cls, wrong, plain] of lst) {
  const fn = path.join(D, id + '_hits.tsv');
  if (!fs.existsSync(fn)) { out += id + ' : PAS DE SORTIE\n'; continue; }
  const all = fs.readFileSync(fn, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
  const sel = all.filter(f => f[2].includes(frag));
  const good = sel.filter(f => f[3] === cls);
  let msg = '';
  if (good.length) { const g = good[0]; msg = ' lfp ' + g[5] + ' tag ' + g[4]; if (g[7]) msg += ' ; clair ' + (g[7] === plain ? 'IDENTIQUE' : [...g[7]].filter((c, i) => c === plain[i]).length + '/97 lettres egales') + ' note ' + g[6]; if (cls === 'retrait') msg += ' (rang faux ' + wrong + ')'; }
  out += id + ' : ' + (good.length ? 'RETROUVE' : 'ECHEC') + ' (' + sel.length + ' lignes aux parametres plantes, classes : ' + [...new Set(sel.map(f => f[3] + '/' + f[4]))].join(' ') + ' ; ' + all.length + ' systemes coherents en tout)' + msg + '\n';
  if (good.length) ok++;
}
out += 'TEMOINS RETROUVES : ' + ok + '/' + lst.length + '\n';
fs.writeFileSync(path.join(D, 'verif.txt'), out); console.log(out);
