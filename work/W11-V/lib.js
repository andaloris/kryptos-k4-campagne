// W10-V lib.js -- bibliothèque commune des chiffreurs de l'audit à l'aveugle (écrite d'après le brief seul).
// Rôle : constantes (alphabets, cribs), alphabets mots-clés (deux constructions), tirage pseudo-aléatoire graine fixe,
//        vérification des cribs. Ne lit aucun fichier des autres pistes, sauf les clairs de work/W4-G/clairs.txt.
// Usage : const L = require('./lib.js');
'use strict';
const fs = require('fs');
const path = require('path');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
// cribs, positions 0-indexées : 21-33 EASTNORTHEAST, 63-73 BERLINCLOCK
const CRIBS = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
function clairs() {
  return fs.readFileSync(path.join(__dirname, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(s => s.length === 97);
}
function checkCribs(pt) {
  for (const [s, w] of CRIBS) if (pt.substr(s, w.length) !== w) return false;
  return true;
}
// construction 1 : mot-clé (lettres dédoublonnées) puis le reste de A-Z dans l'ordre
function kwAlpha1(w) {
  let a = '';
  for (const ch of w + STD) if (a.indexOf(ch) < 0) a += ch;
  return a;
}
// construction 2 : mot-clé dédoublonné puis le reste en repartant après la dernière lettre du mot-clé (circulaire)
function kwAlpha2(w) {
  let a = '';
  for (const ch of w) if (a.indexOf(ch) < 0) a += ch;
  const last = STD.indexOf(a[a.length - 1]);
  for (let j = 1; j <= 26; j++) { const ch = STD[(last + j) % 26]; if (a.indexOf(ch) < 0) a += ch; }
  return a;
}
// générateur graine fixe (mulberry32)
function rng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mod = (a, m) => ((a % m) + m) % m;
module.exports = { STD, KRY, K4, CRIBS, clairs, checkCribs, kwAlpha1, kwAlpha2, rng, mod };
