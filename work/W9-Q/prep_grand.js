// W9-Q prep_grand.js : alphabets de la GRANDE liste (work/W9-L/alphabets.txt, lecture seule), deux constructions
// (1 = mot puis reste, 2 = mot puis reste à partir de la lettre qui suit la dernière lettre du mot), doublons retirés.
// Lancer : node work/W9-Q/prep_grand.js -> work/W9-Q/alph_grand.txt (MOT<TAB>construction<TAB>ALPHABET)
//          et work/W9-Q/mots_nouveaux.txt (mots de la grande liste absents de work/W3-P7/alphabets.txt, pour les témoins)
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname, B = path.join(D, '..', '..');
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const old = new Set(fs.readFileSync(path.join(B, 'work/W3-P7/alphabets.txt'), 'utf8').trim().split(/\r?\n/).map(l => l.split(' ')[0]));
const lines = fs.readFileSync(path.join(B, 'work/W9-L/alphabets.txt'), 'utf8').trim().split(/\r?\n/);
const seen = new Set(), out = [], neu = [];
for (const l of lines) {
  const [w, a1] = l.split(' ');
  let kw = ''; for (const c of w) if (AZ.includes(c) && !kw.includes(c)) kw += c;
  let chk = kw; for (const c of AZ) if (!chk.includes(c)) chk += c;
  if (chk !== a1) throw new Error('construction differente : ' + l);
  let a2 = kw; const st = AZ.indexOf(kw[kw.length - 1]);
  for (let j = 1; j <= 26; j++) { const c = AZ[(st + j) % 26]; if (!a2.includes(c)) a2 += c; }
  for (const [a, t] of [[a1, 1], [a2, 2]]) if (!seen.has(a)) { seen.add(a); out.push(w + '\t' + t + '\t' + a); }
  if (!old.has(w) && w.length >= 6) neu.push(w + ' ' + a1);
}
fs.writeFileSync(path.join(D, 'alph_grand.txt'), out.join('\n') + '\n');
fs.writeFileSync(path.join(D, 'mots_nouveaux.txt'), neu.join('\n') + '\n');
console.log('alphabets', out.length, 'mots nouveaux (>=6 lettres)', neu.length);
