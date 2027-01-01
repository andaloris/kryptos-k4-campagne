// W13-S temoins.js : fait passer les temoins plantes (temoins.json, produits par encode.js) dans le solveur lib.js.
// Pour chaque temoin : coherence aux periodes declarees (jeu de base et jeu "une lettre retiree" pour les fautes),
// lecture directe (positions fixees, fenetres, desaccords avec le vrai clair, score hors mots connus), et balayage de tous
// les jeux de periodes (m=3 et 4, base) : combien de systemes de force >= 4 sont coherents (specificite).
// Ecrit temoins_out.txt. Lancer : node temoins.js
'use strict';
const L = require('./lib.js'), fs = require('fs');
const T = JSON.parse(fs.readFileSync('temoins.json', 'utf8'));
const out = []; const log = s => { out.push(s); console.log(s); };
const ALL = L.triplets().concat(L.quads());
let trouves = 0, testables = 0;
for (const t of T) {
  const f = (t.alphabet === 'std' ? 0 : 2) + (t.forme === 'B' ? 1 : 0);
  const faute = t.faute;
  // jeu attendu : base si pas de faute, sinon "sans couple k" (k = indice du couple de position faute)
  let jeuId = 0; if (faute >= 0) jeuId = 1 + L.J.pairs.findIndex(p => p.pos === faute);
  const set = L.J.sets[jeuId], cr = L.cribs(set);
  const P = L.prepare(t.periodes, cr), b = L.rhs(t.ct, cr, f);
  const coh = L.consistent(P, b);
  let coh0 = '-';
  if (faute >= 0) { const P0 = L.prepare(t.periodes, L.cribs(L.J.sets[0])); coh0 = L.consistent(P0, L.rhs(t.ct, L.cribs(L.J.sets[0]), f)); }
  const eq = L.equivalent(t.periodes);
  const testable = P.force >= 4;
  if (testable) testables++;
  if (testable && coh) trouves++;
  // lecture directe
  const fx = L.fixedInfo(P, x => x);
  let nf = 0, bad = 0, nbad = []; const fixed = fx.map(z => z !== null);
  let plainRead = new Array(97).fill('.');
  for (let x = 0; x < 97; x++) if (fx[x]) { nf++; const d = L.dval(fx[x], b); const pl = L.plainAt(t.ct, x, d, f); plainRead[x] = pl; if (pl !== t.vrai[x] && x !== faute) { bad++; nbad.push(x); } }
  const w = L.windows(fixed);
  let moyHors = null;
  if (w.hors.length >= 10) { let s = 0; for (const st of w.hors) s += L.qscore(plainRead.slice(st, st + 4).join('')); moyHors = s / w.hors.length; }
  // balayage des jeux de periodes sur le jeu attendu : systemes coherents de force >= 4
  let ncoh = 0, ntest = 0; const base = [];
  for (const ps of ALL) {
    if (L.equivalent(ps)) continue; const Q = L.prepare(ps, cr); if (Q.force < 4) continue; ntest++;
    for (let ff = 0; ff < 4; ff++) if (L.consistent(Q, L.rhs(t.ct, cr, ff))) { ncoh++; if (ps.join() !== t.periodes.join() || ff !== f) base.push(ps.join(',') + '/f' + ff); }
  }
  log('TEMOIN ' + t.id + ' periodes ' + t.periodes.join(',') + ' ' + t.alphabet + ' ' + t.forme + ' faute@' + faute + ' jeu ' + jeuId + ' : force ' + P.force.toFixed(2) + (eq ? ' EQUIV' : '') + ' ; coherent aux periodes ' + coh + (faute >= 0 ? ' (jeu de base : ' + coh0 + ')' : '') + ' ; ' + (testable ? 'TESTABLE' : 'NON TESTABLE (force < 4)') + ' ; positions fixees ' + nf + ', desaccords avec le vrai clair ' + bad + ' ; fenetres ' + w.all.length + ' dont hors mots connus ' + w.hors.length + (moyHors !== null ? ' (moyenne hors ' + moyHors.toFixed(2) + ')' : '') + ' ; balayage : ' + ncoh + ' coherents sur ' + ntest + ' jeux x 4 flux de force>=4, autres que le vrai : ' + base.length + (base.length ? ' [' + base.slice(0, 5).join(' ') + ']' : ''));
}
log('TEMOINS testables : ' + testables + ', retrouves coherents : ' + trouves);
fs.writeFileSync('temoins_out.txt', out.join('\n') + '\n');
