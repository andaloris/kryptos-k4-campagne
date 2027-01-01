// W23-C tableau23.js : TABLEAU SANS TEXTE : par lot, nombre de systemes (>= 1 verification, testables >= 6) et attendu par hasard (jeu de base, 24 lettres).
// Hypothese : voir plan.md. Ne lit AUCUN texte. Systeme = (couple, parametre de flux, q, d, signe, f) ; attendu = somme sur les systemes testables de 26^-verifications (par texte).
// Usage : node tableau23.js   Entrees : lib17/lib23, W6-R (nb fenetres), Gromark. Sortie : tableau_sans_texte.txt
'use strict';
const fs = require('fs'), path = require('path');
const Z = require('./lib23.js'), X = Z.X, set0 = X.J.sets[0], cr = X.cribs(set0);
const nW = Z.getW().nW, nG = X.loadGR().n, out = [];
const row = (lot, name, s1, s6, e, cells1, cells6) => out.push([lot, name, 'systemes(>=1 verif) ' + s1, 'systemes testables(>=6) ' + s6, 'cellules>=1 ' + cells1, 'cellules>=6 ' + cells6, 'attendu hasard coherents testables par texte ' + e.toExponential(2)].join(' | '));
out.push('W23-C TABLEAU SANS TEXTE (jeu de base, 24 lettres connues). 250 couples ppcm>24 ; d 1..25 ; q = p1 ou p2 (un seul si p1=p2) ; s = +-1 ; f = 4 flux.');
const nq = (p1, p2) => p1 === p2 ? 1 : 2;
const T = { C1: [0, 0, 0, 0, 0], C2: [0, 0, 0, 0, 0] };
for (const lot of ['C1', 'C2']) {
  let s1 = 0, s6 = 0, e = 0, c1 = 0, c6 = 0; const Ls = new Set();
  for (let Lg = 1; Lg <= 96; Lg++) { const js = X.subsetFor(lot === 'C1' ? 'A1' : 'A2', cr, Lg);
    for (const [p1, p2] of Z.COUPLES) { const C = X.getPrep(0, cr, js, p1, p2).checks, sy = nq(p1, p2) * 25 * 2 * 4;
      if (C >= 1) { s1 += sy; c1++; } if (C >= 6) { s6 += sy; c6++; e += sy * Math.pow(26, -C); Ls.add(Lg); } } }
  row(lot, lot === 'C1' ? 'autocle chiffre + pas progressif' : 'autocle clair + pas progressif', s1, s6, e, c1, c6); out.push('   decalages L avec au moins une cellule testable : ' + Ls.size);
}
{ let s1 = 0, s6 = 0, e = 0, c1 = 0, c6 = 0;
  for (const [p1, p2] of Z.COUPLES) { if (p1 === p2) continue; const C = X.getPrep(0, cr, cr.map((_, j) => j), p1, p2).checks, sy = 625 * 4;
    if (C >= 1) { s1 += sy; c1++; } if (C >= 6) { s6 += sy; c6++; e += sy * Math.pow(26, -C); } }
  row('C3', 'deux pas progressifs', s1, s6, e, c1, c6); }
for (const [lot, nF, nm] of [['C4', nW, 'fenetre sculpture (' + nW + ')'], ['C5', nG, 'Gromark (' + nG + ')']]) {
  let s1 = 0, s6 = 0, e = 0, c1 = 0, c6 = 0;
  for (const [p1, p2] of Z.COUPLES) { const C = X.getPrep(0, cr, cr.map((_, j) => j), p1, p2).checks, sy = nF * nq(p1, p2) * 25 * 2 * 4;
    if (C >= 1) { s1 += sy; c1++; } if (C >= 6) { s6 += sy; c6++; e += sy * Math.pow(26, -C); } }
  row(lot, nm + ' + pas progressif', s1, s6, e, c1, c6); }
fs.writeFileSync(path.join(__dirname, 'tableau_sans_texte.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
