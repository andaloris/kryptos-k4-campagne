// notes_brief.js : session principale (19/12). Deux retouches de notes dans K4_BRIEF.md apres la vague 26, avec
// sauvegarde (refuse si elle existe) : (1) la note sur la carte des empilements renvoie maintenant a la carte v3 ;
// (2) la date de la verification « K5 non publie » passe du 13 au 19 decembre 2026 (source : W26-L).
// Chaque motif doit etre trouve exactement une fois, sinon rien n'est ecrit.
// Usage : node work/W26-V/notes_brief.js
'use strict';
const fs = require('fs'), sauve = 'work/W26-V/K4_BRIEF_avant_notes.md';
if (fs.existsSync(sauve)) { console.error('sauvegarde deja presente'); process.exit(1); }
let s = fs.readFileSync('K4_BRIEF.md', 'utf8'); const avant = s;
const reps = [
  ['  work/W20-C/carte_v2.md (state of every cell, what is left in minutes, in hours, untestable) (READ IT before',
   '  work/W20-C/carte_v2.md, then on 19/12 after E69-E83 by work/W26-C/carte_v3.md (E84: state of every cell, what is\n  left in minutes, in hours, untestable; corrections to earlier entries) (READ THE v3 before'],
  ['K5 is still unpublished (13 Dec 2026);', 'K5 is still unpublished (checked 13 Dec and again 19 Dec 2026, W26-L);']];
for (const [a, b] of reps) { if (s.split(a).length !== 2) { console.error('motif non unique ou absent : ' + a.slice(0, 50)); process.exit(1); } s = s.replace(a, b); }
fs.writeFileSync(sauve, avant); fs.writeFileSync('K4_BRIEF.md', s); console.log('2 notes mises a jour ; sauvegarde ' + sauve);
