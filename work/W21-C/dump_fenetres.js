// W21-C dump_fenetres.js : verifie que les 17 430 fenetres de W17-B/fenetres.txt sont exactement celles de W15-V/lib15.js (E53) et les copie.
// Usage : node dump_fenetres.js    Entrees : ../W15-V/lib15.js (lecture), ../W17-B/fenetres.txt   Sorties : fenetres.txt (une fenetre de 97 lettres par ligne), fenetres_verif.txt
'use strict';
const fs = require('fs'), path = require('path');
const L = require('../W15-V/lib15.js'); const W = L.loadWindows();
const a = W.wins.map(w => w.s);
const b = fs.readFileSync(path.join(__dirname, '..', 'W17-B', 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
let same = a.length === b.length; if (same) for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { same = false; break; }
const sa = new Set(a), sb = new Set(b); let inter = 0; for (const x of sa) if (sb.has(x)) inter++;
fs.writeFileSync(path.join(__dirname, 'fenetres.txt'), a.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'fenetres_verif.txt'), 'lib15: ' + a.length + ' fenetres ; W17-B: ' + b.length + ' ; identiques dans l ordre: ' + same + ' ; intersection ' + inter + '\n');
console.log(fs.readFileSync(path.join(__dirname, 'fenetres_verif.txt'), 'utf8'));
// --- fenetres K1 a K3 seuls (liste E59 C5, meme regle que work/W17-C/c5run.js) : ids pt:K1 pt:K2eng pt:K2cor pt:K3 ct:K1 ct:K2 ct:K3 avec ou sans |rev
{
  const OKID = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/; const seen = new Set(), wins = [];
  for (const l of fs.readFileSync(path.join(__dirname, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { const f = l.split('\t'); if (f.length < 2 || !OKID.test(f[0])) continue;
    for (let i = 0; i + 97 <= f[1].length; i++) { const w = f[1].slice(i, i + 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } }
  fs.writeFileSync(path.join(__dirname, 'fenetres_k123.txt'), wins.join('\n') + '\n');
  fs.appendFileSync(path.join(__dirname, 'fenetres_verif.txt'), 'fenetres K1-K3 : ' + wins.length + ' (attendu 2070)\n'); console.log('K1-K3 : ' + wins.length);
}
