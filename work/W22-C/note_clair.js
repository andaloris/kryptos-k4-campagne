// work/W22-C/note_clair.js : W22-C. Role : note quadgramme d'un clair donne (meme definition que resout.js : fenetres de 4
// lettres entierement hors mots connus 21-33 et 63-73 ; delta != 0 : zone 0-33 et 63-96 seulement ; '?' = fenetre sautee).
// Usage : node work/W22-C/note_clair.js <delta> <clair97> ; sortie : la note sur stdout.
'use strict';
const fs = require('fs'); const [DS, CLR] = process.argv.slice(2); const D = parseInt(DS, 10);
let tot = 0; const L = fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim().split(/\s+/)); const Q = {};
for (const [g, c] of L) { tot += +c; Q[g] = +c; } const fl = Math.log10(0.01 / tot);
const kn = i => (i >= 21 && i <= 33) || (i >= 63 && i <= 73), ok = i => D === 0 || i <= 33 || i >= 63;
let s = 0, n = 0; for (let i = 0; i + 3 < 97; i++) { let b = true; for (let j = i; j < i + 4; j++) if (kn(j) || !ok(j) || CLR[j] === '?') b = false; if (!b) continue; const g = CLR.substr(i, 4); s += Q[g] ? Math.log10(Q[g] / tot) : fl; n++; }
console.log((s / n).toFixed(3) + ' ' + n);
