// W10-V chiffre_E31_bonus.js -- témoin SUPPLÉMENTAIRE (hors des 12 textes comptés) pour E31-A : la clé repart à chaque
// mot, mais le clair écrit BERLINCLOCK d'un seul mot (comme Sanborn l'écrit). Sert à mesurer la portée réelle de testA.js.
// Lancer : node chiffre_E31_bonus.js -> temoins_E31A_bonus.txt ; secrets ajoutés à secrets_E31.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
const { encStream, keyWords } = require('./chiffre_E31.js');
const r = L.rng(3199);
const cl = L.clairs();
const w = 'SHE STUDIED THE MAPS ONCE EAST NORTHEAST AND MARKED THE ROUTE THAT LED TO THE BERLINCLOCK OLD HARBOR WHERE HE SLEPT IN'.split(' ');
if (w.join('') !== cl[4]) throw 'mots';
const kw = []; for (let j = 0; j < 7; j++) kw.push(Math.floor(r() * 26));
const ct = encStream(cl[4], keyWords(w, kw), L.STD, L.STD, 'C-P');
fs.writeFileSync(__dirname + '/temoins_E31A_bonus.txt', 'A3bonus\t' + ct + '\n');
fs.appendFileSync(__dirname + '/secrets_E31.txt', `ecrit ${new Date().toString()}\nA3bonus clair#5 mots=${w.join('|')} (BERLINCLOCK un seul mot, EAST|NORTHEAST) L=7 kw=${kw.join(',')} s1=STD s2=STD forme=C-P\n`);
console.log(ct);
