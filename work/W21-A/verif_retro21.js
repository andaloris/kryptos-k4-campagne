// W21-A verif_retro21.js : VERIFICATEUR des temoins plantes de la seconde partie. Pour chaque temoin de temoins_retro21.json, lance `retro21.js test` (programme final) sur le texte temoin et dit
// si le vrai reglage est COHERENT et avec combien de transitions ; pour les testables (transitions - 3 >= 6 en R1 et R2, - 2 >= 6 en R3) verifie aussi que `retro21.js comptes` compte au moins un reglage coherent a ce niveau.
// Usage : node verif_retro21.js <sortie>      Entrees : temoins_retro21.json, temoins_retro21.txt, retro21.js.   Sortie : <sortie> et ecran.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const D = __dirname, T = JSON.parse(fs.readFileSync(path.join(D, 'temoins_retro21.json'), 'utf8')), OUT = process.argv[2] || path.join(D, 'temoins_retro21_out.txt');
const tmp = path.join(D, 'res', 'tem_retro_tmp'); cp.execFileSync('node', [path.join(D, 'retro21.js'), 'comptes', path.join(D, 'temoins_retro21.txt'), tmp]);
const C = fs.readFileSync(tmp + '_comptes.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map(l => l.split('\t'));
const lines = []; let nT = 0, nOk = 0;
for (const t of T) {
  const r = cp.execFileSync('node', [path.join(D, 'retro21.js'), 'test', path.join(D, 'temoins_retro21.txt'), t.modele, t.v, t.x, t.L, t.a, t.b, t.e]).toString().split(/\r?\n/).find(l => l.startsWith(t.id + '\t'));
  const f = r.split('\t'), n = +f[8].split(' ')[1], coh = f[9] === 'COHERENT';
  const mod = t.modele === 'R1' && t.b === 0 ? 'R1b0' : t.modele, testable = t.modele === 'R3' ? n - 2 >= 6 : n - 3 >= 6;
  const cnt = C.filter(c => c[0] === mod && c[1] === t.id && +c[2] === n).map(c => +c[4])[0] || 0;
  const ok = coh && (!testable || cnt >= 1); if (testable) { nT++; if (ok) nOk++; }
  lines.push([t.id, t.modele, 'flux v' + t.v, 'x ' + t.x, 'L ' + t.L, 'a ' + t.a, 'b ' + t.b, 'e ' + t.e, 'transitions ' + n, testable ? 'TESTABLE' : 'non testable', coh ? 'coherent' : 'INCOHERENT', 'coherents a ce niveau (comptes) ' + cnt, testable ? (ok ? 'RETROUVE' : 'MANQUE') : (coh ? 'coherent (non testable)' : 'ECHEC')].join(' | '));
}
lines.push('BILAN : testables retrouves ' + nOk + ' sur ' + nT);
fs.writeFileSync(OUT, lines.join('\n') + '\n'); console.log(lines.join('\n'));
