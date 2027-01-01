// W17-A tableau17.js : TABLEAU SANS TEXTE : par lot, combien de systemes (couple, flux, parametre) ont >= 6 verifications (jeu de base, 24 lettres).
// Hypothese : voir plan.md / lib17.js. Ne lit AUCUN texte (ni K4 ni melanges). Verifications = nombre de cycles du graphe (lib15.prep).
// Systeme = (couple de periodes, parametre du flux, flux f parmi 4, signe sigma parmi 2 sauf A3).
// Usage : node tableau17.js    Sorties : tableau_sans_texte.txt, tableau_A1_A2_par_L.tsv, tableau_couples17.tsv
'use strict';
const fs = require('fs'), path = require('path');
const X = require('./lib17.js');
const set0 = X.J.sets[0], cr = X.cribs(set0);
const out = [], tsvL = ['lot\tL\tcouples>=1\tcouples>=6\tmax_verifs\tsys>=6 (couples>=6 x 8)'];
const d = __dirname;
out.push('W17-A TABLEAU SANS TEXTE (jeu de base, 24 lettres connues, positions 0-indexees 21-33 et 63-73)');
out.push('Couples : ' + X.COUPLES.length + ' (p1<=p2, 2..26, ppcm>24). Flux : 4 (alphabet x signe c-p/c+p). Signe sigma : 2 (A1, A2, A4). TESTABLE = >= 6 verifications.');
let tot = {};
for (const lot of ['A1', 'A2']) {
  let cells1 = 0, cells6 = 0, Lok = 0, Lany = 0; const histo = {};
  for (let Lg = 1; Lg <= 96; Lg++) {
    const js = X.subsetFor(lot, cr, Lg); let c1 = 0, c6 = 0, mx = 0;
    for (const [p1, p2] of X.COUPLES) { const P = X.getPrep(0, cr, js, p1, p2); if (P.checks >= 1) c1++; if (P.checks >= 6) c6++; mx = Math.max(mx, P.checks); }
    cells1 += c1; cells6 += c6; if (c6 > 0) Lok++; if (c1 > 0) Lany++;
    tsvL.push([lot, Lg, c1, c6, mx, c6 * 8, js.length].join('\t'));
  }
  tot[lot] = { cells1, cells6 };
  out.push(lot + ' : cellules (couple, L) a >= 1 verification ' + cells1 + ' (systemes ' + cells1 * 8 + ') ; a >= 6 verifications ' + cells6 + ' (systemes ' + cells6 * 8 + ') ; decalages L (sur 96) avec au moins un couple >= 1 verification : ' + Lany + ', avec au moins un couple >= 6 : ' + Lok);
}
// A3 : checks fixes par couple (toutes les 24 lettres)
let a3c1 = 0, a3c6 = 0, a3s1 = 0, a3s6 = 0, a0c1 = 0, a0c6 = 0;
const tsvC = ['p1\tp2\tppcm\tverifs_24\ttestable'];
const js24 = X.subsetFor('A3', cr, 0);
for (const [p1, p2] of X.COUPLES) {
  const P = X.getPrep(0, cr, js24, p1, p2), att = p1 === p2 ? 1 : 2;
  tsvC.push([p1, p2, X.L.lcm(p1, p2), P.checks, P.checks >= 6 ? 'oui' : 'non'].join('\t'));
  if (P.checks >= 1) { a3c1++; a3s1 += att * 25 * 4; a0c1++; }
  if (P.checks >= 6) { a3c6++; a3s6 += att * 25 * 4; a0c6++; }
}
out.push('A3 : couples a >= 1 verification ' + a3c1 + ' (systemes (couple, attache q, d 1-25, flux) : ' + a3s1 + ') ; a >= 6 verifications ' + a3c6 + ' (systemes ' + a3s6 + ')');
const GR = X.loadGR();
out.push('A4 : flux Gromark distincts sur 97 termes : ' + GR.n + ' (avant fusion ' + GR.total + ') ; systemes (couple, flux Gromark, sigma, f) a >= 1 verification : ' + a0c1 * GR.n * 8 + ' ; a >= 6 : ' + a0c6 * GR.n * 8);
out.push('A0 (regression s = 0) : couples a >= 1 verification ' + a0c1 + ', a >= 6 : ' + a0c6 + ' (W15-V : 55 testables, 195 non testables dont 118 sans verification)');
const hist = {}; for (const [p1, p2] of X.COUPLES) { const c = X.getPrep(0, cr, js24, p1, p2).checks; hist[c] = (hist[c] || 0) + 1; }
out.push('Histogramme verifications (24 lettres) sur les 250 couples : ' + Object.keys(hist).map(Number).sort((a, b) => a - b).map(k => k + ':' + hist[k]).join(' '));
fs.writeFileSync(path.join(d, 'tableau_sans_texte.txt'), out.join('\n') + '\n');
fs.writeFileSync(path.join(d, 'tableau_A1_A2_par_L.tsv'), tsvL.join('\n') + '\n');
fs.writeFileSync(path.join(d, 'tableau_couples17.tsv'), tsvC.join('\n') + '\n');
console.log(out.join('\n'));
