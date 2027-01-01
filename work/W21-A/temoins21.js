// W21-A temoins21.js : TEMOINS PLANTES des lots A3 et A4 (modele D1). Chiffres produits par chiffreur21.js (code separe) ; ce programme lance le solveur FINAL (lib21.scanLot / readSys) sur le seul texte temoin, avec le jeu decale correspondant (25 : delta -1, 26 : delta +1).
// "Retrouve" = le solveur declare coherent le vrai systeme (couple, parametre, flux f, signe) a v >= 6 ET la lecture directe redonne le clair exact (clair vrai a l'indice vrai) a toutes les positions fixees ; nombre de verifications compare a celui du chiffreur (calcul independant).
// Usage : node temoins21.js [A3|A4] [sortie]       Entrees : temoins21.json, lib21.js.   Sortie : temoins21_<lot>_out.txt (ou le nom donne) et ecran.
'use strict';
const fs = require('fs'), path = require('path');
const X = require('./lib21.js');
const [only, outName] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins21.json'), 'utf8')).filter(t => (t.lot === 'A3' || t.lot === 'A4') && (!only || t.lot === only));
const GR = T.some(t => t.lot === 'A4') ? X.loadGR() : null;
const lines = []; let nOk = 0, nT = 0;
for (const t of T) {
  const set = X.J.sets[t.delta === 1 ? 26 : 25], f = 2 * t.a + t.f, ct = t.chiffre_grave;
  const hits = []; const t0 = Date.now();
  X.scanLot(t.lot, set, [ct], { minRecord: 6, GR }, (tt, rec) => hits.push(rec));
  const gTrue = t.lot === 'A4' ? t.gr1.slice(0, 97) : null;
  let found = null, others = 0;
  for (const h of hits) {
    const right = h.p1 === t.p1 && h.p2 === t.p2 && h.f === f && h.sg === (t.lot === 'A3' ? 1 : t.s1.sg) &&
      (t.lot === 'A3' ? h.param === 'q' + t.s1.q + 'd' + t.s1.d : Array.from(GR.arr.subarray(h.gi * 97, h.gi * 97 + 97)).join('') === gTrue);
    if (right) {
      const rd = X.readSys(h, set, ct, GR); let ok = true, fx = 0;
      for (let x = 0; x < 97; x++) if (rd.plain[x] !== '?') { fx++; const ti = x >= 63 ? x + t.delta : x; if (rd.plain[x] !== t.clair_vrai[ti]) ok = false; }
      found = { ok, fixes: fx, checks: h.checks };
    } else others++;
  }
  const retrouve = !!(found && found.ok && found.checks === t.v_attendu); nT++; if (retrouve) nOk++;
  lines.push([t.id, 'delta ' + t.delta, 'g ' + t.g, 'couple (' + t.p1 + ',' + t.p2 + ')', 'v attendu ' + t.v_attendu, t.a ? 'KRY' : 'std', t.f ? 'c+p' : 'c-p', JSON.stringify(t.s1), 'coherent au bon systeme : ' + (found ? 'oui, v ' + found.checks : 'NON'),
    'lecture exacte : ' + (found ? (found.ok ? 'oui (' + found.fixes + ' lettres fixees)' : 'NON') : '-'), 'autres coherents (>= 6) : ' + others, ((Date.now() - t0) / 1000).toFixed(1) + ' s', retrouve ? 'RETROUVE' : 'MANQUE'].join(' | '));
}
lines.push('BILAN : retrouves ' + nOk + ' sur ' + nT + ' (tous testables)');
fs.writeFileSync(path.join(__dirname, outName || ('temoins21_' + (only || 'A') + '_out.txt')), lines.join('\n') + '\n');
console.log(lines.join('\n'));
