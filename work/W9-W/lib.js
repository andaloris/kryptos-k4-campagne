// W9-W : utilitaires communs aux solveurs (texte, jeux de lettres connues). Lancer : require('./lib.js').
// Entrees : common.js (copie de W7-C), ../W6-F/jeux.json, melanges.txt, ../W4-G/clairs.txt.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js');
const md = C.md;
// textes : K4 + n melanges (n=20 officiels, 200 au maximum) ; ou fichier de temoins "etiquette<TAB>chiffre"
function textsFromFile(f) {
  return fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x.trim()).map(l => { const t = l.split('\t'); return { name: t[0], s: t[t.length - 1], c: Array.from(t[t.length - 1], ch => ch.charCodeAt(0) - 65) }; });
}
function getTexts(arg) { // arg = 'k4' (K4+200 melanges) ou chemin
  if (arg === 'k4') return C.loadCts(200);
  return textsFromFile(arg);
}
// positions connues : pos (0-indexe), lettre claire std (0-25). 24 couples, rang k.
const PAIRS = C.PAIRS.map(p => ({ pos: p.pos, p: p.p.charCodeAt(0) - 65 }));
const SETS = C.SETS;
const ALL24 = (1 << 24) - 1;
module.exports = Object.assign({}, C, { getTexts, textsFromFile, PAIRS, SETS, ALL24 });
