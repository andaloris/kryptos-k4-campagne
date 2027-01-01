'use strict';
// regcmp24b.js (W24-B) : REGRESSION R0 de la partie 2a : res/reg_P2a_comptes.tsv (run24b.js P2a_reg : q dans {p1,p2}, 25 jeux, 21 textes) contre work/W17-A/res/k4_A3_comptes.tsv (E57 A3).
// Usage : node regcmp24b.js > regcmp24b_out.txt
const fs = require('fs');
const rd = (f) => { const m = new Map(); fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).forEach((l) => { const [, j, t, k, c] = l.split('\t'); m.set(j + '|' + t + '|' + k, +c); }); return m; };
const a = rd('res/reg_P2a_comptes.tsv'), b = rd('../W17-A/res/k4_A3_comptes.tsv'); let bad = 0, n = 0, tot = 0;
for (let j = 0; j <= 24; j++) for (let t = 0; t <= 20; t++) for (let k = 1; k <= 39; k++) { const x = a.get(j + '|' + t + '|' + k) || 0, y = b.get(j + '|' + t + '|' + k) || 0; n++; tot += y; if (x !== y) { bad++; if (bad < 6) console.log('ECART jeu ' + j + ' texte ' + t + ' k=' + k + ' : W24-B ' + x + ' vs E57 A3 ' + y); } }
console.log('R0 partie 2a : 25 jeux x 21 textes, ' + n + ' comptes (jeu, texte, niveau) compares, ' + tot + ' systemes coherents au total, ecarts ' + bad + ' -> ' + (bad === 0 ? 'IDENTIQUE a E57 A3' : 'ECART'));
