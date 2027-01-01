// compare_w25b_p1.js : session principale (19/12). Compare les comptes du sous-agent W25-B, partie 1 (jeux 25 et 26,
// work/W25-B/res/), a mes recomptages (work/W25-V/w25b_b1_j<jeu>_*, w25b_b2_j<jeu>_*, w25b_b2b_j<jeu>_*) :
//   P1b (masque + cle + pas progressif) par texte et par niveau, puis K4 par (place, p) ;
//   P2a (deux cles + pas sur une troisieme periode) par texte et par niveau ;
//   P2b (une cle + deux pas) : nombre de systemes coherents par texte.
// Usage : node work/W25-V/compare_w25b_p1.js > work/W25-V/compare_w25b_p1.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
const ids = lis('work/W13-K/textes_nul.txt').map(f => f[0]);
for (const jeu of [25, 26]) {
  console.log('## jeu ' + jeu + (jeu === 25 ? ' (delta -1, lettre en trop)' : ' (delta +1, lettre omise)'));
  { const A = lis('work/W25-B/res/P1b_j' + jeu + '_textes.tsv'), M = lis('work/W25-V/w25b_b1_j' + jeu + '_textes.tsv'), ha = A[0], hm = M[0], mm = new Map(M.slice(1).map(f => [f[0], f])); let same = 0, diff = 0; const ex = [];
    for (const f of A.slice(1)) { const g = mm.get(f[0]); if (!g) { diff++; continue; } for (let v = 0; v <= 12; v++) { const a = +f[ha.indexOf('v' + v)], b = +g[hm.indexOf('v' + v)]; if (a === b) same++; else { diff++; if (ex.length < 6) ex.push(f[0] + ' v' + v + ' : ici ' + b + ', sous-agent ' + a); } } if (+f[1] === +g[1]) same++; else { diff++; if (ex.length < 6) ex.push(f[0] + ' total : ici ' + g[1] + ', sous-agent ' + f[1]); } }
    const k4a = A.find(f => f[0] === 'K4'), k4m = mm.get('K4');
    console.log('P1b par texte et par niveau : valeurs identiques ' + same + ', ecarts ' + diff + ' ; K4 coherentes : ici ' + k4m[1] + ', sous-agent ' + k4a[1]); for (const e of ex) console.log('    ECART ' + e);
    const T = lis('work/W25-B/res/P1b_j' + jeu + '_types.tsv'), ht = T[0], my = new Map(lis('work/W25-V/w25b_b1_j' + jeu + '_types.tsv').slice(1).filter(f => f[0] === 'K4').map(f => [f[1] + '|' + f[2], +f[3]])); let s2 = 0, d2 = 0; const e2 = [];
    for (const f of T.slice(1)) { const k = f[0] + '|' + f[1], a = +f[ht.indexOf('K4_coherentes')], b = my.get(k) || 0; if (a === b) s2++; else { d2++; if (e2.length < 6) e2.push(k + ' : ici ' + b + ', sous-agent ' + a); } }
    console.log('P1b, K4 par (place, p) : valeurs identiques ' + s2 + ', ecarts ' + d2); for (const e of e2) console.log('    ECART ' + e);
    const niv = f => { let x = 0; for (let v = 0; v <= 12; v++) if (+f[hm.indexOf('v' + v)]) x = v; return x; };
    console.log('    niveau maximal (ici) : K4 ' + niv(k4m) + ', melanges ' + Math.max(...M.slice(1).filter(f => f[0] !== 'K4').map(niv))); }
  { const A = new Map(); for (const f of lis('work/W25-B/res/P2a_j25_26_comptes.tsv').slice(1)) if (f[0] === 'P2a' && +f[1] === jeu) A.set(ids[+f[2]] + '|' + f[3], +f[4]);
    const M = new Map(lis('work/W25-V/w25b_b2_j' + jeu + '_Q_cnt.tsv').slice(1).map(f => [f[0] + '|' + f[1], +f[2]])); let same = 0, diff = 0, max4 = 0, maxM = 0; const ex = [];
    for (const k of new Set([...A.keys(), ...M.keys()])) { if (A.get(k) === M.get(k)) same++; else { diff++; if (ex.length < 6) ex.push(k + ' : ici ' + M.get(k) + ', sous-agent ' + A.get(k)); } }
    for (const k of M.keys()) { const [id, v] = k.split('|'); if (id === 'K4') max4 = Math.max(max4, +v); else maxM = Math.max(maxM, +v); }
    console.log('P2a par texte et par niveau : valeurs identiques ' + same + ', ecarts ' + diff + ' ; niveau maximal (ici) : K4 ' + max4 + ', melanges ' + maxM); for (const e of ex) console.log('    ECART ' + e); }
  { const A = lis('work/W25-B/res/P2b_j25_26_comptes.tsv').slice(1).filter(f => +f[1] === jeu), M = lis('work/W25-V/w25b_b2b_j' + jeu + '_cnt.tsv').slice(1), tot = M.reduce((s, f) => s + (+f[2]), 0);
    console.log('P2b : systemes coherents, tous textes : ici ' + tot + ' (sur ' + M[0][1] + ' systemes par texte), sous-agent ' + A.reduce((s, f) => s + (+f[4]), 0) + ' (' + A.length + ' lignes)'); }
}
