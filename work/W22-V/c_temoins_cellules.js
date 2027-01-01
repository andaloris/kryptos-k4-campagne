// work/W22-V/c_temoins_cellules.js : session principale, vague 22. Prepare le passage de MES 9 temoins « masque + cle
// periodique + flux » de la vague 21 (work/W21-V/mv_tem_*.txt, secrets mv_tem_secrets.json) dans le solveur de W22-C
// (work/W22-C/resout.js) : ecrit, par famille et decalage, le fichier des cellules plantees au format du sous-agent
// (texte, flux, type, p, tableau, signe), avec les DEUX valeurs du signe (0 et 1) faute de connaitre sa convention.
// Usage : node work/W22-V/c_temoins_cellules.js    Sorties : work/W22-V/c_tem_<GR|RK>_<delta>_cellules.tsv
'use strict';
const fs = require('fs'), S = JSON.parse(fs.readFileSync('work/W21-V/mv_tem_secrets.json', 'utf8')), par = new Map();
for (const w of S) { const k = w.fam + '_' + w.delta, flux = w.fam === 'GR' ? w.amorce.length + ':' + w.amorce + ':R' + w.regle : w.ligne + '@' + w.o; if (!par.has(k)) par.set(k, 'texte\tflux\ttype\tp\ttableau\tsigne\n'); for (const si of [0, 1]) par.set(k, par.get(k) + [w.id, flux, w.type, w.p, w.tab, si].join('\t') + '\n'); }
for (const [k, t] of par) { fs.writeFileSync('work/W22-V/c_tem_' + k + '_cellules.tsv', t); console.log(k + ' : ' + (t.split('\n').length - 2) + ' cellules'); }
