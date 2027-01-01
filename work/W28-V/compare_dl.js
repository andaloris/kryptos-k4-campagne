// compare_dl.js : session principale, vague 28 (26/12). Compare mon recomptage a part (work/W28-V/dl/<C3|P2A|C5>_cnt.tsv,
// produit par verif_dlots.js) aux comptes du sous-agent W28-A (work/W28-A/res/<c3|p2a|c5>_textes.tsv) : lignes
// (jeu, texte, verifications, nombre de cellules coherentes), 25 jeux x 21 textes ; puis rappelle, d'apres mes logs,
// les cellules DISTINCTES de K4 (coherentes sur un jeu au moins ; nouvelles hors jeu 0) et le maximum de verifications.
// Usage : node work/W28-V/compare_dl.js > work/W28-V/compare_dl.txt
'use strict';
const fs = require('fs');
const lit = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t').join(' '));
for (const [moi, ag] of [['C3', 'c3'], ['P2A', 'p2a'], ['C5', 'c5']]) { const fm = 'work/W28-V/dl/' + moi + '_cnt.tsv', fa = 'work/W28-A/res/' + ag + '_textes.tsv';
  if (!fs.existsSync(fm) || !fs.existsSync(fa)) { console.log('LOT ' + moi + ' : fichier absent'); continue; }
  const M = new Set(lit(fm)), A = new Set(lit(fa)); let ecarts = 0; const ex = [];
  for (const l of M) if (!A.has(l)) { ecarts++; if (ex.length < 4) ex.push('moi seul : ' + l); } for (const l of A) if (!M.has(l)) { ecarts++; if (ex.length < 4) ex.push('agent seul : ' + l); }
  let vK = -1, vM = -1, somK = 0; for (const l of M) { const f = l.split(' '); if (f[1] === 'K4') { vK = Math.max(vK, +f[2]); if (f[0] === '0') somK += +f[3]; } else vM = Math.max(vM, +f[2]); }
  const log = fs.readFileSync('work/W28-V/dl/' + moi + '_log.txt', 'utf8').split(/\r?\n/).find(l => l.startsWith('K4 ')) || '';
  console.log('LOT ' + moi + ' : lignes (jeu, texte, verifications) : moi ' + M.size + ', agent ' + A.size + ' ; ecarts : ' + ecarts);
  console.log('  K4 coherent au jeu 0 : ' + somK + ' ; verifications maximales, tous jeux : K4 ' + vK + ' ; melanges ' + vM + ' (-1 = aucune cellule coherente)');
  console.log('  ' + log.replace(/ \(\d+ s\)$/, '')); for (const e of ex) console.log('  ECART ' + e); }
