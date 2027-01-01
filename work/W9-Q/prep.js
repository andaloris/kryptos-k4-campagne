// W9-Q prep.js : prépare les données communes en texte simple pour les programmes C#.
// Lancer : node work/W9-Q/prep.js   (depuis k4-campagne)
// Sorties : work/W9-Q/chiffres.txt (ligne 0 = K4, lignes 1-20 = mélanges 1-20 de work/W6-F/melanges.txt)
//           work/W9-Q/jeux.txt     (27 lignes : id<TAB>desc<TAB>idx:P idx:P ...  ; idx = position 0-indexée utilisée
//                                   pour le rang de clé, décalée de delta pour les positions >= 63)
//           work/W9-Q/alph.txt     (MOT<TAB>construction<TAB>ALPHABET ; construction 1 = mot puis reste,
//                                   2 = mot puis reste à partir de la dernière lettre du mot ; doublons retirés)
const fs = require('fs'), path = require('path');
const B = path.join(__dirname, '..', '..');
const mel = fs.readFileSync(path.join(B, 'work/W6-F/melanges.txt'), 'utf8').trim().split(/\r?\n/);
fs.writeFileSync(path.join(__dirname, 'chiffres.txt'), mel.slice(0, 21).join('\n') + '\n');
const J = JSON.parse(fs.readFileSync(path.join(B, 'work/W6-F/jeux.json'), 'utf8'));
const K4 = J.K4;
if (K4 !== mel[0]) throw new Error('K4 differe');
const lines = [];
for (const s of J.sets) {
  const out = [];
  J.pairs.forEach((pr, k) => { if (k === s.remove) return; const idx = pr.pos >= 63 ? pr.pos + s.delta : pr.pos; out.push(idx + ':' + pr.p + ':' + pr.pos); });
  lines.push(s.id + '\t' + s.desc + '\t' + out.join(' '));
}
fs.writeFileSync(path.join(__dirname, 'jeux.txt'), lines.join('\n') + '\n');
// alphabets
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const words = fs.readFileSync(path.join(B, 'work/W3-P7/alphabets.txt'), 'utf8').trim().split(/\r?\n/).map(l => l.split(' ')[0]);
const seen = new Set(); const al = [];
for (const w of words) {
  let a = ''; for (const c of w) if (AZ.includes(c) && !a.includes(c)) a += c;
  const kw = a;
  // construction 1
  let a1 = kw; for (const c of AZ) if (!a1.includes(c)) a1 += c;
  // construction 2 : reste à partir de la lettre qui suit la dernière lettre du mot
  let a2 = kw; const st = AZ.indexOf(kw[kw.length - 1]);
  for (let j = 1; j <= 26; j++) { const c = AZ[(st + j) % 26]; if (!a2.includes(c)) a2 += c; }
  for (const [a, t] of [[a1, 1], [a2, 2]]) { if (a.length !== 26) throw new Error(w); if (!seen.has(a)) { seen.add(a); al.push(w + '\t' + t + '\t' + a); } }
}
fs.writeFileSync(path.join(__dirname, 'alph.txt'), al.join('\n') + '\n');
console.log('chiffres 21, jeux', lines.length, 'alphabets', al.length);
