// W9-Q chiffre.js : code de CHIFFREMENT des témoins (séparé des solveurs).
// Quagmire à alphabet mêlé, clé périodique, positions 0-indexées, r = i mod p.
//   QIII-D : a(C) = a(P) + k   QIII-S : a(C) = k - a(P)       (a = rang dans A)
//   QI-D   : s(C) = a(P) + k   QI-S   : s(C) = k - a(P)       (s = rang std ou KRYPTOS)
//   QII-D  : a(C) = s(P) + k   QII-S  : a(C) = k - s(P)
// Lancer : node work/W9-Q/chiffre.js <sortie.txt> <type> <forme> <s> <periodes,sep,virgule> <n par periode> <graine>
//   type = QI | QII | QIII | QIV (QIV : clair dans A, chiffré dans B, deux mots-clés : b(C) = a(P) + k ou k - a(P)) ; forme = D | S ; s = std | KRY (ignoré pour QIII)
//   Alphabet : un témoin sur deux aléatoire, l'autre mot-clé (work/W3-P7/alphabets.txt) ; clé : aléatoire ou mot si
//   un mot de longueur p existe. Clairs : work/W4-G/clairs.txt (5 clairs, tournants).
//   variable W9Q_MOTS : autre fichier « MOT ALPHABET » pour les alphabets et clés mots-clés.
//   argument 8 optionnel : mix (défaut, un sur deux aléatoire) | kw (alphabet mot-clé) | rnd (aléatoire)
// Sortie : une ligne par témoin : id<TAB>type<TAB>forme<TAB>s<TAB>p<TAB>chiffre<TAB>clair<TAB>alphabet<TAB>cle
'use strict';
const fs = require('fs'), path = require('path');
const B = path.join(__dirname, '..', '..');
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const [out, type, forme, sname, plist, nper, graine, amode0] = process.argv.slice(2);
const amode = amode0 || 'mix';
let seed = parseInt(graine) >>> 0 || 1;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function ri(n) { return Math.floor(rnd() * n); }
const clairs = fs.readFileSync(path.join(B, 'work/W4-G/clairs.txt'), 'utf8').trim().split(/\r?\n/);
const words = fs.readFileSync(process.env.W9Q_MOTS || path.join(B, 'work/W3-P7/alphabets.txt'), 'utf8').trim().split(/\r?\n/).map(l => l.split(' '));
const S = sname === 'KRY' ? KRY : AZ;
const lines = []; let id = 0;
for (const p of plist.split(',').map(Number)) for (let n = 0; n < parseInt(nper); n++) {
  const P = clairs[(id + n) % clairs.length];
  let A;
  let Bw = null;
  if (type === 'QIV' || amode === 'kw') { A = words[ri(words.length)][1]; Bw = words[ri(words.length)][1]; }
  else if (amode === 'rnd' || n % 2 === 0) { const t = AZ.split(''); for (let i = 25; i > 0; i--) { const j = ri(i + 1); [t[i], t[j]] = [t[j], t[i]]; } A = t.join(''); }
  else { A = words[ri(words.length)][1]; }
  let k = [];
  const kw = words.filter(w => { const s = new Set(w[0]); return w[0].length === p; });
  if (n % 3 === 1 && kw.length) { const w = kw[ri(kw.length)][0]; k = w.split('').map(c => AZ.indexOf(c)); }
  else for (let r = 0; r < p; r++) k.push(ri(26));
  let C = '';
  for (let i = 0; i < 97; i++) {
    const kk = k[i % p]; let v, outA;
    const ap = A.indexOf(P[i]), sp = S.indexOf(P[i]);
    if (type === 'QIII') { v = forme === 'D' ? ap + kk : kk - ap; outA = A; }
    else if (type === 'QI') { v = forme === 'D' ? ap + kk : kk - ap; outA = S; }
    else if (type === 'QIV') { v = forme === 'D' ? ap + kk : kk - ap; outA = Bw; }
    else if (type === 'QII') { v = forme === 'D' ? sp + kk : kk - sp; outA = A; }
    else throw new Error('type');
    C += outA[((v % 26) + 26) % 26];
  }
  lines.push([type + '_' + forme + '_' + sname + '_p' + p + '_' + n, type, forme, sname, p, C, P, type === 'QIV' ? A + '|' + Bw : A, k.map(x => AZ[x]).join('')].join('\t'));
  id++;
}
fs.writeFileSync(out, lines.join('\n') + '\n');
console.log(lines.length + ' temoins -> ' + out);
