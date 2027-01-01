'use strict';
// regcmp24.js (W24-B) : REGRESSION R0 (i) : compare res/reg_gr/slice_k.json (lot24.js, PMAX = 12, flux Gromark, jeu 0, 21 textes) a work/W21-B/res/p1_gr_j0/slice_k.json (E70, PMAX = 7).
// Compare, pour les 24 tranches : agregats par groupe (type, p<=7) : cells, test, dead, k4c, k4ct, k4c6, al, cnt[21], cntT[21], hist[21][14] ; liste k4l des cellules coherentes de K4 (p <= 7 ; ordre conserve) ; ALRT (p <= 7).
// Usage : node regcmp24.js > regcmp24_out.txt
const fs = require('fs'); let bad = 0, nG = 0, nK = 0, nSl = 0;
for (let k = 0; k < 24; k++) {
  const a = JSON.parse(fs.readFileSync('res/reg_gr/slice_' + k + '.json', 'utf8')), b = JSON.parse(fs.readFileSync('../W21-B/res/p1_gr_j0/slice_' + k + '.json', 'utf8')); nSl++;
  for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= 7; p++) { const g1 = a.G[kind * 12 + p - 1], g0 = b.G[kind * 7 + p - 1]; nG++;
    if (JSON.stringify(g1) !== JSON.stringify(g0)) { bad++; if (bad < 6) console.log('ECART tranche ' + k + ' type ' + kind + ' p ' + p); } }
  const f1 = a.k4l.filter((l) => +l.split('\t')[2] <= 7), f0 = b.k4l; nK += f0.length;
  if (JSON.stringify(f1) !== JSON.stringify(f0)) { bad++; console.log('ECART k4l tranche ' + k + ' : ' + f1.length + ' vs ' + f0.length); }
  const al1 = a.ALRT.filter((l) => +l.split('\t')[2] <= 7); if (JSON.stringify(al1) !== JSON.stringify(b.ALRT)) { bad++; console.log('ECART ALRT tranche ' + k); }
}
console.log('R0 (i) : ' + nSl + ' tranches, ' + nG + ' groupes (type,p<=7) compares, ' + nK + ' cellules coherentes de K4 comparees, ecarts ' + bad + ' -> ' + (bad === 0 ? 'IDENTIQUE a E70' : 'ECART'));
