// W9-W : validation du chiffreur Portax (enc.js) sur les exemples de la fiche OFFICIELLE de l'ACA
// (dl/aca/Portax.pdf, telecharge le 17/12/2026 sur demande de l'utilisateur, lu comme donnee).
// Lancer : node work/W9-W/valid_portax_aca.js     -> ecrit work/W9-W/valid_portax_aca.txt
// Exemples de la fiche :
//   1. cle EASY, clair "the early bird gets the worm" + x  ->  NIJAM PBGQC WKHQJ EUIKY MPAT
//   2. cle U (ou V) : "in" -> JL, "no" -> UA, "na" -> DB
//   3. cle E : "ta" -> NM, "bg" -> QH (meme colonne)
const fs = require('fs'), path = require('path');
const { portax } = require('./enc.js');
const out = [];
let bons = 0, total = 0;
function essai(nom, clair, cle, attendu) {
  let obtenu;
  try { obtenu = portax(clair, cle); } catch (e) { obtenu = 'ERREUR ' + e.message; }
  const ok = obtenu === attendu;
  total++; if (ok) bons++;
  out.push(nom + ' : cle ' + cle + ' ; clair ' + clair + ' ; attendu ' + attendu + ' ; obtenu ' + obtenu + ' ; ' + (ok ? 'CONFORME' : 'DIFFERENT'));
}
essai('exemple complet', 'THEEARLYBIRDGETSTHEWORMX', 'EASY', 'NIJAMPBGQCWKHQJEUIKYMPAT');
for (const cle of ['U', 'V']) {
  essai('paire in', 'IN', cle, 'JL');
  essai('paire no', 'NO', cle, 'UA');
  essai('paire na', 'NA', cle, 'DB');
}
essai('paire ta', 'TA', 'E', 'NM');
essai('paire bg', 'BG', 'E', 'QH');
out.push('Exemples ACA conformes : ' + bons + ' sur ' + total);
fs.writeFileSync(path.join(__dirname, 'valid_portax_aca.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
