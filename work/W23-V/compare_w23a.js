// work/W23-V/compare_w23a.js : session principale, vague 23. Compare les comptes du sous-agent W23-A (work/W23-A/res/)
// a mon recomptage d'avance (work/W23-V/x1f_k4_*_cnt.tsv, programme verif_x1f.js ecrit avant son retour) et a mon
// arbitrage de la vague 22 (work/W22-V/x1_complet_cnt.tsv) pour la regression R0.
//   R0 : (texte, verifications) -> cellules coherentes, tous niveaux.
//   Lots A (autocle par le chiffre en troisieme etage) et B (fenetre, places a, b, c) : niveaux 1 et plus, sur les
//   textes que j'ai recomptes (A : K4 + 20 melanges ; B : K4 + M01 a M03). Le niveau 0 n'est pas compare : le sous-agent
//   y compte aussi les cellules sans equation, moi seulement les cellules qui en ont.
// Usage : node work/W23-V/compare_w23a.js > work/W23-V/compare_w23a.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t'));
function cmp(nom, mien, agent, vmin) { const A = new Map(), M = new Map(), textes = new Set(mien.map(x => x.t));
  for (const x of mien) if (x.v >= vmin) M.set(x.t + '|' + x.v, x.n); for (const x of agent) if (x.v >= vmin && textes.has(x.t)) A.set(x.t + '|' + x.v, x.n);
  let same = 0, diff = 0; const ex = []; for (const k of new Set([...A.keys(), ...M.keys()])) { if (A.get(k) === M.get(k)) same++; else { diff++; if (ex.length < 6) ex.push(k + ' : ici ' + M.get(k) + ', sous-agent ' + A.get(k)); } }
  const k4 = [...M.entries()].filter(([k]) => k.startsWith('K4|')).map(([k, n]) => k.split('|')[1] + ':' + n).join(' ');
  console.log(nom + ' : textes compares ' + textes.size + ', valeurs identiques ' + same + ', ecarts ' + diff + ' ; K4 (verifications:cellules) ' + k4); for (const e of ex) console.log('    ECART ' + e); }
cmp('R0 (masque puis autocle, sans troisieme etage)', lis('work/W22-V/x1_complet_cnt.tsv').map(f => ({ t: f[0], v: +f[1], n: +f[2] })), lis('work/W23-A/res/R0_cnt.tsv').map(f => ({ t: f[0], v: +f[1], n: +f[2] })), 0);
const ag = { A: lis('work/W23-A/res/A_tsv.txt'), B: lis('work/W23-A/res/B_tsv.txt') };
cmp('A (autocle par le chiffre)', lis('work/W23-V/x1f_k4_A_cnt.tsv').map(f => ({ t: f[1], v: +f[2], n: +f[3] })), ag.A.map(f => ({ t: f[2], v: +f[3], n: +f[4] })), 1);
for (const pl of ['a', 'b', 'c']) cmp('B place ' + pl + ' (fenetre)', lis('work/W23-V/x1f_k4_B' + pl + '_cnt.tsv').map(f => ({ t: f[1], v: +f[2], n: +f[3] })), ag.B.filter(f => f[1] === pl).map(f => ({ t: f[2], v: +f[3], n: +f[4] })), 1);
