// W8-A : verifie que chaque temoin plante est retrouve avec ses parametres, a la bonne classe de jeu (base / retrait de la
// bonne lettre / delta), et que le clair decrypte (quand il est fixe) est le clair de controle.
// Entrees : tw/<temoin>_hits.tsv, temoins/liste.tsv.  Sortie : tw/verif.txt.  Date : 14/12/2026.  Lancer : node verif_temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const { CTRL } = require('./enc.js'); const C = require('./common.js');
const D = path.join(__dirname, 'tw2');
const lst = {}; for (const l of fs.readFileSync(path.join(__dirname, 'temoins', 'liste.tsv'), 'utf8').split('\n').filter(Boolean)) { const f = l.split('\t'); lst[f[0]] = { rank: (/rang=(\d+)/.exec(f[4]) || [])[1] }; }
const same = (a, from = 0) => { let n = 0; for (let i = from; i < 97; i++) if (a[i] === CTRL[i]) n++; return n; };
// [nom, sous-test, fragment de parametres, classe, prefixe du tag, indice de la colonne du clair (ou -1), debut du clair, mini concordances]
const W = [
  ['A1a', 'A1 N>AC stricte', 'a_AC=KA Beau a_N=std Vig L=9', 'base', 'base'],
  ['A1b', 'A1 N>AC arc10', 'a_AC=std Var a_N=KA Beau L=14', 'retrait', 'retrait'],
  ['A1c', 'A1 AC>N stricte', 'a_AC=std Vig a_N=KA Var L=6', 'base', 'base'],
  ['A1d', 'A1 AC>N arc10', 'a_AC=KA Var a_N=std Vig L=10', 'base', 'base'], // faute non detectee : test faible (voir A1h)
  ['A1h_25', 'A1 AC>N stricte', 'a_AC=std Vig a_N=KA Var L=6', 'retrait', 'retrait'],
  ['A1h_32', 'A1 AC>N stricte', 'a_AC=std Vig a_N=KA Var L=6', 'retrait', 'retrait'],
  ['A2a', 'A2 RK>AC', 'aK=KA Beau aA=std Vig L=13', 'base', 'base', 9, 13, 84],
  ['A2b', 'A2 AC>RK', 'aK=std Vig aA=KA Var L=5 ct:K3|rev@20', 'retrait', 'retrait', 9, 5, 88],
  ['A2c', 'A2 RK>AC', 'aK=std Vig aA=KA Vig L=8 tab:rows_full@400', 'delta', 'delta:+1', 9, 8, 89],
  ['A3a', 'A3 GR>AC', 'aK=std Vig aA=KA Beau L=11 GR31415', 'base', 'base', 9, 11, 86],
  ['A3b', 'A3 AC>GR', 'aK=KA Vig aA=std Var L=7 GR271', 'retrait', 'retrait', 9, 7, 88],
  ['A4a', 'A4 AP>AC', 'AP:std Vig L1=4 AC:KA Beau L2=9', 'base', 'base'],
  ['A4b', 'A4 AP>AC', 'AP:KA Var L1=5 AC:std Vig L2=3', 'retrait', 'retrait'],
  ['A4c', 'A4 AC>AP', 'AC:std Vig L2=2 AP:std Beau L1=6', 'base', 'base'],
  ['A4d', 'A4 AC>AP', 'AC:KA Beau L2=3 AP:std Var L1=5', 'retrait', 'retrait'],
  ['A5a', 'A5 RK+RK', 'a1=std Vig a2=KA Beau pt:K2eng@10 | tab:rows_full@400', 'base', 'base', 9, 0, 97],
  ['A5b', 'A5 RK+RK', 'a1=KA Var a2=std Vig pt:K3@100 | ct:K2@30', 'retrait', 'retrait', 9, 0, 94],
  ['A5c', 'A5 RK+RK', 'a1=std Beau a2=std Vig pt:K123eng@5 | tab:cols_full@200', 'delta', 'delta:-1', 9, 0, 97],
  ['A6a', 'A6 GR>RK', 'a1=std Vig a2=KA Beau GR1234', 'base', 'base', 9, 0, 97],
  ['A6b', 'A6 RK>GR', 'a1=std Var a2=KA Vig ct:K3@60 | GR98765', 'retrait', 'retrait', 9, 0, 94],
  ['A7a', 'A7 RK KN stricte', 'aK=KA Var aN=std Vig tab:rows_full@300', 'base', 'base'],
  ['A7b', 'A7 RK NK arc10', 'aK=std Vig aN=KA Beau pt:K3@60', 'retrait', 'retrait'],
  ['A7c', 'A7 GR KN stricte', 'aK=std Vig aN=KA Vig GR4417', 'base', 'base'],
  ['A7d', 'A7 GR NK arc10', 'aK=KA Var aN=std Beau GR602', 'retrait', 'retrait'],
];
for (const w of ['A1h_25', 'A1h_32']) lst[w] = { rank: String(C.PAIRS.findIndex(q => q.pos === +w.slice(4))) };
let out = '', ok = 0;
for (const [w, sub, frag, cls, tag, pc, from, mini] of W) {
  const fn = path.join(D, w + '_hits.tsv');
  if (!fs.existsSync(fn)) { out += w + ' : PAS DE SORTIE\n'; continue; }
  const all = fs.readFileSync(fn, 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
  const sel = all.filter(f => f[1] === sub && f[2].includes(frag));
  let good = sel.filter(f => f[3] === cls && f[4].startsWith(tag));
  if (cls === 'retrait' && lst[w].rank !== undefined) good = good.filter(f => !/^retrait:/.test(f[4]) || f[4].slice(8).split(',').includes(lst[w].rank));
  if (pc !== undefined) good = good.filter(f => same(f[pc], from) >= mini);
  out += w + ' : ' + (good.length ? 'RETROUVE' : 'ECHEC') + ' (' + sel.length + ' lignes aux parametres plantes, classes : ' + [...new Set(sel.map(f => f[3] + '/' + f[4]))].join(' ') + ' ; ' + all.length + ' systemes coherents en tout)' + (good.length ? ' neff/lfp : ' + good[0].slice(5, 7).join(' ') : '') + '\n';
  if (good.length) ok++;
}
out += 'TEMOINS RETROUVES : ' + ok + '/' + W.length + '\n';
fs.writeFileSync(path.join(D, 'verif.txt'), out); console.log(out);
