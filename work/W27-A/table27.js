'use strict';
// table27.js (W27-A) : TABLEAU SANS TEXTE. Compte, pour delta 0, +1, -1 : classes de configurations (L, g), cellules des lots A et B, cellules testables
//   (v structurel possible >= 6), attendu par hasard (cote clair du lot A : somme de 26^-v exact ; autres : borne). AUCUN texte n'est lu, AUCUN test de coherence.
// Usage  : node table27.js > res/tableau_sans_texte.txt
// Entrees: lib27.js (positions et lettres des 24 mots connus seulement). Sortie : stdout.
const L7 = require('./lib27.js');
let out = 'TABLEAU SANS TEXTE (W27-A) ' + new Date().toLocaleString('fr-FR') + '\n';
out += 'delta\tclasses(L,g)\tmax_par_L\tg_enumeres\tLOT_A_cellules\tA_cote_clair_testables(v>=6)\tA_cote_clair_attendu_hasard(somme 26^-v, v>=6)\tA_cote_chiffre_testables(borne v<=n-rangs>=6)\tB_O1O2_cellules\tB_O1O2_possibles(n-rangs>=6)\tB_O3_cellules\tB_O3_possibles(n-1>=6)\n';
for (const delta of [0, 1, -1]) {
  const CT = L7.classTable(delta); let mx = 0; for (const r of CT.rows) mx = Math.max(mx, r.n);
  let tc = 0, tb = 0, ec = 0, b12 = 0, b3 = 0;
  for (const r of CT.rows) for (const cl of r.cs) for (let p = 1; p <= 12; p++) {
    const s = L7.structV(cl.src, delta, p);
    if (s.v >= 6) { tc += 4; ec += 4 * Math.pow(26, -s.v); }
    if (s.n - s.ranks >= 6) { tb += 4; b12 += 4; } // A cote chiffre : 4 = (A,sg) ; B O1/O2 : p x s x A -> 4 par (classe,p)
    if (p <= 3 && s.n - 1 >= 6) b3 += 4;
  }
  const g = L7.gRange(delta).length;
  out += [delta, CT.total, mx, g, CT.total * 96, tc, ec.toExponential(2), tb, CT.total * 48, b12, CT.total * 12, b3].join('\t') + '\n';
}
out += '\nNotes : cote clair : v = aretes - noeuds - rangs + composantes calcule sur les positions/lettres connues seulement (ne depend d\'aucun texte). Cote chiffre et lot B : borne\n';
out += 'superieure v <= n - (rangs touches) (rang >= rangs touches, colonnes de cle independantes) ; O3 : v <= n - 1. Le v reel depend des lettres chiffrees (cote chiffre, lot B) : mesure au passage.\n';
out += 'Cellules par classe : lot A 96 = p12 x A2 x sg2 x cote2 ; lot B O1/O2 48 = p12 x s2 x A2 ; O3 12 = p3 x s2 x A2.\n';
// distribution des classes par L pour comparaison a work/W24-C (96 / 444 / 404, max 13 / 12)
process.stdout.write(out);
