// W15-V tableau.js : table des couples de periodes (p1 <= p2, 2..26) avec leur nombre de verifications, SANS AUCUN TEXTE.
// Hypothese : voir lib15.js. Verifie aussi que le nombre de verifications (cycles du graphe) = 24 - rang calcule par
//   l'elimination de Gauss mod 2 et mod 13 de W13-S/lib.js (deux calculs independants).
// Usage : node tableau.js   Sortie : tableau_couples.tsv, tableau_resume.txt
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib15.js');
const J = L.J, out = ['p1\tp2\tppcm\tdiviseur\tverif_base\tverif_min_27jeux\tverif_max_27jeux\tgauss_ok\tclasse'];
let nTest = 0, nNon = 0, nLcmBas = 0, desaccord = 0, nDiv = 0, nDivTest = 0;
const sets = J.sets;
const histo = {};
for (const [p1, p2] of L.couples(2, 26)) {
  const lcm = L.lcm(p1, p2);
  const ver = [];
  let gaussOk = true;
  for (const set of sets) {
    const cr = L.cribsDuJeu(set), P = L.prep(cr, p1, p2);
    ver.push(P.checks);
    const G = L.L13.prepare([p1, p2], cr), c2 = cr.length - G.e2.rank, c13 = cr.length - G.e13.rank;
    if (c2 !== P.checks || c13 !== P.checks) gaussOk = false;
  }
  if (!gaussOk) desaccord++;
  const base = ver[0], div = (p2 % p1 === 0);
  let classe;
  if (lcm <= 24) { classe = 'ppcm<=24 (couvert par E34)'; nLcmBas++; }
  else { classe = base >= 6 ? 'TESTABLE' : 'NON TESTABLE'; if (base >= 6) nTest++; else nNon++; if (div) { nDiv++; if (base >= 6) nDivTest++; } }
  if (lcm > 24) histo[base] = (histo[base] || 0) + 1;
  out.push([p1, p2, lcm, div ? 'oui' : 'non', base, Math.min(...ver), Math.max(...ver), gaussOk ? 'ok' : 'DESACCORD', classe].join('\t'));
}
fs.writeFileSync(path.join(__dirname, 'tableau_couples.tsv'), out.join('\n') + '\n');
const res = ['Couples p1<=p2 de 2 a 26 : ' + (out.length - 1), 'ppcm <= 24 (non traites ici, E34) : ' + nLcmBas,
  'ppcm > 24 : ' + (nTest + nNon) + ' dont TESTABLES (>= 6 verifications, jeu de base) ' + nTest + ', NON TESTABLES ' + nNon,
  'parmi les ppcm > 24, p1 divise p2 (equivalents a UNE seule cle de periode p2 = 25 ou 26) : ' + nDiv + ' dont testables ' + nDivTest,
  'Desaccords Gauss / cycles : ' + desaccord, 'Histogramme verifications (jeu de base, ppcm>24) :'];
for (const k of Object.keys(histo).map(Number).sort((a, b) => a - b)) res.push('  ' + k + ' verifications : ' + histo[k] + ' couples');
fs.writeFileSync(path.join(__dirname, 'tableau_resume.txt'), res.join('\n') + '\n');
console.log(res.join('\n'));
