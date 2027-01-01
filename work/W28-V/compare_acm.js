// compare_acm.js : session principale, vague 28 (26/12). Compare mon recomptage a part de la partie 2 « autocle en
// premier » (work/W28-V/acm/AC_textes.tsv et RK_<a>_textes.tsv, produits par verif_acm.js) aux resumes du sous-agent
// (work/W28-A/res/nu/acfirst_<AC|RK>_resume.txt et _textes.tsv) : cellules par texte, cellules a v structurel >= 4
// (K4 ; minimum, moyenne, maximum des melanges), v maximal, cellules coherentes a v >= 4 par texte.
// Usage : node work/W28-V/compare_acm.js > work/W28-V/compare_acm.txt
'use strict';
const fs = require('fs'), lit = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t'));
for (const lot of ['AC', 'RK']) { const fich = lot === 'AC' ? ['work/W28-V/acm/AC_textes.tsv'] : [0, 7, 14].map(a => 'work/W28-V/acm/RK_' + a + '_textes.tsv');
  const M = fich.flatMap(lit), k4 = M.find(f => f[0] === 'K4'), mel = M.filter(f => f[0] !== 'K4'), n4 = mel.map(f => +f[2]);
  const coh4 = f => (f[6] || '').split(' ').filter(Boolean).map(x => x.split(':').map(Number)).filter(x => x[0] >= 4);
  const moi = 'cellules par texte ' + k4[1] + ' ; cellules a v structurel >= vmin : K4 ' + k4[2] + ', melanges min-moy-max ' + Math.min(...n4) + '-' + Math.round(n4.reduce((a, b) => a + b, 0) / n4.length) + '-' + Math.max(...n4) + ' ; v structurel max K4 ' + k4[3] + ', melanges max ' + Math.max(...mel.map(f => +f[3]));
  const ag = fs.readFileSync('work/W28-A/res/nu/acfirst_' + lot + '_resume.txt', 'utf8').split(/\r?\n/)[1].trim();
  const mesCoh = M.flatMap(f => coh4(f).map(x => f[0] + ' ' + x[0] + ' ' + x[1])).sort(), sesCoh = lit('work/W28-A/res/nu/acfirst_' + lot + '_textes.tsv').map(f => f.join(' ')).sort();
  console.log('LOT (AC, M, ' + lot + ') : textes recomptes ' + M.length);
  console.log('  moi   : ' + moi); console.log('  agent : ' + ag); console.log('  ligne de resume ' + (moi === ag ? 'IDENTIQUE' : 'DIFFERENTE'));
  console.log('  cellules coherentes a v >= 4 (texte, v, nombre) : moi [' + mesCoh.join(' ; ') + '] ; agent [' + sesCoh.join(' ; ') + '] : ' + (mesCoh.join('|') === sesCoh.join('|') ? 'IDENTIQUE' : 'DIFFERENT'));
  console.log('  non resolues chez moi : ' + M.reduce((a, f) => a + (+f[5]), 0)); }
