'use strict';
// compare_old.js (W27-A) : controle de l'ancien calcul (jeux 25 et 26 de work/W14-M/cells14.js : source de l'autocle lue a l'indice GRAVE pos - L, rang de cle (pos + delta) mod p).
// Role   : pour delta +1 (jeu 26) et -1 (jeu 25), dit pour quels (L, classe de g) le vecteur des sources du nouveau calcul EST le vecteur de l'ancien (pos - L, retire si pos < L),
//          et pour ces classes compare cellule par cellule (K4 + 20 melanges, 9 216 cellules par classe) le resultat du nouveau calcul (res/lotA_d<delta>.bin) a celui de l'ancien (cells14.lot1Text).
//          Dit aussi combien de classes (L, g) l'ancien calcul ne couvre pas.
// Usage  : node compare_old.js > res/compare_old.txt        (apres lot1_27.js 1 et lot1_27.js -1)
const fs = require('fs'), path = require('path');
const L7 = require('./lib27.js'), C14 = require('./cells14.js'); const X = L7.X;
const TX = fs.readFileSync(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('\t')[1].trim());
let out = 'compare_old.js ' + new Date().toLocaleString('fr-FR') + '\n';
for (const [delta, setId] of [[1, 26], [-1, 25]]) {
  const CT = L7.classTable(delta); const NC = CT.total * L7.NCELL_PER_CLASS;
  const buf = fs.readFileSync(path.join(__dirname, 'res', 'lotA_d' + delta + '.bin')); const mine = []; for (let t = 0; t < 21; t++) mine.push(new Int8Array(buf.buffer, buf.byteOffset + t * NC, NC));
  const old = TX.map((t) => { const o = new Int8Array(C14.NC1); C14.lot1Text(t, X.SETS[setId], o); return o; });
  let nEq = 0, nCl = 0, cmp = 0, bad = 0; const eqList = []; const Lwith = new Set();
  for (const row of CT.rows) {
    const ov = L7.oldVector(row.L).join(',');
    for (let q = 0; q < row.n; q++) {
      nCl++; const cl = row.cs[q]; if (Array.from(cl.src).join(',') !== ov) continue;
      nEq++; Lwith.add(row.L); eqList.push(row.L + ':g' + cl.gs[0] + '-' + cl.gs[cl.gs.length - 1] + '(' + cl.gs.length + ')');
      const ci = row.first + q;
      for (let A = 0; A < 2; A++) for (let sg = 0; sg < 2; sg++) for (let side = 0; side < 2; side++) for (let p = 1; p <= 12; p++) {
        const cm = ((((ci * 12 + (p - 1)) * 2 + A) * 2 + sg) * 2) + side, co = ((((p - 1) * 96 + (row.L - 1)) * 2 + A) * 2 + sg) * 2 + side;
        for (let t = 0; t < 21; t++) { cmp++; if (mine[t][cm] !== old[t][co]) bad++; }
      }
    }
  }
  out += '\ndelta ' + (delta > 0 ? '+1 (jeu 26, lettre omise)' : '-1 (jeu 25, lettre en trop)') + ' : ' + nCl + ' classes (L,g) ; classes dont le vecteur de sources = celui de l\'ancien calcul : ' + nEq + ' (' + Lwith.size + ' valeurs de L sur 96) ;\n'
    + '  cellules comparees (classes egales x 96 cellules x 21 textes) : ' + cmp + ' ; ecarts : ' + bad + '\n  classes egales (L:g-g(n)) : ' + eqList.join(' ') + '\n'
    + '  => l\'ancien calcul ne couvre pas ' + (nCl - nEq) + ' classes sur ' + nCl + ' (' + ((nCl - nEq) / nCl * 100).toFixed(1) + ' %).\n';
}
process.stdout.write(out);
