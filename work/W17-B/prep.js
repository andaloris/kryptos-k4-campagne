// W17-B prep.js : prepare les donnees d'entree des programmes (aucun calcul sur K4 ni sur les melanges, aucune lecture du chiffre).
// But : (1) fenetres.txt = les 17 430 fenetres de 97 lettres DISTINCTES du texte de la sculpture (work/W6-R/textes.txt, 42 lignes id<TAB>texte,
//        fenetres a tous les decalages, dedoublonnees sur le contenu, dans l'ordre des lignes) ;
//       (2) jeux.tsv = jeux de lettres connues (work/W6-F/jeux.json) : "id<TAB>desc<TAB>pos:lettre,pos:lettre,..." pour les jeux 0 a 24 (base + une lettre retiree).
// Usage : node work/W17-B/prep.js        Sorties : work/W17-B/fenetres.txt, work/W17-B/jeux.tsv
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const seen = new Set(), out = [];
let n = 0;
for (const l of fs.readFileSync(path.join(W, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) {
  const f = l.split('\t'); if (f.length < 2) continue;
  const t = f[1].replace(/[^A-Z]/g, '');
  for (let off = 0; off + 97 <= t.length; off++) { n++; const w = t.substr(off, 97); if (!seen.has(w)) { seen.add(w); out.push(w); } }
}
fs.writeFileSync(path.join(D, 'fenetres.txt'), out.join('\n') + '\n');
console.log('fenetres', n, 'distinctes', out.length);
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8'));
const lines = [];
for (const s of J.sets) { if (s.delta !== 0) continue; lines.push(s.id + '\t' + s.desc + '\t' + J.pairs.filter((_, k) => k !== s.remove).map(p => p.pos + ':' + p.p).join(',')); }
fs.writeFileSync(path.join(D, 'jeux.tsv'), lines.join('\n') + '\n');
console.log('jeux', lines.length);
