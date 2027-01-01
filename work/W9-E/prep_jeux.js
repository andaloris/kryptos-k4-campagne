// W9-E partie C : convertit work/W6-F/jeux.json en jeux.txt lisible par f1.cs
// Format : ligne 1 = nombre de jeux ; puis par jeu : "id delta n" puis n lignes "pos lettre" (pos 0-indexée,
// lettre 0..25) ; desc dans jeux_desc.txt.   Lancer : node prep_jeux.js
const fs = require('fs'), path = require('path');
const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8'));
let out = [j.sets.length], desc = [];
for (const s of j.sets) {
  const pr = j.pairs.filter((_, k) => k !== s.remove);
  out.push(`${s.id} ${s.delta} ${pr.length}`);
  for (const q of pr) out.push(`${q.pos} ${q.p.charCodeAt(0) - 65}`);
  desc.push(`${s.id}\t${s.desc}`);
}
fs.writeFileSync(path.join(__dirname, 'jeux.txt'), out.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'jeux_desc.txt'), desc.join('\n') + '\n');
console.log('jeux :', j.sets.length, 'K4 identique :', j.K4 === fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'melanges.txt'), 'utf8').split(/\r?\n/)[0]);
