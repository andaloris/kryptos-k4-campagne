// W9-C : verifie que chaque temoin plante est retrouve (structure, alphabets, flux, classe) dans tem/*_hits.tsv, et que le clair
//   decode (quand les 97 lettres sont fixees) est le clair de controle (a une lettre pres pour les temoins fautifs).
// Entrees : temoins/liste.tsv, tem/*_hits.tsv.  Sortie : tem/verif.txt.  Lancer : node verif9c.js     Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const { CTRL } = require('./enc9c.js');
const D = path.join(__dirname, 'tem');
const lst = fs.readFileSync(path.join(__dirname, 'temoins', 'liste.tsv'), 'utf8').split('\n').filter(Boolean).map(l => l.split('\t'));
const hits = [];
for (const f of fs.readdirSync(D).filter(f => f.endsWith('_hits.tsv'))) for (const l of fs.readFileSync(path.join(D, f), 'utf8').split('\n').filter(Boolean)) hits.push(l.split('\t'));
// fenetres identiques sous deux noms (ex. pt:K2cor et pt:K2eng a ce decalage) : on compare le contenu des 97 lettres
const TXT = {}; for (const l of fs.readFileSync(path.join(__dirname, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length >= 2) TXT[f[0]] = f[1].replace(/[^A-Z]/g, ''); }
const win = (id) => { const m = id.match(/^(.*)@(\d+)$/); return m && TXT[m[1]] ? TXT[m[1]].substr(+m[2], 97) : id; };
const sameStream = (a, b) => a === b || (win(a) === win(b) && win(a).length === 97);
let out = '', ok = 0;
for (const [name, model, id, alph, cls, stream] of lst) {
  const sel = hits.filter(h => h[0] === name && h[3] === alph);
  const [ck, cv] = cls.split(':');
  const good = sel.filter(h => {
    if (model === 'B5') { const want = id.split('|'); if (!want.every(w => h[2].includes(w))) return false; }
    else { if (!h[2].split('|').some(x => x.replace(/ \(\+\d+\)$/, '') === id)) return false; if (!sameStream(h[4], stream)) return false; }
    const [hk, hv] = h[5].split(':'); if (hk !== ck) return false;
    if (ck === 'retrait') return hv.split(',').includes(cv); if (ck === 'delta') return hv === cv; return true; });
  let pt = '';
  const wp = good.filter(h => h[9] && h[9].length === 97);
  if (wp.length) { let d = 0; for (let i = 0; i < 97; i++) if (wp[0][9][i] !== CTRL[i]) d++; pt = ' ; clair fixe, ' + d + ' lettre(s) differente(s) du clair de controle' + (d > (ck === 'retrait' ? 1 : 0) ? ' (!)' : ''); }
  const found = good.length > 0; if (found) ok++;
  out += name + ' (' + model + ') ' + (found ? 'RETROUVE' : 'ECHEC') + ' attendu [' + id + ' ' + alph + ' ' + cls + ' ' + stream + '] ; ' + sel.length + ' ligne(s) a ces alphabets, ' + good.length + ' conforme(s)' + (good[0] ? ', lfp ' + good[0][6] : '') + pt + '\n';
}
out += 'TEMOINS RETROUVES : ' + ok + '/' + lst.length + '\n';
fs.writeFileSync(path.join(D, 'verif.txt'), out); console.log(out);
