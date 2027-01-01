// W7-C : compte les cases de carte.md par etat, liste les cases vides et testables ; verifie la case N->N sur tableau fixe.
// Entrees : carte.md, ../W6-F/jeux.json.  Sortie : carte_compte.txt.  Date : 14/12/2026.  Lancer : node compter_carte.js
'use strict';
const fs = require('fs'), path = require('path');
const lines = fs.readFileSync(path.join(__dirname, 'carte.md'), 'utf8').split(/\r?\n/);
const cnt = {}, vides = [], all = [];
for (const l of lines) {
  const m = l.match(/^\| ([A-Z]+)→([A-Z]+) \| ([^|]+?) \|/);
  if (!m) continue;
  all.push(m[1] + '→' + m[2]);
  const st = m[3].trim();
  cnt[st] = (cnt[st] || 0) + 1;
  if (st === 'VIDE ET TESTABLE') vides.push(m[1] + '→' + m[2]);
}
let out = 'Cases lues : ' + all.length + ' (attendu 144), distinctes : ' + new Set(all).size + '\n';
for (const k of Object.keys(cnt)) out += k + ' : ' + cnt[k] + '\n';
out += 'Vides et testables (' + vides.length + ') : ' + vides.join(' ') + '\n';
// N->N : cle de chiffres 0-18 (somme de deux cles 0-9), tableau std ou KRYPTOS, 3 formes
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8'));
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
for (const [an, A] of [['std', STD], ['KA', KA]]) for (const f of ['Vig', 'Beau', 'Var']) {
  const ks = J.pairs.map(pr => { const c = A.indexOf(J.K4[pr.pos]), p = A.indexOf(pr.p); return ((f === 'Vig' ? c - p : f === 'Beau' ? c + p : p - c) % 26 + 26) % 26; });
  const bad = ks.filter(k => k > 18).length;
  out += 'N->N ' + an + ' ' + f + ' : ' + bad + ' lettres connues hors de [0,18] -> ' + (bad > 1 ? 'MORT (meme avec une erreur)' : bad === 1 ? 'vivant avec une erreur' : 'vivant') + '\n';
}
fs.writeFileSync(path.join(__dirname, 'carte_compte.txt'), out);
console.log(out);
