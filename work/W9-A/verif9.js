// W9-A : verifie que chaque temoin plante est retrouve (modele, parametres, alphabets, classe de jeu) dans tem/*_hits.tsv,
//   et que le clair dechiffre (quand les 97 lettres sont fixees) est le clair de controle (a une lettre pres pour les temoins fautifs).
// Entrees : temoins/liste.tsv, tem/*_hits.tsv.  Sortie : tem/verif.txt.  Lancer : node verif9.js     Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const { CTRL } = require('./enc9.js');
const D = path.join(__dirname, 'tem');
const lst = fs.readFileSync(path.join(__dirname, 'temoins', 'liste.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
const hits = [];
for (const f of fs.readdirSync(D).filter(f => f.endsWith('_hits.tsv'))) for (const l of fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(Boolean)) hits.push(l.split('\t'));
let out = '', ok = 0;
for (const [name, model, id, alph, cls] of lst) {
  const sel = hits.filter(h => h[0] === name && h[2] === id && h[3] === alph);
  const [ck, cv] = cls.split(':');
  const good = sel.filter(h => { const [hk, hv] = h[4].split(':'); if (hk !== ck) return false; if (ck === 'retrait') return hv.split(',').includes(cv); if (ck === 'delta') return hv === cv; return true; });
  let plainTxt = '';
  const withPlain = good.filter(h => h[6] === '97');
  if (withPlain.length) { let d = 0; const pl = withPlain[0][8]; for (let i = 0; i < 97; i++) if (pl[i] !== CTRL[i]) d++; plainTxt = ' clair fixe, ' + d + ' lettre(s) differente(s) du clair de controle' + (d > (ck === 'retrait' ? 1 : 0) ? ' (!)' : ''); }
  const all = hits.filter(h => h[0] === name).length;
  const found = good.length > 0;
  if (found) ok++;
  out += name + ' (' + model + ') ' + (found ? 'RETROUVE' : 'ECHEC') + ' attendu [' + id + ' ' + alph + ' ' + cls + '] ; ' + sel.length + ' ligne(s) a ces parametres (classes ' + [...new Set(sel.map(h => h[4]))].join(' | ') + '), lfp ' + (good[0] ? good[0][5] : '-') + ' ; ' + all + ' coincidences testables en tout pour ce temoin' + plainTxt + '\n';
}
out += 'TEMOINS RETROUVES : ' + ok + '/' + lst.length + '\n';
fs.writeFileSync(path.join(D, 'verif.txt'), out); console.log(out);
