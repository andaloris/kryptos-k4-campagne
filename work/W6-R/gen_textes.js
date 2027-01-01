// W6-R : fabrique textes.txt, la liste des textes sources de la cle courante.
// Lit  : ../../data/sources.txt (lignes "nom<TAB>texte")
// Ecrit: textes.txt (lignes "nom<TAB>lettres A-Z"), chaque texte direct (nom) et inverse (nom|rev)
// Lancer : node gen_textes.js
const fs = require('fs');
const want = ['pt:K1', 'pt:K2eng', 'pt:K2cor', 'pt:K3', 'pt:K123eng', 'pt:K123cor',
  'ct:K1', 'ct:K2', 'ct:K3', 'ct:K123',
  'tab:rows_full', 'tab:cols_full', 'tab:diag_full', 'tab:anti_full', 'tab:boustro_full',
  'tab:rows_body', 'tab:cols_body', 'tab:diag_body', 'tab:anti_body', 'tab:boustro_body',
  'morse:E_0123456'];
const src = {};
for (const l of fs.readFileSync('../../data/sources.txt', 'utf8').split(/\r?\n/)) {
  const f = l.split('\t'); if (f.length >= 2) src[f[0]] = f[1].toUpperCase().replace(/[^A-Z]/g, '');
}
let out = '', log = '';
for (const n of want) {
  if (!src[n]) { log += 'MANQUE ' + n + '\n'; continue; }
  const t = src[n];
  out += n + '\t' + t + '\n';
  out += n + '|rev\t' + t.split('').reverse().join('') + '\n';
  log += n + ' ' + t.length + (t.length < 97 ? ' (trop court : non teste)' : '') + '\n';
}
fs.writeFileSync('textes.txt', out); fs.writeFileSync('textes_log.txt', log); console.log(log);
