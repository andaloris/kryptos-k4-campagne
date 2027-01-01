// work/W24-V/compare_w24c.js : session principale, vague 24. Compare mes recomptages de W24-C (verif_w24c.js, sorties
// work/W24-V/w24c_k4_<lot>_d<delta>_cnt.tsv et _k4v4.tsv) aux comptes du sous-agent (work/W24-C/res_dp1, res_dm1 :
// <lot>_tsv.tsv « texte, verifications, systemes coherents » ; work/W24-C/k4_v4_liste.tsv : cellules de K4 a 4
// verifications ou plus). Usage : node work/W24-V/compare_w24c.js > work/W24-V/compare_w24c.txt
'use strict';
const fs = require('fs'), lis = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
const NOMS = { P_AC: 'L0_P_AC', P_ACAC: 'L2_P_ACAC', P_ACPG: 'L4_P_ACPG', P_ACRK: 'L0_P_ACRK', P_ACGR: 'L2_P_ACGR', M_PGAC: 'L5_M_PGAC', M_RKAC: 'L5_M_RKAC', M_GRAC: 'L5_M_GRAC', P_PG: 'L0_P_PG', P_RK: 'L0_P_RK', P_GR: 'L0_P_GR', C_PG: 'L0_C_PG', C_RK: 'L0_C_RK', C_GR: 'L0_C_GR' };
const V4 = lis('work/W24-C/k4_v4_liste.tsv').slice(1); let totS = 0, totD = 0, lots = 0, v4s = 0, v4d = 0;
for (const d of [1, -1]) for (const [moi, ag] of Object.entries(NOMS)) { const fm = 'work/W24-V/w24c_k4_' + moi + '_d' + d + '_cnt.tsv', fa = 'work/W24-C/' + (d === 1 ? 'res_dp1' : 'res_dm1') + '/' + ag + '_tsv.tsv';
  if (!fs.existsSync(fm)) { console.log(moi + ' delta ' + d + ' : pas encore recompte'); continue; } if (!fs.existsSync(fa)) { console.log(moi + ' delta ' + d + ' : fichier du sous-agent absent (' + fa + ')'); continue; }
  const A = new Map(lis(fa).slice(1).map(f => [f[0] + '|' + f[1], +f[2]])), M = new Map(lis(fm).slice(1).map(f => [f[0] + '|' + f[1], +f[2]])); let s = 0, e = 0; const ex = [];
  for (const k of new Set([...A.keys(), ...M.keys()])) { if (A.get(k) === M.get(k)) s++; else { e++; if (ex.length < 4) ex.push(k + ' : ici ' + M.get(k) + ', sous-agent ' + A.get(k)); } }
  const k4 = [...M.entries()].filter(([k]) => k.startsWith('K4|')).map(([k, n]) => k.slice(3) + ':' + n).join(' ');
  const mv = lis('work/W24-V/w24c_k4_' + moi + '_d' + d + '_k4v4.tsv').slice(1).map(f => [f[3].split('|')[0], f[4].split('|')[0], f[5], f[6], f[7], f[8]].join(' ')).sort(), av = V4.filter(f => +f[0] === d && f[1] === ag).map(f => f.slice(2).join(' ')).sort();
  const lm = moi.includes('PG') ? '(etiquettes de cle progressive non comparees)' : (mv.join(';') === av.join(';') ? 'identiques' : 'DIFFERENTES');
  if (!moi.includes('PG')) { if (mv.join(';') === av.join(';')) v4s += mv.length; else v4d++; }
  console.log(moi.padEnd(7) + ' delta ' + String(d).padStart(2) + ' : valeurs identiques ' + s + ', ecarts ' + e + ' ; K4 [' + k4 + '] ; cellules de K4 a 4 verifications ou plus : ici ' + mv.length + ', sous-agent ' + av.length + ' ' + lm); for (const x of ex) console.log('    ECART ' + x); totS += s; totD += e; lots++; }
console.log('TOTAL : ' + lots + ' lots-deltas compares, valeurs identiques ' + totS + ', ecarts ' + totD + ' ; cellules de K4 a 4 verifications ou plus identiques ' + v4s + ', listes differentes ' + v4d);
