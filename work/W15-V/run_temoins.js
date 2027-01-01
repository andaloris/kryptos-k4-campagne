// W15-V run_temoins.js : rejoue les temoins plantes (temoins.json) avec le solveur FINAL (lib15.js), jeu de base.
// Hypothese : voir lib15.js. Retrouve = la bonne fenetre (par son contenu), la bonne variante (flux, s) figurent parmi les systemes coherents
//   du couple de periodes planté ; la lecture directe de ce systeme reproduit le clair aux positions fixees.
// Entrees : temoins.json. Sortie : temoins_out.txt. Usage : node run_temoins.js
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib15.js');
const W = L.loadWindows(), T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins.json'), 'utf8'));
const set0 = L.J.sets[0], cr = L.cribsDuJeu(set0), lignes = []; let ok = 0, testables = 0, trouvesTestables = 0;
for (const t of T) {
  const P = L.prep(cr, t.p1, t.p2), res = L.runCell(P, [t.chiffre], W, 100000), hits = res.hits[0];
  const wi = W.wins.findIndex(x => x.s === t.fenetre);
  const h = hits.find(x => x[0] === wi && x[1] === t.f && x[2] === t.s);
  let lect = '', bon = false;
  if (h) {
    const pl = L.lire(P, t.chiffre, h[1], h[2], W.RW[h[1] >> 1].subarray(wi * 97, wi * 97 + 97), 0);
    let fixes = 0, faux = 0; for (let i = 0; i < 97; i++) if (pl[i] !== '?') { fixes++; if (pl[i] !== t.clair[i]) faux++; }
    lect = ' ; positions fixees ' + fixes + ', fausses ' + faux; bon = faux === 0;
  }
  const attendu = P.checks > 0 ? (W.nW * 8 * Math.pow(26, -P.checks)).toExponential(2) : 'sans objet';
  const testable = P.checks >= 6;
  if (testable) { testables++; if (h && bon) trouvesTestables++; }
  if (h && bon) ok++; const triv = P.checks === 0;
  lignes.push(t.id + ' ' + t.texte + '@' + t.decalage + ' flux ' + L.FLUXNOM[t.f] + ' s=' + t.s + ' couple (' + t.p1 + ',' + t.p2 + ') verifications ' + P.checks +
    (testable ? ' TESTABLE' : ' NON TESTABLE') + ' : systemes coherents ' + res.counts[0] + ' (attendu au hasard ' + attendu + ') ; ' + (P.checks === 0 ? 'COHERENT D OFFICE (0 verification), rien a retrouver' : h ? 'RETROUVE' + lect : 'MANQUE'));
}
lignes.push('Non testables : ' + (T.length - testables) + ' (dit comme tel) ; Temoins retrouves (fenetre, variante, couple, lecture juste) : ' + ok + ' sur ' + T.length + ' ; testables retrouves ' + trouvesTestables + ' sur ' + testables);
fs.writeFileSync(path.join(__dirname, 'temoins_out.txt'), lignes.join('\n') + '\n');
console.log(lignes.join('\n'));
