// W13-S encode.js : CHIFFREUR de temoins, ecrit a part (n'importe pas lib.js, n'utilise pas la forme d = c -/+ p du solveur).
// Chiffre un clair avec une pile de m cles periodiques libres par table de Vigenere explicite (lookup dans la chaine d'alphabet).
// Lit : ../W4-G/clairs.txt.  Ecrit : temoins.json, temoins_cles.txt (parametres secrets, pour verification apres coup).
// Lancer : node encode.js
'use strict';
const fs = require('fs');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
let seed = 987654321;
function rnd(n) { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) % n); }
const clairs = fs.readFileSync('../W4-G/clairs.txt', 'utf8').split('\n').filter(x => x);
// id, clair, periodes, alphabet, forme (V=Vigenere c=p+k, B=Beaufort c=k-p, W=variante c=p-k), faute (position 0-indexee d'une lettre connue remplacee, ou -1)
const SPECS = [
  ['T01', 0, [3, 5, 7], STD, 'V', -1],
  ['T02', 1, [4, 7, 9], KRY, 'B', -1],
  ['T03', 2, [2, 3, 5, 7], STD, 'B', -1],
  ['T04', 3, [3, 5, 7, 8], KRY, 'W', -1],
  ['T05', 4, [2, 7, 19], STD, 'V', -1],            // bord de portee m=3 (force minimale 4,245)
  ['T06', 0, [2, 3, 7, 13], KRY, 'V', -1],         // bord de portee m=4
  ['T07', 1, [3, 5, 11], STD, 'W', 29],           // lettre connue fausse : H@29 remplace
  ['T08', 2, [3, 4, 5, 7], KRY, 'V', -1],
  ['T09', 3, [8, 15, 23], KRY, 'W', -1],
  ['T10', 4, [2, 3, 5, 11], KRY, 'B', 67],         // m=4 avec faute (I@67)
  ['T11', 0, [9, 14, 25], STD, 'B', -1],           // grandes periodes, probablement force < 4 (non testable)
  ['T12', 1, [10, 14, 21], KRY, 'B', -1]
];
const out = [], sec = [];
for (const [id, ci, ps, ALPH, forme, faute] of SPECS) {
  const keys = ps.map(p => Array.from({ length: p }, () => rnd(26)));
  let plain = clairs[ci].split('');
  if (faute >= 0) { const o = plain[faute]; let r; do { r = STD[rnd(26)]; } while (r === o); plain[faute] = r; }
  let ct = '';
  for (let i = 0; i < plain.length; i++) {
    let K = 0; for (let j = 0; j < ps.length; j++) K += keys[j][i % ps[j]];
    K %= 26;
    const pp = ALPH.indexOf(plain[i]);
    let c;
    if (forme === 'V') c = (pp + K) % 26; else if (forme === 'B') c = (K - pp + 26) % 26; else c = (pp - K + 26) % 26;
    ct += ALPH[c];
  }
  out.push({ id, ct, vrai: clairs[ci], periodes: ps, alphabet: ALPH === STD ? 'std' : 'KRY', forme, faute });
  sec.push(id + ' periodes ' + ps.join(',') + ' ' + (ALPH === STD ? 'std' : 'KRY') + ' forme ' + forme + ' faute ' + faute + ' cles ' + keys.map(k => k.join('.')).join(' | '));
}
fs.writeFileSync('temoins.json', JSON.stringify(out, null, 1));
fs.writeFileSync('temoins_cles.txt', sec.join('\n') + '\n');
console.log(out.length + ' temoins');
