// W21-A naive_retro21.js : REGRESSION de la seconde partie, enumeration NAIVE ecrite a part (n'importe pas retro21.js, n'utilise pas de tableau kappa) :
// R1 avec a = 0, b = 1 ou 25 (autocle simple : cle = +-x_(i-L) + e), L 1-96, x = chiffre ou clair, e 0..25, 4 flux ; pour chaque reglage on PREDIT la lettre chiffree a chaque transition utilisable
// (i et i-1 connus, x_(i-L) defini) a partir du clair connu, et on compare a la lettre gravee. Sortie : comptes de reglages coherents par (texte, nombre de transitions), meme format que retro21.js reg.
// Usage : node naive_retro21.js <fichier textes> <prefixe>     Sortie : <prefixe>_naive.tsv
'use strict';
const fs = require('fs'), path = require('path');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8'));
const knownLetter = {}; for (const p of J.pairs) knownLetter[p.pos] = p.p;
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const [tf, PRE] = process.argv.slice(2);
const T = fs.readFileSync(tf, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
let out = 'texte\ttransitions\tcoherents (a=0, b=1 ou 25, e libre, L 1-96, x C ou P, 4 flux)\n';
for (const [id, ct] of T) {
  const h = {};
  for (let v = 0; v < 4; v++) {
    const A = ALPH[v >> 1], sg = (v % 2) ? 1 : -1;
    for (const x of ['C', 'P']) for (let L = 1; L <= 96; L++) for (const b of [1, 25]) for (let e = 0; e < 26; e++) {
      let n = 0, ok = true;
      for (let i = 1; i < 97 && ok; i++) {
        if (!(i in knownLetter) || !((i - 1) in knownLetter)) continue;
        const src = x === 'C' ? (i - L >= 0 ? ct[i - L] : null) : ((i - L) in knownLetter ? knownLetter[i - L] : null);
        if (src === null) continue;
        n++;
        const kappa = ((b * A.indexOf(src) + e) % 26 + 26) % 26;                 // a = 0 : kappa_i = b*x + e
        const cPred = (((kappa - sg * A.indexOf(knownLetter[i])) % 26) + 26) % 26;  // A(C) = kappa - sg*A(P)
        if (A[cPred] !== ct[i]) ok = false;
      }
      if (ok) h[n] = (h[n] || 0) + 1;
    }
  }
  for (const n of Object.keys(h).map(Number).sort((a, b) => a - b)) out += id + '\t' + n + '\t' + h[n] + '\n';
}
fs.writeFileSync(PRE + '_naive.tsv', out); console.log('FINI naive ' + PRE);
