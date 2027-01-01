// work/W22-C/bas.js : W22-C. Role : lancer un programme Node d'un autre dossier (lecture seule) en priorite basse.
// Usage  : node work/W22-C/bas.js <script.js> [arguments...]   (depuis la racine k4-campagne)
// Entrees/sorties : celles du script lance. Ne modifie rien d'autre.
'use strict';
const os = require('os'), path = require('path');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}
const cible = path.resolve(process.argv[2]);
process.argv = [process.argv[0], cible].concat(process.argv.slice(3));
require(cible);
