// compare_w25b_p2.js : session principale (19/12). Compare mes recomptages de la partie 2 de W25-B
// (work/W25-V/w25b_p2_<lot>_d<delta>_cnt.tsv, produits par verif_w25b_p2.js) :
//   delta 0  : a mes comptes de la vague 24 (work/W24-V/w24a2_k4_<lot>_cnt.tsv), sur les textes recomptes ici ;
//   delta +1 / -1 : aux comptes du sous-agent (work/W25-B/res/dp1_<lot>_texte_v.tsv, dm1_...), sur les memes textes.
// Une valeur = (texte, nombre de verifications) -> systemes coherents. Les textes recomptes sont lus dans mon journal
// (<prefixe>_log.txt). Donne aussi, pour K4, les systemes a 6 verifications ou plus (ici / sous-agent).
// Les passes par tranches de textes (fichiers ..._t<premier>_cnt.tsv de lance_w25b_p2_suite.sh) sont reunies.
// Usage : node work/W25-V/compare_w25b_p2.js > work/W25-V/compare_w25b_p2.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#')).map(l => l.split('\t'));
const LOTS = ['AAA', 'AAR', 'AAG', 'ARR', 'ARG', 'AGG'];
for (const d of [0, 1, -1]) { console.log('## delta ' + d + (d === 0 ? ' (regression contre mes comptes de la vague 24)' : ' (contre le sous-agent W25-B)'));
  for (const lot of LOTS) { const base0 = 'work/W25-V/w25b_p2_' + lot + '_d' + d, bases = [base0].concat([1, 3, 4, 7, 14].map(t => base0 + '_t' + t)).filter(x => fs.existsSync(x + '_cnt.tsv')); if (!bases.length) { console.log(lot + ' : non recompte'); continue; }
    const textes = [].concat(...bases.map(bs => fs.readFileSync(bs + '_log.txt', 'utf8').split(/\r?\n/).slice(1).map(l => l.split(' : ')[0]).filter(x => /^(K4|M\d\d)$/.test(x)))), ST = new Set(textes);
    const M = new Map([].concat(...bases.map(bs => lis(bs + '_cnt.tsv').slice(1))).map(f => [f[0] + '|' + f[1], +f[2]]));
    const ref = d === 0 ? 'work/W24-V/w24a2_k4_' + lot + '_cnt.tsv' : 'work/W25-B/res/' + (d === 1 ? 'dp1' : 'dm1') + '_' + lot + '_texte_v.tsv';
    let R = lis(ref).slice(1); if (d === 0 && lot === 'AGG') for (const s of ['_t7', '_t14']) R = R.concat(lis('work/W24-V/w24a2_k4_AGG' + s + '_cnt.tsv').slice(1));
    const A = new Map(R.filter(f => ST.has(f[0])).map(f => [f[0] + '|' + f[1], +f[2]])); let same = 0, diff = 0; const ex = [];
    for (const k of new Set([...A.keys(), ...M.keys()])) { if (A.get(k) === M.get(k)) same++; else { diff++; if (ex.length < 8) ex.push(k + ' : ici ' + M.get(k) + ', reference ' + A.get(k)); } }
    const s6 = mp => { let s = 0; for (const [k, n] of mp) { const [id, v] = k.split('|'); if (id === 'K4' && +v >= 6) s += n; } return s; };
    console.log(lot + ' : ' + textes.length + ' textes (' + textes[0] + (textes.length > 1 ? ' a ' + textes[textes.length - 1] : '') + ') ; valeurs identiques ' + same + ', ecarts ' + diff + ' ; K4 a 6 verifications ou plus : ici ' + s6(M) + ', reference ' + s6(A));
    for (const e of ex) console.log('    ECART ' + e); } }
