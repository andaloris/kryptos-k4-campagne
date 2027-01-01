'use strict';
// wit25b.js (W25-B, derive de wit24b.js : scan25b.js) : REJOUE les temoins de enc24b.js avec le solveur FINAL (scan24b.js). Le texte du temoin remplace K4 (texte 0), les 20 melanges de work/W13-K/textes_nul.txt restent, jeu = champ jeu du temoin.
// Retrouve = le vrai systeme (couple/p, q, d ou q1,d1,q2,d2, f) est coherent pour le texte 0 AVEC le nombre de verifications attendu ; lecture directe : lettres lues / fausses.
// Usage : node wit25b.js <temoins24b.json> > wit24b_out.txt
const fs = require('fs'); const S = require('./scan25b.js'), X = S.X, L = S.L;
const W = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter((w) => w.lot === 'P2a' || w.lot === 'P2b'); const all = X.loadTextes().map((o) => o.t);
console.log('id\tlot\tjeu\tverifs attendues\tsysteme vrai coherent\tverifs solveur\tsystemes coherents a ce niveau pour le temoin\tlecture lues/fausses');
let found = 0;
for (const w of W) {
  const texts = all.slice(); texts[0] = w.text; const set = X.J.sets[w.jeu]; let hit = null, atLevel = 0;
  const cb = (t, rec) => { if (t !== 0) return; atLevel++; if (w.lot === 'P2a' ? (rec.p1 === w.p1 && rec.p2 === w.p2 && rec.q === w.q && rec.d === w.d && rec.f === w.f) : (rec.p === w.p && rec.q1 === w.q1 && rec.q2 === w.q2 && rec.d1 === w.d1 && rec.d2 === w.d2 && rec.f === w.f)) hit = rec; };
  const o = { minRecord: Math.max(1, w.expChecks) }; // enregistre les coherents a verifs >= attendu
  if (w.lot === 'P2a') { const sub = { p1: w.p1, p2: w.p2 }; S.scan2a(set, texts, Object.assign(o, { qMode: 'new' }), cb); } else S.scan2b(set, texts, Object.assign(o, { pList: [w.p] }), cb);
  let lec = '-'; if (hit) { const rd = w.lot === 'P2a' ? S.readSys2a(hit, set, w.text) : S.readSys2b(hit, set, w.text); let n = 0, bad = 0; for (let i = 0; i < 97; i++) { if (rd.plain[i] === '?') continue; n++; if (rd.plain[i] !== w.plain[i]) bad++; } lec = n + '/' + bad; }
  const ok = hit && hit.checks === w.expChecks; if (ok) found++;
  console.log([w.id, w.lot, w.jeu, w.expChecks, !!hit, hit ? hit.checks : '-', atLevel, lec].join('\t'));
}
console.log('TOTAL temoins ' + W.length + ' retrouves ' + found);
