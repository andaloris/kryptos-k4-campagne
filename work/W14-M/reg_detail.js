'use strict';
// reg_detail.js (W14-M) : liste les cellules de regression (X = C, masque + cle periodique p 1-12) ou K4 est coherent, sur chacun des 27 jeux,
// et les compare aux 20 melanges. Ecrit res/reg_detail.txt. Lancer : node reg_detail.js
const fs = require('fs'), path = require('path'); const X = require('./lib14.js'), C = require('./cells14.js');
const texts = X.loadTexts(); let out = 'regression X=C : cellules (p, tableau, cote) coherentes pour K4, par jeu ; nb de melanges coherents dans la meme cellule et le meme jeu\n';
for (const st of X.SETS) for (let p = 1; p <= 12; p++) for (let A = 0; A < 2; A++) for (let side = 0; side < 2; side++) {
  if (C.regCell(texts[0], st, p, A, side, null) >= 0) { let ns = 0; for (let t = 1; t < 21; t++) if (C.regCell(texts[t], st, p, A, side, null) >= 0) ns++;
    out += 'jeu ' + st.id + ' (' + st.desc + ') p=' + p + ' ' + (A ? 'KRYPTOS' : 'std') + ' cote ' + (side ? 'chiffre' : 'clair') + ' ; melanges coherents ' + ns + '/20\n'; } }
fs.writeFileSync(path.join(__dirname, 'res', 'reg_detail.txt'), out); console.log(out);
