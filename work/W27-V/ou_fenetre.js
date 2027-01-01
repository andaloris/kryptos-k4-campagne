// ou_fenetre.js : session principale, vague 27 (19/12). Dit de quel texte de la sculpture vient une fenetre donnee par
// son numero (ordre de premiere apparition des fenetres distinctes de 97 lettres dans work/W6-R/textes.txt).
// Usage : node work/W27-V/ou_fenetre.js <numero> [<numero> ...]     Sortie : texte. Aucun calcul sur K4.
'use strict';
const fs = require('fs'), veux = new Set(process.argv.slice(2).map(Number)), vus = new Set(); let n = 0;
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
  for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (vus.has(s)) continue; vus.add(s); if (veux.has(n)) console.log('fenetre ' + n + ' : texte « ' + (f.length > 1 ? f[0] : '?') + ' » (' + tx.length + ' lettres), lettre ' + o + ' : ' + s); n++; } }
