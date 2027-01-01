// W15-V verif_croisee.js : recompte INDEPENDANT (elimination de Gauss mod 2 et mod 13 de W13-S/lib.js, aucune des fonctions de cycles de lib15.js)
//   des systemes coherents, jeu de base, couples ppcm > 24 a 3-14 verifications, pour K4 et 3 melanges ; comparaison exacte avec k4_comptes.tsv.
// Usage : node verif_croisee.js   Sortie : verif_croisee_out.txt
'use strict';
const fs = require('fs'), path = require('path');
const G = require('../W13-S/lib.js'), L = require('./lib15.js');
const W = L.loadWindows(), textes = L.lireTexte(path.join(__dirname, '..', 'W6-F', 'melanges.txt')).slice(0, 4);
const ref = new Map();
for (const l of fs.readFileSync(path.join(__dirname, 'k4_comptes.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean)) { const r = l.split('\t'); if (r[0] === '0') ref.set(r[1] + ',' + r[2], r.slice(3).map(Number)); }
const cr = G.cribs(G.J.sets[0]); const out = []; let nCell = 0, nBad = 0, tot = 0;
for (const [p1, p2] of L.couples(2, 26)) {
  if (L.lcm(p1, p2) <= 24) continue;
  const rr = ref.get(p1 + ',' + p2); if (!rr || rr[0] < 3) continue;
  const prep = G.prepare([p1, p2], cr);
  for (let t = 0; t < 4; t++) {
    let cnt = 0;
    for (let f = 0; f < 4; f++) {
      const b0 = G.rhs(textes[t], cr, f), A = f < 2 ? 0 : 1, b = new Int32Array(cr.length);
      for (let w = 0; w < W.nW; w++) for (const s of [1, -1]) {
        for (let j = 0; j < cr.length; j++) b[j] = (((b0[j] - s * W.RW[A][w * 97 + cr[j].idx]) % 26) + 26) % 26;
        if (G.consistent(prep, b)) cnt++;
      }
    }
    const att = rr[1 + t]; nCell++; tot += cnt; if (cnt !== att) { nBad++; out.push('DIFFERENT (' + p1 + ',' + p2 + ') texte ' + t + ' : Gauss ' + cnt + ' contre ' + att); }
  }
}
out.push('Cellules (couple x texte) comparees : ' + nCell + ' ; systemes coherents recomptes (total) ' + tot + ' ; desaccords ' + nBad + (nBad ? '' : ' : IDENTIQUE a k4_comptes.tsv'));
fs.writeFileSync(path.join(__dirname, 'verif_croisee_out.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
