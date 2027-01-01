// rejeu_temoins.js -- W20-B : rejoue les temoins plantes (chiffreur_w20b.js) avec le programme w20b.exe FINAL et verifie qu'ils sont retrouves.
// Usage  : node rejeu_temoins.js <suffixe de sortie, ex. final>      Entrees : temoins_*.txt, temoins_attendus.tsv, ens_temoins_w5c8.txt, mots_temoins.txt
// Sorties: rejeu_<suffixe>.txt (une ligne par temoin : retrouve oui/non, autres coherents du meme texte) ; sorties du programme : rej_<suffixe>_*.tsv
const { execFileSync } = require('child_process'), fs = require('fs');
const suf = process.argv[2] || 'final';
const att = fs.readFileSync('temoins_attendus.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => { const f = l.split('\t'); return { id: f[0], lot: f[1], ens: f[2], nom: f[3], p: f[4], off: f[5], sens: f[6], fam: f[7], mot: f[8], tab: f[9], forme: f[10] }; });
const run = (args) => execFileSync('./w20b.exe', args, { encoding: 'utf8', maxBuffer: 1e8 });
const lines = [];
function hits(prefix) { return fs.readFileSync(prefix + '.hits.tsv', 'utf8').split('\n').slice(1).filter(x => x).map(l => l.split('\t')); }
function check(prefix, ids, matchFn) {
  const h = hits(prefix);
  for (const id of ids) {
    const a = att.find(x => x.id === id); const mine = h.filter(r => r[0] === id);
    const found = mine.filter(r => matchFn(a, r) && r[4] === 'coherent').length > 0;
    const unres = mine.filter(r => r[4] !== 'coherent').length;
    lines.push([id, found ? 'RETROUVE' : 'ABSENT', 'coherents_du_texte=' + mine.filter(r => r[4] === 'coherent').length, 'non_resolus=' + unres, 'attendu=' + (a.nom !== '-' ? a.nom : a.mot) + ' ' + a.p + '|' + a.off + '|' + a.sens + ' ' + a.fam].join('\t'));
  }
}
const q12 = (a, r) => r[2] === a.p + '|' + a.off + '|' + a.sens && r[3] === a.fam;
for (const Q of [1, 2]) {
  const tf = 'temoins_Q' + Q + '.txt';
  let p = 'rej_' + suf + '_Q' + Q + '_rall'; run(['q12', 'Q=' + Q, 'set=rall', 'out=' + p, 'textfile=' + tf, 'texts=0,1,2']);
  check(p, ['Q' + Q + '-1', 'Q' + Q + '-2', 'Q' + Q + '-3'], (a, r) => r[1].split('#')[0] === a.nom.split('#')[0] && q12(a, r));
  p = 'rej_' + suf + '_Q' + Q + '_w5c8'; run(['q12', 'Q=' + Q, 'set=file:ens_temoins_w5c8.txt', 'out=' + p, 'textfile=' + tf, 'texts=3']);
  check(p, ['Q' + Q + '-4'], (a, r) => r[1].split('#')[0] === a.nom.split('#')[0] && q12(a, r));
  p = 'rej_' + suf + '_Q' + Q + '_mc'; run(['q12', 'Q=' + Q, 'set=mc', 'out=' + p, 'textfile=' + tf, 'texts=4']);
  check(p, ['Q' + Q + '-5'], (a, r) => r[1] === a.nom && q12(a, r));
}
for (const [st, stage, lab] of [['A', 2, 'apresF'], ['B', 3, 'avantF']]) {
  const p = 'rej_' + suf + '_Q3' + st; run(['q3', 'words=mots_temoins.txt', 'out=' + p, 'textfile=temoins_Q3' + st + '.txt', 'stages=' + stage]);
  check(p, [1, 2, 3, 4, 5].map(i => 'Q3' + st + '-' + i), (a, r) => r[1] === a.mot + '|' + a.tab + '|f' + a.forme + '|' + lab && r[2] === a.p + '|' + a.off + '|' + a.sens && r[3] === a.fam);
}
fs.writeFileSync('rejeu_' + suf + '.txt', lines.join('\n') + '\n'); console.log(lines.join('\n'));
