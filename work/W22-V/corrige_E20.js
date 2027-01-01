// work/W22-V/corrige_E20.js : session principale, vague 22. Ajoute a l'exclusion E20 de K4_BRIEF.md la precision
// issue de l'arbitrage du 19/12 (verif_x1.js, test complet par chaines) : decalages 1 a 12 morts dans les 4 cellules ;
// decalage 43 mort dans 3 cellules sur 4 seulement. Sauvegarde d'abord le brief ; refuse si le repere est absent ou si
// la precision est deja la.
// Usage : node work/W22-V/corrige_E20.js <chemin de la sauvegarde>
'use strict';
const fs = require('fs'), sauv = process.argv[2]; if (!sauv) { console.error('usage : node corrige_E20.js <sauvegarde>'); process.exit(2); }
if (fs.existsSync(sauv)) { console.error('sauvegarde deja presente : ' + sauv); process.exit(1); }
const b = fs.readFileSync('K4_BRIEF.md', 'utf8'), rep = '    two passes on the same tableau (556 testable cases); progressive key p = 17-48 except 26-31: dead.';
if (b.split(rep).length !== 2) { console.error('repere E20 absent ou multiple'); process.exit(1); }
if (b.includes('[Precision 19/12 (W22-V/verif_x1.js)')) { console.error('precision deja inscrite'); process.exit(1); }
const nl = b.includes('\r\n') ? '\r\n' : '\n', ajout = [
  '    [Precision 19/12 (W22-V/verif_x1.js), independent recount of the plaintext-autokey lot, chaining the equations',
  '    through the unknown positions as W3-M did: 267 coherent cells out of 384, as W3-M. Lags 1-12 are dead in all',
  '    four cells (tableau x sign). Lag 43 is dead in three cells only: KRYPTOS with sign + is coherent on 2 parity',
  '    checks (1 chance in 4) and is NOT excluded. A test that keeps only the equations between two known letters',
  '    (W22-A, E72) is weaker: it leaves lag 9, std, sign + coherent, which the chain test kills.]'].join(nl);
fs.writeFileSync(sauv, b); fs.writeFileSync('K4_BRIEF.md', b.replace(rep, rep + nl + ajout)); console.log('E20 precise ; lignes ' + b.split('\n').length + ' -> ' + fs.readFileSync('K4_BRIEF.md', 'utf8').split('\n').length + ' ; sauvegarde ' + sauv);
