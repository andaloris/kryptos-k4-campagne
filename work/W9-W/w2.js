// W9-W famille W2 : SLIDEFAIR. Test EXACT de concordance des paires entierement connues (c = T^-1_k(b), d = T_k(a), si c==a : a+1, b+1).
// Pour chaque paire (a,b)->(c,d) : l'ensemble des k (0-25) tels que le chiffrement donne (c,d) ; paire "concordante" si non vide.
// Systemes : alphabet (std,KRYPTOS) x forme (Vig,Var,Beau) x parite des paires (0,1). Jeux : les 27 (retrait d'une lettre = on retire sa paire ;
// delta +-1 = bloc 2 decale d'un cran dans l'indice de position, donc parite relative changee).
// Lancer : node w2.js <k4 | fichier_temoins> <sortie.tsv>
'use strict';
const L = require('./lib.js'); const fs = require('fs');
const [,, arg, outf] = process.argv; const texts = L.getTexts(arg);
const ALPH = { std: L.STD, KA: L.KA }; const forms = ['Vig', 'Var', 'Beau'];
const out = [];
function kset(rk, a, b, c, d, form) { // renvoie liste des k
  const res = [];
  for (let k = 0; k < 26; k++) {
    let cc, dd;
    if (form === 'Vig') { cc = L.md(b - k); dd = L.md(a + k); } else if (form === 'Var') { cc = L.md(b + k); dd = L.md(a - k); } else { cc = L.md(k - b); dd = L.md(k - a); }
    if (cc === a) { cc = L.md(a + 1); dd = L.md(b + 1); }
    if (cc === c && dd === d) res.push(k);
  }
  return res;
}
let nsys = 0;
for (const T of texts) {
  const rows = {};
  for (const set of L.SETS) {
    const kn = L.knowns(set); const byPos = {}; kn.forEach(q => byPos[q.pos] = q);
    for (const an in ALPH) { const Aidx = L.AIDX[an];
      for (const form of forms) for (let par = 0; par < 2; par++) {
        let np = 0, nc = 0;
        for (let i = 0; i + 1 < 97; i++) {
          const q1 = byPos[i], q2 = byPos[i + 1]; if (!q1 || !q2) continue;
          if (L.md(q1.t) % 2 !== par) continue;
          np++;
          const a = Aidx[q1.p], b = Aidx[q2.p], c = Aidx[T.c[i]], d = Aidx[T.c[i + 1]];
          if (kset(null, a, b, c, d, form).length) nc++;
        }
        nsys++;
        out.push([T.name, set.id, an, form, par, np, nc, np > 0 && nc === np ? 1 : 0].join('\t'));
      }
    }
  }
}
fs.writeFileSync(outf, 'texte\tjeu\talpha\tforme\tparite\tpaires\tconcordantes\tcoherent\n' + out.join('\n') + '\n');
console.log('systemes evalues', nsys, 'texte(s)', texts.length);
