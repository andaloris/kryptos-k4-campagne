// W20-V : verifie que les trois modules se chargent sans rien lancer, dans le fil principal et dans un fil de travail.
// Usage : node work/W20-V/essai_modules.js
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads'), path = require('path'), W = path.join(__dirname, '..');
const B = require(path.join(W, 'W19-B', 'verif_principale.js')), A = require(path.join(W, 'W19-A', 'verif_principale.js')), C = require(path.join(W, 'W19-C', 'verif_principale.js'));
const F = C.familles(false), r = B.creeSolveur()([[0, 1, 2, 3]], 6), s = A.creeSolveur();
const msg = 'Playfair 1 digramme : ' + r + ' ; structures ' + A.STRUCTS.length + ' ; RALL ' + F.RALL.perms.length + ' ; MC ' + F.MC.perms.length + ' ; solveur F ' + typeof s.prepare;
if (isMainThread) { console.log('fil principal : ' + msg); new Worker(__filename).on('message', m => console.log('fil de travail : ' + m)); } else parentPort.postMessage(msg);
