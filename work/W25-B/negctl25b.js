'use strict';
// negctl25b.js (W25-B) : CONTROLE NEGATIF des temoins P2a/P2b decales : rejoue temoins25.json avec le solveur NON corrige de W24-B (scan24b.js lu en place, non modifie : pas et rangs lus a la position
// GRAVEE e.pos au lieu de l'indice vrai). Attendu : la plupart des temoins decales ne sont PAS retrouves (sinon les temoins ne distinguent pas l'alignement).
// Usage : node negctl25b.js temoins25.json > negctl25b_out.txt
const fs = require('fs'); const S = require('../W24-B/scan24b.js'), X = S.X;
const W = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter((w) => w.lot === 'P2a' || w.lot === 'P2b'); const all = X.loadTextes().map((o) => o.t);
let testables = 0, found = 0;
for (const w of W) { if (w.expChecks < 1) continue; testables++; const texts = all.slice(); texts[0] = w.text; const set = X.J.sets[w.jeu]; let hit = null;
  const cb = (t, rec) => { if (t !== 0) return; if (w.lot === 'P2a' ? (rec.p1 === w.p1 && rec.p2 === w.p2 && rec.q === w.q && rec.d === w.d && rec.f === w.f) : (rec.p === w.p && rec.q1 === w.q1 && rec.q2 === w.q2 && rec.d1 === w.d1 && rec.d2 === w.d2 && rec.f === w.f)) hit = rec; };
  const o = { minRecord: Math.max(1, w.expChecks) }; if (w.lot === 'P2a') S.scan2a(set, texts, Object.assign(o, { qMode: 'new' }), cb); else S.scan2b(set, texts, Object.assign(o, { pList: [w.p] }), cb);
  const ok = !!hit && hit.checks === w.expChecks; if (ok) found++; console.log(w.id + '\tattendu ' + w.expChecks + '\tretrouve par le solveur NON corrige : ' + ok); }
console.log('TOTAL temoins testables ' + testables + ' ; retrouves par le solveur non corrige ' + found);
