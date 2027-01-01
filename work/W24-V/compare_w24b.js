// work/W24-V/compare_w24b.js : session principale, vague 24. Compare les comptes du sous-agent W24-B (work/W24-B/res/,
// jeu de base) a mes recomptages : partie 1 (verif_w24b1.js : masque + cle + pas progressif, lot P1b, 650 flux, p 1-12)
// par texte et par nombre de verifications, puis par (place, p) pour K4 ; partie 2 (verif_w24b2.js : deux cles + pas sur
// une troisieme periode, lot P2a) par texte et par nombre de verifications.
// Usage : node work/W24-V/compare_w24b.js > work/W24-V/compare_w24b.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
{ const A = lis('work/W24-B/res/P1b_j0_textes.tsv'), M = lis('work/W24-V/w24b1_k4_textes.tsv'), ha = A[0], hm = M[0], mm = new Map(M.slice(1).map(f => [f[0], f])); let same = 0, diff = 0; const ex = [];
  for (const f of A.slice(1)) { const g = mm.get(f[0]); if (!g) { diff++; continue; } for (let v = 0; v <= 12; v++) { const a = +f[ha.indexOf('v' + v)], b = +g[hm.indexOf('v' + v)]; if (a === b) same++; else { diff++; if (ex.length < 6) ex.push(f[0] + ' v' + v + ' : ici ' + b + ', sous-agent ' + a); } } if (+f[1] === +g[1]) same++; else { diff++; if (ex.length < 6) ex.push(f[0] + ' total : ici ' + g[1] + ', sous-agent ' + f[1]); } }
  console.log('partie 1 (P1b, jeu de base), par texte et par niveau : valeurs identiques ' + same + ', ecarts ' + diff); for (const e of ex) console.log('    ECART ' + e);
  const T = lis('work/W24-B/res/P1b_j0_types.tsv'), ht = T[0], my = new Map(lis('work/W24-V/w24b1_k4_types.tsv').slice(1).filter(f => f[0] === 'K4').map(f => [f[1] + '|' + f[2], +f[3]])); let s2 = 0, d2 = 0; const e2 = [];
  for (const f of T.slice(1)) { const k = f[0] + '|' + f[1], a = +f[ht.indexOf('K4_coherentes')], b = my.get(k) || 0; if (a === b) s2++; else { d2++; if (e2.length < 6) e2.push(k + ' : ici ' + b + ', sous-agent ' + a); } }
  console.log('partie 1, K4 par (place, p) : valeurs identiques ' + s2 + ', ecarts ' + d2); for (const e of e2) console.log('    ECART ' + e);
  console.log('    K4, cellules coherentes par p (ici) : ' + Array.from({ length: 12 }, (_, i) => (i + 1) + ':' + ['a', 'b', 'c', 'd'].reduce((s, t) => s + (my.get(t + '|' + (i + 1)) || 0), 0)).join(' ')); }
{ const ids = lis('work/W13-K/textes_nul.txt').map(f => f[0]), A = new Map(); for (const f of lis('work/W24-B/res/P2a_comptes.tsv').slice(1)) if (f[0] === 'P2a' && f[1] === '0') A.set(ids[+f[2]] + '|' + f[3], +f[4]);
  const M = new Map(lis('work/W24-V/w24b2_Q_cnt.tsv').slice(1).map(f => [f[0] + '|' + f[1], +f[2]])); let same = 0, diff = 0; const ex = [];
  for (const k of new Set([...A.keys(), ...M.keys()])) { if (A.get(k) === M.get(k)) same++; else { diff++; if (ex.length < 6) ex.push(k + ' : ici ' + M.get(k) + ', sous-agent ' + A.get(k)); } }
  console.log('partie 2 (P2a, jeu de base), par texte et par niveau : valeurs identiques ' + same + ', ecarts ' + diff); for (const e of ex) console.log('    ECART ' + e); }
