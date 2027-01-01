// work/W20-V/insere_brief.js : insere une exclusion dans K4_BRIEF.md, a la fin de la liste E (juste avant
// la section « ## Published negative results »), apres avoir ecrit une copie de sauvegarde du brief.
// Usage : node work/W20-V/insere_brief.js <fichier texte de l'exclusion> <chemin de la sauvegarde>
// Entrees : K4_BRIEF.md, le fichier de l'exclusion (premiere ligne « Enn (...) ... »).
// Sorties : la sauvegarde (refus si elle existe deja), K4_BRIEF.md modifie ; affiche le nombre de lignes avant et apres.
// Refuse si le numero Enn est deja dans le brief ou si la section repere est absente.
'use strict';
const fs = require('fs');
const [src, sauv] = process.argv.slice(2);
if (!src || !sauv) { console.error('usage : node insere_brief.js <fichier E> <sauvegarde>'); process.exit(2); }
const brief = fs.readFileSync('K4_BRIEF.md', 'utf8');
const txt = fs.readFileSync(src, 'utf8').replace(/\r/g, '').replace(/\s+$/, '');
const num = (txt.match(/^(E\d+) /) || [])[1];
if (!num) { console.error('premiere ligne sans numero Enn'); process.exit(2); }
const lignes = brief.replace(/\r/g, '').split('\n');
if (lignes.some(l => l.startsWith(num + ' '))) { console.error(num + ' deja present dans K4_BRIEF.md'); process.exit(2); }
const rep = lignes.findIndex(l => l.startsWith('## Published negative results'));
if (rep < 1 || lignes[rep - 1] !== '') { console.error('repere « ## Published negative results » introuvable'); process.exit(2); }
if (fs.existsSync(sauv)) { console.error('sauvegarde deja presente : ' + sauv); process.exit(2); }
fs.writeFileSync(sauv, brief);
const neuf = lignes.slice(0, rep - 1).concat(txt.split('\n'), [''], lignes.slice(rep));
fs.writeFileSync('K4_BRIEF.md', neuf.join('\n'));
console.log(num + ' insere avant la ligne ' + (rep + 1) + ' ; lignes : ' + lignes.length + ' -> ' + neuf.length + ' ; sauvegarde ' + sauv);
