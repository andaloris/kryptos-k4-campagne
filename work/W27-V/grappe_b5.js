// grappe_b5.js : session principale, vague 27 (19/12). D'ou vient la grappe du lot B5 de W27-B (K4 : 110 systemes a 5
// verifications contre 3 a 40 pour les melanges) ? Lit la liste de l'agent (work/W27-B/res2b/k4_B5_hits.tsv, K4 a 5
// verifications ou plus), la regroupe par (variante, arrangement, decalage AP, periode) et donne pour chaque groupe
// les numeros de fenetres (plages consecutives) ; puis montre le texte de la sculpture a l'endroit de la plus grande
// plage (ordre des fenetres : premiere apparition dans work/W6-R/textes.txt). Aucun calcul sur K4.
// Usage : node work/W27-V/grappe_b5.js > work/W27-V/grappe_b5.txt
'use strict';
const fs = require('fs');
const L = fs.readFileSync('work/W27-B/res2b/k4_B5_hits.tsv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t')).filter(f => f[0] === 'K4' && +f[6] >= 5);
const gr = new Map();
for (const f of L) { const fen = +(f[3].startsWith('fen#') ? f[3] : f[4]).slice(4), ap = f[3].startsWith('AP') ? f[3] : f[4], k = [ap, 'p' + f[5], 'v' + f[6]].join(' '); if (!gr.has(k)) gr.set(k, new Map()); const m = gr.get(k); m.set(fen, (m.get(fen) || 0) + 1); }
let out = 'grappe_b5.js : ' + L.length + ' systemes de K4 a 5 verifications ou plus dans la liste de l agent\n', plus = null;
for (const [k, m] of [...gr.entries()].sort((a, b) => b[1].size - a[1].size)) { const fs2 = [...m.keys()].sort((a, b) => a - b), plages = []; let d = fs2[0], p = fs2[0];
  for (const x of fs2.slice(1)) { if (x === p + 1) { p = x; continue; } plages.push(d === p ? '' + d : d + '-' + p); d = p = x; } plages.push(d === p ? '' + d : d + '-' + p);
  const n = [...m.values()].reduce((a, b) => a + b, 0); out += '  ' + k + ' : ' + n + ' systemes, ' + fs2.length + ' fenetres : ' + plages.join(', ') + '\n'; if (!plus || fs2.length > plus.n) plus = { n: fs2.length, f: fs2[0], k }; }
const vus = new Set(); let n = 0, ou = null;
boucle: for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
  for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (vus.has(s)) continue; vus.add(s); if (n === plus.f) { ou = { id: f.length > 1 ? f[0] : '?', o, s, lg: tx.length }; break boucle; } n++; } }
out += 'plus grande plage (' + plus.k + ') : la fenetre ' + plus.f + ' commence a la lettre ' + ou.o + ' du texte « ' + ou.id + ' » (' + ou.lg + ' lettres) :\n  ' + ou.s + '\n';
process.stdout.write(out);
