// W9-Q mkjobs.js : fabrique les fichiers de jobs du recuit (partie 3).
// Lancer : node work/W9-Q/mkjobs.js <type 0-5> <periodes,sep,virgule> <n temoins par periode> <graine>
// Écrit : jobs_tem_t<type>.tsv (témoins chiffrés par chiffre.js, alphabet un sur deux aléatoire / mot-clé),
//         jobs_bruit_t<type>.tsv (mélanges 1 à 200 de work/W6-F/melanges.txt ; recuit2 ne garde que les 5 premiers faisables par période), jobs_k4_t<type>.tsv (K4).
// Format : label<TAB>type<TAB>p<TAB>chiffre<TAB>clair vrai (ou -)[<TAB>alphabet<TAB>cle pour les temoins]
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), D = __dirname;
const [t, plist, nper, graine] = process.argv.slice(2); const ty = +t;
const spec = [['QI', 'D', 'std'], ['QI', 'D', 'KRY'], ['QII', 'D', 'std'], ['QII', 'D', 'KRY'], ['QIII', 'D', 'x'], ['QIII', 'S', 'x']][ty];
const tmp = path.join(D, 'tmp_tem_t' + ty + '.txt');
cp.execFileSync('node', [path.join(D, 'chiffre.js'), tmp, ...spec, plist, nper, graine]);
const tem = fs.readFileSync(tmp, 'utf8').trim().split(/\r?\n/).map(l => l.split('\t')); fs.unlinkSync(tmp);
fs.writeFileSync(path.join(D, 'jobs_tem_t' + ty + '.tsv'), tem.map(x => ['tem_t' + ty + '_' + x[0], ty, x[4], x[5], x[6], x[7], x[8]].join('\t')).join('\n') + '\n');
const cts = fs.readFileSync(path.join(D, '..', 'W6-F', 'melanges.txt'), 'utf8').trim().split(/\r?\n/);
const ps = plist.split(',');
const br = [], k4 = [];
for (const p of ps) { for (let s = 1; s <= 200; s++) br.push(['bruit_t' + ty + '_p' + p + '_m' + s, ty, p, cts[s], '-'].join('\t')); k4.push(['k4_t' + ty + '_p' + p, ty, p, cts[0], '-'].join('\t')); }
fs.writeFileSync(path.join(D, 'jobs_bruit_t' + ty + '.tsv'), br.join('\n') + '\n');
fs.writeFileSync(path.join(D, 'jobs_k4_t' + ty + '.tsv'), k4.join('\n') + '\n');
console.log('temoins', tem.length, 'bruit', br.length, 'k4', k4.length);
