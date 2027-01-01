// work/W24-V/compare_w24a.js : session principale, vague 24. Compare mes recomptages de W24-A aux comptes du sous-agent.
// Partie 1 (verif_w24a.js, formes F1-F3) : cellules testables et cellules coherentes a 6 verifications ou plus, par texte
//   (work/W24-A/k4_p1_cnt.tsv). Partie 2 (verif_w24a2.js, lots AAA AAR AAG ARR ARG AGG) : systemes coherents par texte
//   et par nombre de verifications, a 4 ou plus (work/W24-A/k4_<lot>_cnt.tsv).
// Usage : node work/W24-V/compare_w24a.js > work/W24-V/compare_w24a.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
{ const A = lis('work/W24-A/k4_p1_cnt.tsv').slice(1); for (const F of ['F1', 'F2', 'F3']) { const M = new Map(lis('work/W24-V/w24a_k4_' + F + '_cnt.tsv').slice(1).map(f => [f[0], f])); let s = 0, e = 0; const ex = [];
    for (const f of A.filter(x => x[1] === F)) { const g = M.get(f[0]), som = t => t.trim().split(/\s+/).slice(2).reduce((a, b) => a + (+b), 0), coh6 = som(f[5]) + som(f[6]);
      for (const [nom, a, b] of [['testables', +f[3], +g[2]], ['coherentes a 6 ou plus', coh6, +g[4]]]) { if (a === b) s++; else { e++; if (ex.length < 4) ex.push(f[0] + ' ' + nom + ' : ici ' + b + ', sous-agent ' + a); } } }
    console.log('partie 1, ' + F + ' : valeurs identiques ' + s + ', ecarts ' + e); for (const x of ex) console.log('    ECART ' + x); } }
let totS = 0, totD = 0;
for (const lot of ['AAA', 'AAR', 'AAG', 'ARR', 'ARG', 'AGG']) { const fich = ['', '_t7', '_t14'].map(x => 'work/W24-V/w24a2_k4_' + lot + x + '_cnt.tsv').filter(f => fs.existsSync(f)); if (!fich.length) { console.log('partie 2, ' + lot + ' : pas encore recompte'); continue; }
  const M = new Map(), textes = new Set(lis('work/W24-V/w24a2_k4_' + lot + '_log.txt').slice(1).map(f => f[0].split(' : ')[0])); for (const f of fich) { for (const x of lis(f).slice(1)) M.set(x[0] + '|' + x[1], +x[2]); for (const x of lis(f.replace('_cnt.tsv', '_log.txt')).slice(1)) textes.add(x[0].split(' : ')[0]); }
  const A = new Map(lis('work/W24-A/k4_' + lot + '_cnt.tsv').slice(1).filter(f => /^\d+$/.test(f[1]) && textes.has(f[0])).map(f => [f[0] + '|' + f[1], +f[2]])); let s = 0, e = 0; const ex = [];
  for (const k of new Set([...A.keys(), ...M.keys()])) { if (A.get(k) === M.get(k)) s++; else { e++; if (ex.length < 4) ex.push(k + ' : ici ' + M.get(k) + ', sous-agent ' + A.get(k)); } }
  console.log('partie 2, ' + lot + ' (' + [...textes].filter(x => /^(K4|M\d\d)$/.test(x)).length + ' textes) : valeurs identiques ' + s + ', ecarts ' + e + ' ; K4 [' + [...M.entries()].filter(([k]) => k.startsWith('K4|')).map(([k, n]) => k.slice(3) + ':' + n).join(' ') + ']'); for (const x of ex) console.log('    ECART ' + x); totS += s; totD += e; }
console.log('TOTAL partie 2 : valeurs identiques ' + totS + ', ecarts ' + totD);
