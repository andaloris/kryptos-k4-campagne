// insere_avant.js : session principale (19/12). Insere le contenu d'un fichier texte dans K4_BRIEF.md juste AVANT la
// premiere ligne qui commence par un marqueur donne, apres avoir fait une sauvegarde (refuse si elle existe deja).
// Usage  : node work/W26-V/insere_avant.js <fichier a inserer> <marqueur de debut de ligne> <sauvegarde>
// Sortie : K4_BRIEF.md modifie ; message avec le numero de ligne et le nombre de lignes avant / apres.
'use strict';
const fs = require('fs'), [src, marque, sauve] = process.argv.slice(2);
if (!src || !marque || !sauve) { console.error('usage : node insere_avant.js <fichier> <marqueur> <sauvegarde>'); process.exit(2); }
if (fs.existsSync(sauve)) { console.error('sauvegarde deja presente : ' + sauve); process.exit(1); }
const brief = fs.readFileSync('K4_BRIEF.md', 'utf8'), L = brief.split('\n'), k = L.findIndex(l => l.startsWith(marque));
if (k < 0 || L.filter(l => l.startsWith(marque)).length !== 1) { console.error('marqueur absent ou non unique : ' + marque); process.exit(1); }
fs.writeFileSync(sauve, brief); const ins = fs.readFileSync(src, 'utf8').replace(/\r/g, '').replace(/\n+$/, '').split('\n');
L.splice(k, 0, ...ins); fs.writeFileSync('K4_BRIEF.md', L.join('\n'));
console.log('insere avant la ligne ' + (k + 1) + ' (' + marque + ') ; lignes : ' + (L.length - ins.length) + ' -> ' + L.length + ' ; sauvegarde ' + sauve);
