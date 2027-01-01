// compare_p3.js -- session principale, 19/12.
// But : comparer mon recomptage partiel du lot cle-mot (work/W20-V/p3_<X>_cnt.tsv, verif_p3.js) aux comptes de
//       W20-A (work/W20-A/k4_p3_*_cnt.tsv), cellule par cellule et texte par texte, pour les colonnes que j'ai.
// Regle : l'agent note "aUn" quand n appels ne sont pas resolus ; accord si a <= mien <= a + n. Mon solveur
//       n'a aucun non resolu (dit dans mes _log.txt).
// Usage : node work/W20-V/compare_p3.js <mon prefixe>=<filtre> [...] > work/W20-V/compare_p3.txt
//   filtre = expression reguliere sur le nom des fichiers de l'agent a sommer (ex. p3_THEM=_THEM_ p3_D8=_D8-8_ p3_K4=_D ).
//   Sans filtre, les lots THEM et DICT se melangeraient : leurs cellules (systeme, longueur) portent le meme nom.
'use strict';
const fs = require('fs'), path = require('path');
const A = path.join(__dirname, '..', 'W20-A'), V = __dirname;
// table de l'agent : cellule -> texte -> [coh, nr], sommee sur tous ses lots (une cellule porte la longueur p)
function tableAgent(filtre) { const ag = new Map(); const re = new RegExp(filtre);
for (const f of fs.readdirSync(A).filter(x => /^k4_p3_.*_cnt\.tsv$/.test(x) && re.test(x))) {
  const L = fs.readFileSync(path.join(A, f), 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => x.split('\t')), ent = L[0];
  for (const c of L.slice(1)) { if (!ag.has(c[0])) ag.set(c[0], new Map()); const m = ag.get(c[0]);
    for (let j = 2; j < ent.length; j++) { const v = c[j], a = parseInt(v, 10), n = v.includes('u') ? parseInt(v.split('u')[1], 10) : 0, x = m.get(ent[j]) || [0, 0]; x[0] += a; x[1] += n; m.set(ent[j], x); } }
} return ag; }
for (const arg of process.argv.slice(2)) { const [pre, filtre] = arg.split('='), ag = tableAgent(filtre || '.');
  const L = fs.readFileSync(path.join(V, pre + '_cnt.tsv'), 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => x.split('\t')), ent = L[0];
  let egal = 0, marge = 0, hors = 0, absent = 0, totM = 0, totA = 0, nrA = 0; const ex = [], parTexte = {};
  for (const c of L.slice(1)) { const m = ag.get(c[0]);
    for (let j = 1; j < ent.length; j++) { const mien = parseInt(c[j], 10); if (c[j].includes('u')) throw new Error('non resolu chez moi');
      if (!m || !m.has(ent[j])) { absent++; continue; } const [a, n] = m.get(ent[j]); totM += mien; totA += a; nrA += n; parTexte[ent[j]] = (parTexte[ent[j]] || 0) + mien;
      if (mien === a) egal++; else if (mien >= a && mien <= a + n) marge++; else { hors++; if (ex.length < 12) ex.push(c[0] + ' ' + ent[j] + ' : moi ' + mien + ', agent ' + a + (n ? 'u' + n : '')); } } }
  console.log('== ' + pre + ' : ' + (L.length - 1) + ' cellules x ' + (ent.length - 1) + ' textes');
  console.log('  ' + fs.readFileSync(path.join(V, pre + '_log.txt'), 'utf8').trim());
  console.log('  valeurs egales ' + egal + ' ; dans la marge des non resolus de l\'agent ' + marge + ' ; HORS MARGE ' + hors + ' ; cellules absentes chez l\'agent ' + absent);
  console.log('  total coherents : moi ' + totM + ', agent ' + totA + ' (+' + nrA + ' non resolus)');
  console.log('  mes coherents par texte : ' + ent.slice(1).map(t => t + '=' + (parTexte[t] || 0)).join(' '));
  for (const e of ex) console.log('  ECART ' + e);
}
