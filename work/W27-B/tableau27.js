// W27-B tableau27.js : TABLEAU SANS TEXTE de la partie 1 (E75 sous decalage) : par lot et par jeu (0, 25, 26), nombre de systemes (>= 1 verif, testables >= 6), de configurations, attendu par hasard.
// Hypothese : voir plan.md. Ne lit AUCUN texte. Systeme = (couple, parametre de flux, configuration g, q, d, signe, f) ; attendu = somme sur les systemes testables de 26^-verifications (par texte).
// Usage : node tableau27.js   Entrees : lib27.js. Sortie : tableau_sans_texte_p1.txt
'use strict';
const fs = require('fs'), path = require('path');
const Z = require('./lib27.js'), X = Z.X, L = X.L, nW = Z.getW().nW, nG = X.loadGR().n, out = [];
const row = (lot, jeu, name, s1, s6, e, c1, c6, extra) => out.push([lot, 'jeu ' + jeu, name, 'systemes(>=1 verif) ' + s1.toExponential(3), 'testables(>=6) ' + s6.toExponential(3), 'cellules>=1 ' + c1, 'cellules>=6 ' + c6, 'attendu hasard testables par texte ' + e.toExponential(2), extra || ''].join(' | '));
out.push('W27-B TABLEAU SANS TEXTE, partie 1 (E75 sous lettre perdue ou ajoutee). 250 couples ppcm>24 ; d 1..25 ; q = p1 ou p2 ; s = +-1 ; f = 4 flux ; indices vrais ; aucun texte lu.');
const nq = (p1, p2) => p1 === p2 ? 1 : 2;
for (const sid of [0, 25, 26]) {
  const set = X.J.sets[sid], cr = X.cribs(set), delta = set.delta, allJs = cr.map((_, j) => j);
  for (const lot of ['C1', 'C2']) {
    let s1 = 0, s6 = 0, e = 0, c1 = 0, c6 = 0, ncfg = 0; const Ls = new Set();
    for (let Lg = 1; Lg <= 96; Lg++) {
      let cfgs;
      if (lot === 'C1') cfgs = Z.c1Configs(cr, delta, Lg);
      else { const LETX = new Set(cr.map(e => e.idx)); const js = []; cr.forEach((e, j) => { if (e.idx - Lg >= 0 && LETX.has(e.idx - Lg)) js.push(j); }); cfgs = [{ js }]; }
      ncfg += cfgs.length;
      for (const cf of cfgs) { if (cf.js.length === 0) continue; const sub = cf.js.map(j => cr[j]);
        for (const [p1, p2] of Z.COUPLES) { const C = L.prep(sub, p1, p2).checks, sy = nq(p1, p2) * 25 * 2 * 4;
          if (C >= 1) { s1 += sy; c1++; } if (C >= 6) { s6 += sy; c6++; e += sy * Math.pow(26, -C); Ls.add(Lg); } } } }
    row(lot, sid, lot === 'C1' ? 'autocle chiffre + pas (configurations g dedoublonnees)' : 'autocle clair + pas', s1, s6, e, c1, c6, 'configurations (L,g) ' + ncfg + ' ; L avec cellule testable ' + Ls.size);
  }
  { let s1 = 0, s6 = 0, e = 0, c1 = 0, c6 = 0;
    for (const [p1, p2] of Z.COUPLES) { if (p1 === p2) continue; const C = L.prep(cr, p1, p2).checks, sy = 625 * 4; if (C >= 1) { s1 += sy; c1++; } if (C >= 6) { s6 += sy; c6++; e += sy * Math.pow(26, -C); } }
    row('C3', sid, 'deux pas progressifs', s1, s6, e, c1, c6); }
  for (const [lot, nF, nm] of [['C4', nW, 'fenetre sculpture (' + nW + ')'], ['C5', nG, 'Gromark (' + nG + ')']]) {
    let s1 = 0, s6 = 0, e = 0, c1 = 0, c6 = 0;
    for (const [p1, p2] of Z.COUPLES) { const C = L.prep(cr, p1, p2).checks, sy = nF * nq(p1, p2) * 25 * 2 * 4; if (C >= 1) { s1 += sy; c1++; } if (C >= 6) { s6 += sy; c6++; e += sy * Math.pow(26, -C); } }
    row(lot, sid, nm + ' + pas progressif', s1, s6, e, c1, c6); }
}
fs.writeFileSync(path.join(__dirname, 'tableau_sans_texte_p1.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
