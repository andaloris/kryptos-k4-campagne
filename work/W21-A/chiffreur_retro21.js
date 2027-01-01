// W21-A chiffreur_retro21.js : CHIFFREUR de temoins plantes de la seconde partie (cle a retroaction). ECRIT A PART : n'importe pas retro21.js ; ne lit pas K4.
// Modele : kappa_i = A(C_i) + sg*A(P_i) (sg = -1 pour la forme C-P, flux v pair ; +1 pour C+P, v impair ; A = std si v < 2, KRYPTOS sinon), donc A(C_i) = kappa_i - sg*A(P_i).
//   R1 : kappa_i = a*kappa_(i-1) + b*x_(i-L) + e (x = A(C) ou A(P)) ; R2 : kappa_i = a*kappa_(i-1) + b*kappa_(i-2) + e ; R3 : kappa_i = a*kappa_(i-L) + e.
//   Les valeurs de depart (i trop petit pour la recurrence) sont tirees au hasard. Le clair est celui de work/W4-G/clairs.txt (97 lettres, mots connus aux bonnes positions).
// Usage : node chiffreur_retro21.js     Sorties : temoins_retro21.json (specification), temoins_retro21.txt (lignes "id<TAB>chiffre de 97 lettres").
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
let seed = 31415926; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; const ri = n => Math.floor(rnd() * n); const mod = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync(path.join(W, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
// [id, modele, clair, flux v, x, L, a, b, e]
const SPEC = [
  ['TR1_1', 'R1', 0, 0, 'C', 52, 3, 5, 7], ['TR1_2', 'R1', 1, 3, 'P', 5, 9, 17, 3], ['TR1_3', 'R1', 2, 1, 'C', 96, 7, 11, 2], ['TR1_4', 'R1', 3, 2, 'C', 1, 25, 4, 19],
  ['TR2_1', 'R2', 0, 0, '-', 0, 3, 5, 7], ['TR2_2', 'R2', 1, 2, '-', 0, 25, 2, 11], ['TR2_3', 'R2', 2, 3, '-', 0, 11, 24, 0],
  ['TR3_1', 'R3', 0, 0, '-', 52, 3, 0, 5], ['TR3_2', 'R3', 1, 1, '-', 42, 7, 0, 9], ['TR3_3', 'R3', 2, 3, '-', 2, 5, 0, 21], ['TR3_4', 'R3', 3, 2, '-', 40, 19, 0, 1]
];
const out = [];
for (const [id, mo, ic, v, x, L, a, b, e] of SPEC) {
  const A = ALPH[v >> 1], sg = (v & 1) ? 1 : -1, P = clairs[ic], pa = Array.from(P, ch => A.indexOf(ch)), kap = new Array(97).fill(0), ca = new Array(97).fill(0);
  for (let i = 0; i < 97; i++) {
    let k;
    if (mo === 'R1') k = (i >= 1 && i >= (x === 'C' ? L : L)) ? mod(a * kap[i - 1] + b * (x === 'C' ? ca[i - L] : pa[i - L]) + e) : ri(26);
    else if (mo === 'R2') k = i >= 2 ? mod(a * kap[i - 1] + b * kap[i - 2] + e) : ri(26);
    else k = i >= L ? mod(a * kap[i - L] + e) : ri(26);
    kap[i] = k; ca[i] = mod(k - sg * pa[i]);
  }
  out.push({ id, modele: mo, v, x, L, a, b, e, clair: P, chiffre: ca.map(z => A[z]).join('') });
}
fs.writeFileSync(path.join(D, 'temoins_retro21.json'), JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(D, 'temoins_retro21.txt'), out.map(o => o.id + '\t' + o.chiffre).join('\n') + '\n');
console.log(out.map(o => o.id + ' ' + o.modele + ' v' + o.v + ' x' + o.x + ' L' + o.L + ' a' + o.a + ' b' + o.b + ' e' + o.e).join('\n'));
