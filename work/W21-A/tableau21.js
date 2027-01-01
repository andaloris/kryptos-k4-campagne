// W21-A tableau21.js : TABLEAU SANS TEXTE des lots A3 et A4 (E57) pour les jeux 0 (base), 25 (delta -1) et 26 (delta +1) : par jeu, nombre de systemes (couple de periodes, attache q, d, flux, signe, flux Gromark) par nombre de verifications v
//   et nombre attendu par hasard par texte (somme des N_v * 26^-v pour v >= 6). Ne lit AUCUN texte (ni K4 ni melanges). v = nombre de cycles du graphe biparti (lib15.prep, rangs de cle lus a idx = pos + delta).
// Systemes : A3 : (couple, q parmi p1 et p2 [un seul si p1 = p2], d 1-25, 4 flux) ; A4 : (couple, flux Gromark 221 082, sigma 2, 4 flux). Les 250 couples (2 <= p1 <= p2 <= 26, ppcm > 24).
// Usage : node tableau21.js     Sortie : tab21_A3_A4_tableau.txt
'use strict';
const fs = require('fs'), path = require('path');
const X = require('./lib21.js');
const out = ['W21-A tableau sans texte, lots A3 et A4 (E57), jeux 0, 25, 26 ; N_v = systemes a v verifications ; attendu = somme N_v 26^-v (v >= 6) par texte'];
const NG = 221082;
for (const sid of [0, 25, 26]) {
  const set = X.J.sets[sid], cr = X.cribs(set), js = cr.map((e, j) => j);
  const H = {}, tot = { A3: {}, A4: {} }, e6 = { A3: 0, A4: 0 }, s6 = { A3: 0, A4: 0 }, s1 = { A3: 0, A4: 0 };
  for (const [p1, p2] of X.COUPLES) {
    const P = X.getPrep(sid, cr, js, p1, p2), v = P.checks; H[v] = (H[v] || 0) + 1; if (v < 1) continue;
    const n3 = (p1 === p2 ? 1 : 2) * 25 * 4, n4 = NG * 2 * 4;
    tot.A3[v] = (tot.A3[v] || 0) + n3; tot.A4[v] = (tot.A4[v] || 0) + n4; s1.A3 += n3; s1.A4 += n4;
    if (v >= 6) { s6.A3 += n3; s6.A4 += n4; e6.A3 += n3 * Math.pow(26, -v); e6.A4 += n4 * Math.pow(26, -v); }
  }
  out.push('jeu ' + sid + ' (' + set.desc + ', delta ' + set.delta + ') : couples par nombre de verifications v : ' + Object.keys(H).map(Number).sort((a, b) => a - b).map(k => k + ':' + H[k]).join(' '));
  for (const lot of ['A3', 'A4']) out.push('  ' + lot + ' : systemes (v>=1) ' + s1[lot].toExponential(4) + ' ; systemes (v>=6) ' + s6[lot].toExponential(4) + ' ; attendu hasard par texte (v>=6) ' + e6[lot].toExponential(3) + ' ; systemes par v : ' + Object.keys(tot[lot]).map(Number).sort((a, b) => a - b).map(k => k + ':' + tot[lot][k]).join(' '));
}
fs.writeFileSync(path.join(__dirname, 'tab21_A3_A4_tableau.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
