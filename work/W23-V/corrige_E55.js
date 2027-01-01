// work/W23-V/corrige_E55.js : session principale, vague 23. Ajoute a l'exclusion E55 de K4_BRIEF.md la precision issue
// de W23-B (19/12) : pour Hill 3x3 + transposition W5-C APRES Hill, les groupes etaient formes sur les positions 20-34 et
// 62-74, trop etroites de deux positions pour des blocs de 3 lettres ; 28 groupes sur 112 620 n'avaient pas ete testes.
// Rejoue par la session principale (verif_w23b.js, W23B_FAMILLE=w5c). Sauvegarde d'abord le brief ; refuse si le repere
// est absent ou si la precision est deja la.       Usage : node work/W23-V/corrige_E55.js <chemin de la sauvegarde>
'use strict';
const fs = require('fs'), sauv = process.argv[2]; if (!sauv) { console.error('usage : node corrige_E55.js <sauvegarde>'); process.exit(2); }
if (fs.existsSync(sauv)) { console.error('sauvegarde deja presente : ' + sauv); process.exit(1); }
const b = fs.readFileSync('K4_BRIEF.md', 'utf8'), rep = '  H5 Hill 3x3 (12 checks): + autokey 624 of 2,304 testable, none; + W5-C transposition, none (shuffles: base set only).';
if (b.split(rep).length !== 2) { console.error('repere E55 absent ou multiple'); process.exit(1); }
if (b.includes('[Precision 19/12 (W23-B')) { console.error('precision deja inscrite'); process.exit(1); }
const nl = b.includes('\r\n') ? '\r\n' : '\n', ajout = [
  '     [Precision 19/12 (W23-B, W23-V/verif_w23b.js): for the 3x3 with the transposition AFTER Hill, the groups of',
  '     transpositions were formed on positions 20-34 and 62-74, two positions too narrow for 3-letter blocks: 28',
  '     groups of 112,620 were merged with another and not tested. Replayed by the main session on positions 19-35',
  '     and 61-75, base set: K4 has no consistent cell among 1,351,440; planted witness found. 2x2 lots unaffected.]'].join(nl);
fs.writeFileSync(sauv, b); fs.writeFileSync('K4_BRIEF.md', b.replace(rep, rep + nl + ajout)); console.log('E55 precise ; lignes ' + b.split('\n').length + ' -> ' + fs.readFileSync('K4_BRIEF.md', 'utf8').split('\n').length);
