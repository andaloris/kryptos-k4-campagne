// W9-Q verif_grand.js : vérifie les 3 témoins de la grande liste (temoins_grand.txt, alphabets de mots absents de W3-P7).
// Lancer : node work/W9-Q/verif_grand.js -> work/W9-Q/verif_grand.txt
// Retrouvé : ligne candidate (jeu de base, bon flux, bon p, verifs >= 4) avec l'alphabet planté et un clair fixé exact.
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname;
const T = fs.readFileSync(path.join(D, 'temoins_grand.txt'), 'utf8').trim().split(/\r?\n/).map(l => l.split('\t'));
const cand = fs.readFileSync(path.join(D, 'dico_cand_0_3_temoins_grand_grand.tsv'), 'utf8').split('\n').filter(x => x).map(l => l.split('\t'));
const al = new Map(); for (const l of fs.readFileSync(path.join(D, 'alph_grand.txt'), 'utf8').split('\n')) { const t = l.split('\t'); if (t.length === 3 && t[1] === '1') al.set(t[2], t[0] + '/1'); }
const flux = t => t[1] === 'QIII' ? (t[2] === 'D' ? 0 : 1) : (t[1] === 'QI' ? 2 : 6) + (t[3] === 'KRY' ? 2 : 0) + (t[2] === 'S' ? 1 : 0);
const out = []; let ok = 0;
T.forEach((t, ci) => {
  const f = flux(t), w = al.get(t[7]), P = t[6];
  const hit = cand.some(l => +l[0] === f && l[1] === t[4] && l[2] === '0' && +l[3] === ci && l[5] === w && [...l[9]].every((c, i) => c === '.' || c === P[i]));
  out.push(t[0] + '\t' + w + '\t' + (hit ? 'RETROUVE' : 'manque')); if (hit) ok++;
});
out.push('retrouves ' + ok + '/' + T.length);
fs.writeFileSync(path.join(D, 'verif_grand.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
