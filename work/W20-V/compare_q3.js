// compare_q3.js -- session principale, 19/12.
// But : comparer ligne par ligne mes listes du lot cle-mot (verif_q3.js : texte, MOT|TAB|f|etage, per|off|sens,
//       famille) aux listes de W20-B (*.hits.tsv : texte, nom, structure "p|off|enc|dec", famille, statut).
//       Mon sens 0 = enc, 1 = dec.
// Usage : node work/W20-V/compare_q3.js <mon prefixe> <textes compares : tous | id,id> <fichier agent> [fichier agent ...]
//   Les lignes de l'agent sont restreintes aux textes compares ; les miennes aussi. Avec l'option mots=<fichier>
//   en dernier argument, les deux cotes sont restreints a ces mots.
'use strict';
const fs = require('fs'), path = require('path');
let args = process.argv.slice(2), mots = null;
if (args.length && args[args.length - 1].startsWith('mots=')) { mots = new Set(fs.readFileSync(args.pop().slice(5), 'utf8').split(/\r?\n/).map(x => x.trim()).filter(x => x)); }
const [pre, ids, ...fa] = args, garde = id => ids === 'tous' || ids.split(',').includes(id), gm = nom => !mots || mots.has(nom.split('|')[0]);
const moi = new Set(), ag = new Set();
for (const l of fs.readFileSync(path.join(__dirname, pre + '_liste.tsv'), 'utf8').split(/\r?\n/).filter(x => x.trim())) { const c = l.split('\t'); if (!garde(c[0]) || !gm(c[1])) continue; if (c[4] !== 'coherent') { console.log('NON RESOLU chez moi : ' + l); continue; }
  const s = c[2].split('|'); moi.add([c[0], c[1], s[0] + '|' + s[1] + '|' + (s[2] === '0' ? 'enc' : 'dec'), c[3]].join('\t')); }
for (const f of fa) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(x => x.trim())) { const c = l.split('\t'); if (!garde(c[0]) || !gm(c[1])) continue; ag.add([c[0], c[1], c[2], c[3]].join('\t')); }
const sm = [...moi].filter(x => !ag.has(x)), sa = [...ag].filter(x => !moi.has(x));
console.log('== ' + pre + ' contre ' + fa.map(x => path.basename(x)).join(', ') + ' (textes : ' + ids + (mots ? ' ; ' + mots.size + ' mots' : '') + ')');
console.log('  lignes coherentes : moi ' + moi.size + ', agent ' + ag.size + ' ; communes ' + [...moi].filter(x => ag.has(x)).length + ' ; seulement moi ' + sm.length + ' ; seulement agent ' + sa.length);
for (const x of sm.slice(0, 15)) console.log('    seulement moi   : ' + x.replace(/\t/g, ' '));
for (const x of sa.slice(0, 15)) console.log('    seulement agent : ' + x.replace(/\t/g, ' '));
const parEtage = s => { const o = {}; for (const x of s) { const c = x.split('\t'), k = c[0] + ' ' + c[1].split('|')[3]; o[k] = (o[k] || 0) + 1; } return Object.keys(o).sort().map(k => k + '=' + o[k]).join(' ; '); };
console.log('  mes lignes par texte et etage : ' + parEtage(moi));
