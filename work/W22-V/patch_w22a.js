// work/W22-V/patch_w22a.js : session principale, vague 22. Deux retouches apres le premier passage des temoins :
// (1) verif_w22a.js : 7e argument « tout » = lister aussi les cellules coherentes a moins de 3 verifications des petits
//     lots (aucun troisieme etage, AC, AP2), pour pouvoir controler un temoin de bord ; (2) w22a_temoins.js : quatre
//     temoins n'avaient que 0 a 2 verifications (decalages trop grands) : decalages rendus testables, et un temoin de
//     bord WA13 (L1 = 43, aucun troisieme etage) ajoute. Usage : node work/W22-V/patch_w22a.js
'use strict';
const fs = require('fs'); let n = 0;
function rep(f, a, b) { let s = fs.readFileSync(f, 'utf8'); if (s.split(a).length !== 2) throw new Error('motif absent ou multiple dans ' + f + ' : ' + a.slice(0, 50)); fs.writeFileSync(f, s.replace(a, b)); n++; }
const V = 'work/W22-V/verif_w22a.js', T = 'work/W22-V/w22a_temoins.js';
rep(V, "AVECGR = process.argv[6] === 'GR';", "AVECGR = process.argv[6] === 'GR', TOUT = process.argv[7] === 'tout';");
rep(V, "if (v >= 3) cel +=", "if (v >= 3 || (TOUT && '123'.includes(lot[1]))) cel +=");
rep(V, "// Usage   : node work/W22-V/verif_w22a.js <prefixe> <texte debut> <texte fin> [textes ou -] [GR]", "// Usage   : node work/W22-V/verif_w22a.js <prefixe> <texte debut> <texte fin> [textes ou -] [GR ou -] [tout]\n//           (« tout » : liste aussi les cellules coherentes a moins de 3 verifications des lots 1, 2, 3 : temoins de bord)");
rep(T, "{ id: 'WA03', modele: 'X3', tab: 0, L1: 2, s1: 1, y: { t: 'AP', L: 9 }", "{ id: 'WA03', modele: 'X3', tab: 0, L1: 1, s1: 1, y: { t: 'AP', L: 2 }");
rep(T, "{ id: 'WA10', modele: 'X2', tab: 0, L1: 8,", "{ id: 'WA10', modele: 'X2', tab: 0, L1: 1,");
rep(T, "{ id: 'WA11', modele: 'X3', tab: 0, L1: 43,", "{ id: 'WA11', modele: 'X3', tab: 0, L1: 1,");
rep(T, "{ id: 'WA12', modele: 'X4', tab: 0, L1: 12,", "{ id: 'WA12', modele: 'X4', tab: 0, L1: 2,");
rep(T, "y: { t: 'PG', q: 26, d: 25 }, s2: 1, clair: 1, graine: 312 },", "y: { t: 'PG', q: 26, d: 25 }, s2: 1, clair: 1, graine: 312 },\n  { id: 'WA13', modele: 'X3', tab: 0, L1: 43, s1: -1, y: { t: '-' }, s2: 0, clair: 0, graine: 313 },\n  { id: 'WA14', modele: 'X2', tab: 1, L1: 12, s1: 1, y: { t: 'AC', L: 1 }, s2: -1, clair: 2, graine: 314 },");
console.log(n + ' remplacements');
