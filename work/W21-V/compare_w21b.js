// work/W21-V/compare_w21b.js : session principale, vague 21. Comparaison des comptes de W21-B (masque libre + cle
// periodique libre + un flux ; partie 1, D1a, D1b, regression) avec mon recomptage fait a part (verif_mv.js).
// Compare : (1) par texte : nombre de cellules coherentes et histogramme v0..v12, v13+ (21 textes) ;
//           (2) par (type, p) : cellules coherentes de K4, minimum et maximum des 20 melanges ;
//           (3) la LISTE des cellules coherentes de K4 (flux, type, p, tableau, signe, verifications), ensemble contre ensemble.
// Correspondance des lots : p1_gr_j0 = GR delta 0 ; d1a_gr_j25 = GR delta -1 ; d1a_gr_j26 = GR delta +1 ;
//   d1b_rk_j0 = RK delta 0 ; d1b_rk_j25 = RK delta -1 ; d1b_rk_j26 = RK delta +1.
// Fenetres : l'agent les nomme W<rang dans le catalogue> ; mon identifiant ligne@decalage est ramene a ce rang
//   (catalogue reconstruit dans le meme ordre, doublons supprimes) ; base 0 ou 1 essayees, celle qui s'accorde est dite.
// Usage   : node work/W21-V/compare_w21b.js
// Sortie  : work/W21-V/compare_w21b.txt
'use strict';
const fs = require('fs');
const lit = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
const LOTS = [['p1_gr_j0', 'GR_0'], ['d1a_gr_j25', 'GR_-1'], ['d1a_gr_j26', 'GR_1'], ['d1b_rk_j0', 'RK_0'], ['d1b_rk_j25', 'RK_-1'], ['d1b_rk_j26', 'RK_1']];
// rang de catalogue des fenetres
const rang = new Map(); { const vues = new Set(); let n = 0;
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const sub = tx.substr(o, 97); if (vues.has(sub)) continue; vues.add(sub); rang.set(f[0] + '@' + o, n++); } } }
let out = 'compare_w21b.js -- ' + new Date().toLocaleString('fr-FR') + '\n', totalEcarts = 0;
for (const [tagA, tagM] of LOTS) { const pa = 'work/W21-B/res/' + tagA, pm = 'work/W21-V/mv_k4_' + tagM; let ec = 0;
  // (1) par texte
  const A = new Map(lit(pa + '_textes.tsv').slice(1).map(r => [r[0], r.slice(1, 16).map(Number)])), M = new Map(lit(pm + '_textes.tsv').slice(1).map(r => [r[0], r.slice(1, 16).map(Number)]));
  let same = 0, vals = 0; for (const [id, m] of M) { const a = A.get(id); let ok = !!a; if (a) for (let k = 0; k < 15; k++) { vals++; if (a[k] !== m[k]) ok = false; } if (ok) same++; else { ec++; out += '  ECART texte ' + id + ' agent ' + (a || []).join(',') + ' moi ' + m.join(',') + '\n'; } }
  const mel = [...M.entries()].filter(([id]) => id !== 'K4').map(([, m]) => m[0]);
  out += '\n' + tagA + ' (' + tagM + ') : textes identiques ' + same + ' sur ' + M.size + ' (' + vals + ' valeurs) ; K4 ' + M.get('K4')[0] + ' cellules coherentes, melanges ' + Math.min(...mel) + ' a ' + Math.max(...mel) + ', rang de K4 ' + (1 + mel.filter(x => x > M.get('K4')[0]).length) + '/21\n';
  // (2) par (type, p)
  const tp = new Map(); for (const r of lit(pm + '_types.tsv').slice(1)) { const k = r[0] + '|' + r[1], s = tp.get(k) || { k4: 0, mel: [] }; if (r[2] === 'K4') s.k4 = +r[3]; else s.mel.push(+r[3]); tp.set(k, s); }
  let sameT = 0, nT = 0; for (const r of lit(pa + '_types.tsv').slice(1)) { const s = tp.get(r[0] + '|' + r[1]); nT++; const mn = Math.min(...s.mel), mx = Math.max(...s.mel), moy = (s.mel.reduce((x, y) => x + y, 0) / s.mel.length).toFixed(1);
    if (+r[5] === s.k4 && +r[9] === mn && +r[11] === mx && r[10] === moy) sameT++; else { ec++; out += '  ECART type ' + r[0] + ' p=' + r[1] + ' agent K4 ' + r[5] + ' min ' + r[9] + ' moy ' + r[10] + ' max ' + r[11] + ' ; moi K4 ' + s.k4 + ' min ' + mn + ' moy ' + moy + ' max ' + mx + '\n'; } }
  out += '  par (type, p) : ' + sameT + ' lignes identiques sur ' + nT + ' (K4, minimum, moyenne et maximum des melanges)\n';
  // (3) liste des cellules de K4
  const ca = lit(pa + '_k4cells.tsv').slice(1).map(r => [r[0], 'abcd'[+r[1]], r[2], r[3], r[4], r[5]].join('|'));
  const cmBrut = lit(pm + '_cells.tsv').slice(1).filter(r => r[0] === 'K4');
  let meilleur = null; for (const base of (tagM.startsWith('RK') ? [0, 1] : [null])) { const cm = cmBrut.map(r => [base === null ? r[1] : 'W' + (rang.get(r[1]) + base), r[2], r[3], r[4], r[5], r[6]].join('|'));
    const sa = new Set(ca), sm = new Set(cm), communs = cm.filter(x => sa.has(x)).length, res = { base, communs, seulA: ca.filter(x => !sm.has(x)), seulM: cm.filter(x => !sa.has(x)) }; if (!meilleur || res.communs > meilleur.communs) meilleur = res; }
  out += '  cellules coherentes de K4 : agent ' + ca.length + ', moi ' + cmBrut.length + ', communes ' + meilleur.communs + (meilleur.base !== null ? ' (rang de fenetre en base ' + meilleur.base + ')' : '') + ', chez lui seul ' + meilleur.seulA.length + ', chez moi seul ' + meilleur.seulM.length + '\n';
  for (const x of meilleur.seulA.slice(0, 5)) out += '    lui seul : ' + x + '\n'; for (const x of meilleur.seulM.slice(0, 5)) out += '    moi seul : ' + x + '\n';
  ec += meilleur.seulA.length + meilleur.seulM.length; totalEcarts += ec; }
out += '\nECARTS en tout : ' + totalEcarts + '\n';
fs.writeFileSync('work/W21-V/compare_w21b.txt', out); process.stdout.write(out);
